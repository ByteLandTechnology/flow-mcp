// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Google Flow scene creation, clip management, video trimming, and scene video extension.

use anyhow::{Context, Result};
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::{Value, json};
use tokio::time::{Duration, Instant};

use crate::assets::{
    AssetsParams, FlowAsset, RenameEntry, list_assets, list_assets_with_project, match_one_asset,
    rename_assets, resolve_one_asset, trash_asset,
};
use crate::db::FlowDb;
use crate::engine::{ChromeEngine, checked_runtime_result, ensure_runtime_ok};
use crate::errors::CdpError;
use crate::generation::{assets_from_ids, collect_created_assets};
use crate::operation::{WaitSettings, begin_operation, wait_operation};
use crate::project::{
    ensure_flow_store, ensure_project_workspace_root, project_id_from_url, project_workspace_url,
    read_snapshot,
};
use crate::queue::{JobResult, ProgressCallback};

/// Checks whether an observed start trim bound matches the requested start time.
fn start_bound_matches(actual: Option<f64>, expected: Option<f64>) -> bool {
    match expected {
        None => actual.is_none_or(|act| act.abs() <= 0.01),
        Some(exp) if exp.abs() <= 0.01 => actual.is_none_or(|act| act.abs() <= 0.01),
        Some(exp) => actual.is_some_and(|act| (act - exp).abs() <= 0.01),
    }
}

/// Checks whether an observed end trim bound matches the requested end time.
fn end_bound_matches(
    actual: Option<f64>,
    expected: Option<f64>,
    before: Option<f64>,
    duration: Option<f64>,
) -> bool {
    match expected {
        None => {
            actual.is_none()
                || actual.zip(duration).is_some_and(|(act, dur)| {
                    dur > 0.0
                        && before.is_none_or(|b| (b - dur).abs() > 0.01)
                        && (act - dur).abs() <= 0.01
                })
        }
        Some(exp) => actual.is_some_and(|act| (act - exp).abs() <= 0.01),
    }
}

/// Polls active project store snapshots until `before.id` holds the requested trim bounds.
async fn confirm_trimmed_video(
    engine: &ChromeEngine,
    before: &FlowAsset,
    start_seconds: Option<f64>,
    end_seconds: Option<f64>,
) -> Result<(Option<f64>, Option<f64>)> {
    let query = AssetsParams {
        kind: Some("video".to_string()),
        resolve_urls: Some(false),
        ..AssetsParams::default()
    };
    let deadline = Instant::now() + Duration::from_secs(6);
    while Instant::now() < deadline {
        let videos = list_assets(engine, &query).await?;
        if let Some(video) = videos.iter().find(|a| a.id == before.id)
            && start_bound_matches(video.trim_start_seconds, start_seconds)
            && end_bound_matches(
                video.trim_end_seconds,
                end_seconds,
                before.trim_end_seconds,
                video.duration.or(before.duration),
            )
        {
            return Ok((video.trim_start_seconds, video.trim_end_seconds));
        }
        tokio::time::sleep(Duration::from_millis(250)).await;
    }
    anyhow::bail!(
        "Failed to confirm updated trim bounds in the Flow project store for video '{}'",
        before.id
    )
}

/// Operation of `flow_scenes`.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Deserialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub(crate) enum ScenesAction {
    /// Lists the scenes of the active project.
    #[default]
    List,
    /// Creates a scene.
    Create,
    /// Adds clips to a scene.
    AddClips,
    /// Changes the name of a scene.
    Rename,
    /// Moves a scene to trash.
    Trash,
}

/// Operation of `flow_video`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub(crate) enum VideoAction {
    /// Trims a video immediately.
    Trim,
    /// Queues a job that extends a video.
    Extend,
}

/// Parameters for `flow_scenes`.
#[derive(Debug, Clone, Deserialize, JsonSchema)]
pub(crate) struct ScenesParams {
    /// Scene operation. The default is `list`.
    #[serde(default, deserialize_with = "crate::mcp::null_as_default")]
    pub(crate) action: ScenesAction,
    /// Target scene ID for "add_clips", "rename", or "trash".
    pub(crate) id: Option<String>,
    /// Scene display name for "create", "rename", or matching "trash".
    pub(crate) name: Option<String>,
    /// Optional source video or asset IDs for "create"; required for "add_clips".
    pub(crate) asset_ids: Option<Vec<String>>,
    /// Insertion clip index for "add_clips".
    pub(crate) position: Option<usize>,
}

/// Parameters for `flow_video`.
#[derive(Debug, Clone, Deserialize, JsonSchema)]
pub(crate) struct VideoParams {
    /// Video operation.
    pub(crate) action: VideoAction,
    /// Video asset ID, exact name, or case-insensitive substring to match.
    /// More than one match gives an error.
    #[serde(rename = "match")]
    pub(crate) r#match: String,
    /// Trim start time in seconds for "trim" (null clears start trim).
    pub(crate) start_seconds: Option<f64>,
    /// Trim end time in seconds for "trim" (null clears end trim).
    pub(crate) end_seconds: Option<f64>,
    /// Extension prompt for "extend".
    pub(crate) prompt: Option<String>,
    /// Existing scene ID to extend inside when available.
    pub(crate) scene_id: Option<String>,
}

/// Formats a failed browser `sceneOp` result while keeping structured diagnostic fields.
fn runtime_scene_error(res: Value) -> anyhow::Error {
    match checked_runtime_result(res) {
        Ok(_) => anyhow::anyhow!("unknown"),
        Err(err) => err,
    }
}

/// Returns `true` when `call_flow_async` failed after the CDP evaluation request left for the page.
pub(crate) fn write_could_have_happened(error: &anyhow::Error) -> bool {
    match error.downcast_ref::<CdpError>() {
        Some(CdpError::JavaScript { .. } | CdpError::ConnectionClosed) => true,
        Some(CdpError::Timeout { method } | CdpError::ClosedDuring { method }) => {
            method == "Runtime.evaluate"
        }
        // Chrome did not run the script when the page had no execution context.
        Some(CdpError::Protocol { message }) => {
            !message.starts_with("Cannot find default execution context")
                && !message.starts_with("Cannot find context with specified id")
        }
        None => false,
    }
}

/// Dispatches `flow_scenes` actions (`list`, `create`, `add_clips`, `rename`, `trash`).
pub(crate) async fn handle_scenes(
    engine: &ChromeEngine,
    db: &FlowDb,
    req: ScenesParams,
) -> Result<Value> {
    match req.action {
        ScenesAction::List => {
            let scenes = list_assets(
                engine,
                &AssetsParams {
                    kind: Some("scene".to_string()),
                    ..AssetsParams::default()
                },
            )
            .await?;
            Ok(json!({ "count": scenes.len(), "scenes": scenes }))
        }
        ScenesAction::Create => {
            let asset_ids = req.asset_ids.unwrap_or_default();
            let _ = read_snapshot(engine).await?;
            let payload = json!({
                "action": "create",
                "asset_ids": asset_ids,
                "name": req.name,
            });
            engine.mark_mutation();
            let res = engine.call_flow_async("sceneOp", json!([payload])).await?;
            if res.get("ok").and_then(Value::as_bool) != Some(true) {
                let err = runtime_scene_error(res);
                anyhow::bail!("Failed to create scene: {err:#}");
            }
            Ok(res)
        }
        ScenesAction::AddClips => {
            let scene_id = req.id.context("flow_scenes add_clips requires 'id'")?;
            let asset_ids = req
                .asset_ids
                .filter(|v| !v.is_empty())
                .context("flow_scenes add_clips requires non-empty 'asset_ids'")?;
            let snap = read_snapshot(engine).await?;
            let project_id = snap.get("projectId").and_then(Value::as_str);
            let prepare = json!({
                "action": "prepare_add_clips",
                "scene_id": scene_id,
                "asset_ids": asset_ids,
            });
            let prepared = engine.call_flow_async("sceneOp", json!([prepare])).await?;
            if prepared.get("ok").and_then(Value::as_bool) != Some(true) {
                let err = runtime_scene_error(prepared);
                anyhow::bail!("Failed to add clips to scene: {err:#}");
            }
            anyhow::ensure!(engine.has_page().await, CdpError::ConnectionClosed);
            let payload = json!({
                "action": "add_clips",
                "scene_id": scene_id,
                "asset_ids": asset_ids,
                "position": req.position,
            });
            engine.mark_mutation();
            let res = match engine.call_flow_async("sceneOp", json!([payload])).await {
                Ok(res) => res,
                Err(error) if write_could_have_happened(&error) => match project_id {
                    Some(pid) => anyhow::bail!(
                        "outcome_unknown (project {pid}, scene {scene_id} add_clips): {error:#}"
                    ),
                    None => {
                        anyhow::bail!("outcome_unknown (scene {scene_id} add_clips): {error:#}")
                    }
                },
                Err(error) => return Err(error),
            };
            if res.get("ok").and_then(Value::as_bool) != Some(true) {
                let err = runtime_scene_error(res);
                anyhow::bail!("Failed to add clips to scene: {err:#}");
            }
            Ok(res)
        }
        ScenesAction::Rename => {
            let id = req.id.context("flow_scenes rename requires 'id'")?;
            let name = req.name.context("flow_scenes rename requires 'name'")?;
            rename_assets(engine, vec![RenameEntry { id, name }]).await
        }
        ScenesAction::Trash => {
            let target = req
                .id
                .or(req.name)
                .context("flow_scenes trash requires 'id' or 'name'")?;
            trash_asset(engine, db, &target).await
        }
    }
}

/// Applies non-destructive start/end trim timestamps to a video tile in Flow.
pub(crate) async fn trim_video(
    engine: &ChromeEngine,
    match_str: &str,
    start_seconds: Option<f64>,
    end_seconds: Option<f64>,
) -> Result<Value> {
    let target = resolve_one_asset(engine, match_str, "flow_video trim").await?;
    let payload = json!({
        "action": "trim",
        "asset_id": target.id,
        "start_seconds": start_seconds,
        "end_seconds": end_seconds,
    });
    engine.mark_mutation();
    let mut res = engine.call_flow_async("videoOp", json!([payload])).await?;
    ensure_runtime_ok(&res, &format!("Failed to trim video '{}'", target.id))?;
    let (confirmed_start, confirmed_end) =
        confirm_trimmed_video(engine, &target, start_seconds, end_seconds).await?;
    if let Some(obj) = res.as_object_mut() {
        obj.insert("start_seconds".to_string(), json!(confirmed_start));
        obj.insert("end_seconds".to_string(), json!(confirmed_end));
    }
    Ok(res)
}

/// Extends a matched video asset using Flow's scene extend workflow and downloads new media.
pub(crate) async fn run_video_extend(
    engine: &ChromeEngine,
    db: &FlowDb,
    match_str: &str,
    prompt: &str,
    scene_id: Option<&str>,
    on_progress: ProgressCallback,
) -> Result<JobResult> {
    ensure_project_workspace_root(engine).await?;
    let snap = list_assets_with_project(engine).await?;
    let target = match_one_asset(&snap.assets, match_str, true)?
        .cloned()
        .with_context(|| format!("No asset matches '{}' for video extend", match_str))?;
    anyhow::ensure!(
        target.kind == "video",
        "Asset '{}' is not a video",
        target.id
    );
    let project_id = snap.project_id.clone();

    on_progress(format!("opening extend editor for {}", target.id));
    let req_payload = json!({
        "action": "prepare_extend",
        "asset_id": target.id,
        "scene_id": scene_id,
        "prompt": prompt,
    });
    if scene_id.is_none() {
        engine.mark_mutation();
    }
    let mut res = engine
        .call_flow_async("videoOp", json!([req_payload]))
        .await?;
    let opened_scene_id = res
        .get("scene_id")
        .and_then(|v| v.as_str())
        .map(str::to_string);

    if let Some(nav_url) = res.get("need_navigate").and_then(|v| v.as_str()) {
        engine.navigate(nav_url).await?;
        tokio::time::sleep(Duration::from_millis(1200)).await;
        let _ = ensure_flow_store(engine).await;
        let retry_payload = json!({
            "action": "prepare_extend",
            "asset_id": target.id,
            "scene_id": opened_scene_id,
            "prompt": prompt,
        });
        res = engine
            .call_flow_async("videoOp", json!([retry_payload]))
            .await?;
    }

    ensure_runtime_ok(&res, "Failed to submit video extend")?;
    let point = res
        .get("submit_point")
        .context("Video extend did not return a submit point")?;
    // Scene creation can copy the input clip to a new workflow before submission.
    let prepared = list_assets_with_project(engine).await?;
    anyhow::ensure!(
        prepared.project_id == project_id,
        "The Flow project changed"
    );
    anyhow::ensure!(
        point.get("x").and_then(Value::as_f64).is_some()
            && point.get("y").and_then(Value::as_f64).is_some(),
        "Video extend submit button has no valid click point"
    );
    let op = begin_operation(
        engine,
        json!({ "kind": "extend", "project_id": project_id }),
    )
    .await?;
    engine.mark_mutation();
    engine.click_point(point).await?;

    on_progress("extending video in Flow scene editor".to_string());
    let waited = wait_operation(
        engine,
        &op,
        WaitSettings {
            timeout: Duration::from_secs(420),
            label: "video extend",
            submit_summary: "submitted video extend",
            update: None,
        },
        &on_progress,
    )
    .await;

    let _ = engine
        .call_flow_async("videoOp", json!([{ "action": "done_scene" }]))
        .await;

    let cur_url = engine.current_url().await.unwrap_or_default();
    if cur_url.contains("/scene/")
        && let Some(pid) = project_id.clone().or_else(|| project_id_from_url(&cur_url))
    {
        let proj_url = project_workspace_url(&cur_url, &pid);
        let _ = engine.navigate(&proj_url).await;
        tokio::time::sleep(Duration::from_millis(1500)).await;
    }
    let _ = ensure_flow_store(engine).await;

    let new_assets = assets_from_ids(engine, &waited?.asset_ids).await?.0;
    let mut result = collect_created_assets(
        engine,
        db,
        new_assets,
        snap.project_id.clone(),
        snap.project_title.clone(),
        true,
        &on_progress,
    )
    .await;
    if result.created.is_empty() {
        if let Some(sid) = opened_scene_id {
            result.created.push(sid);
        } else {
            anyhow::bail!("Video extend finished without producing a new video or scene tile");
        }
    }
    Ok(result)
}
