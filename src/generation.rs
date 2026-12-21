// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Google Flow media generation and asset editing.
//!
//! Drives the Flow generation form through the browser TypeScript runtime and defines MCP
//! request parameter structs for [`crate::queue::JobQueue`] tasks.

use anyhow::{Context, Result};
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::json;
use tokio::time::Duration;

use crate::assets::{FlowAsset, list_assets_with_project, match_one_asset};
use crate::db::FlowDb;
use crate::download::download_resolved_asset;
use crate::engine::{ChromeEngine, ensure_runtime_ok, validate_local_files};
use crate::errors::OutcomeUnknown;
use crate::operation::{Operation, WaitSettings, begin_operation, wait_operation};
use crate::project::{ensure_flow_store, ensure_project_workspace_root};
use crate::queue::{JobResult, ProgressCallback, SceneParams};
use crate::window_state::keep_page_rendering;

/// Parameters for `flow_generate`.
#[derive(Debug, Clone, Deserialize, JsonSchema)]
pub(crate) struct GenerateParams {
    /// Text prompt for Google Flow.
    pub(crate) prompt: String,
    /// Generation mode: "video" (default) or "image". A different value gives an error.
    pub(crate) mode: Option<String>,
    /// Model name as Flow shows it, for example "Nano Banana 3". Omit it to keep the model of the project.
    pub(crate) model: Option<String>,
    /// Output aspect ratio, for example "16:9" (default), "9:16", or "1:1".
    pub(crate) aspect: Option<String>,
    /// Output count from 1 to 4 (default 2).
    #[schemars(range(min = 1, max = 4))]
    pub(crate) count: Option<u32>,
    /// Local reference or keyframe image paths to upload before generation.
    pub(crate) frames: Option<Vec<String>>,
    /// Scene or asset label.
    pub(crate) name: Option<String>,
    /// Download created assets when true (default true).
    pub(crate) download: Option<bool>,
    /// Character role key in `character_looks` whose saved look `flow_generate` appends to prompt.
    pub(crate) character_role: Option<String>,
    /// Character look description to save under `character_role` in `character_looks` and append to prompt.
    pub(crate) character_look: Option<String>,
    /// Existing project image asset IDs to attach as ingredients or reference frames.
    pub(crate) asset_ids: Option<Vec<String>>,
    /// Existing character IDs or names to attach to video or image generation.
    pub(crate) characters: Option<Vec<String>>,
    /// Name, handle, or ID of one account style pack, such as "Golden hour", for a
    /// consistent look. Only with `mode: "image"`. List them with `flow_assets`
    /// `kind: "style_pack"`.
    pub(crate) style_pack: Option<String>,
    /// Video generation mode (`"frames"` or `"ingredients"`).
    pub(crate) video_type: Option<String>,
    /// Video duration setting (for example `"5s"` or `"8s"`).
    pub(crate) duration: Option<String>,
    /// Video resolution setting (for example `"720p"` or `"1080p"`).
    pub(crate) resolution: Option<String>,
}

/// Parameters for `flow_edit`.
#[derive(Debug, Clone, Deserialize, JsonSchema)]
pub(crate) struct EditParams {
    /// Case-insensitive asset ID, name, or prompt substring that selects the source asset.
    /// More than one match gives an error.
    #[serde(rename = "match")]
    pub(crate) r#match: String,
    /// Edit prompt for the matched asset.
    pub(crate) prompt: String,
}

/// Returns the settings mode (`"image"` or `"video"`) for the `mode` parameter of a job.
///
/// Fails for an unknown mode, so that a job does not start in video mode by mistake.
pub(crate) fn generation_mode(raw: Option<&str>) -> Result<&'static str> {
    match raw.unwrap_or("video").trim().to_ascii_lowercase().as_str() {
        "image" | "character" | "scene" => Ok("image"),
        "video" => Ok("video"),
        other => anyhow::bail!("Unknown generation mode '{other}'. Use video or image."),
    }
}

/// Fails when the settings panel did not apply a setting that the caller gave.
///
/// `setup` is the result of `setupGeneration`. A setting that the caller did not give
/// uses a default value, and its status does not stop the job.
fn ensure_given_settings(scene: &SceneParams, setup: &serde_json::Value) -> Result<()> {
    let given = [
        ("mode", scene.mode.clone()),
        ("aspect", scene.aspect.clone()),
        ("count", scene.count.map(|c| c.to_string())),
        ("video_type", scene.video_type.clone()),
        ("duration", scene.duration.clone()),
        ("resolution", scene.resolution.clone()),
    ];
    let failed: Vec<String> = given
        .iter()
        .filter_map(|(key, value)| {
            let value = value.as_deref()?;
            let status = setup
                .get("settings")
                .and_then(|s| s.get(key))
                .and_then(|v| v.as_str())?;
            matches!(status, "mismatch" | "not_found")
                .then(|| format!("{key} '{value}' ({status})"))
        })
        .collect();
    anyhow::ensure!(
        failed.is_empty(),
        "setting_not_applied: Flow did not apply {}. The job did not submit and used no credits. \
         Use a value that the settings panel shows for the selected model, or omit the parameter.",
        failed.join(", ")
    );
    Ok(())
}

/// Configures generation controls, uploads reference frames, writes prompt text, and submits.
///
/// With `enforce_settings`, the job stops before the submit when the settings panel did
/// not apply a setting that `scene` gives. The runtime starts to watch `operation` just
/// before the submit click.
async fn apply_generation_controls(
    engine: &ChromeEngine,
    scene: &SceneParams,
    enforce_settings: bool,
    operation: serde_json::Value,
) -> Result<(serde_json::Value, Operation)> {
    validate_local_files(scene.frames.as_deref(), "Reference image").await?;
    let page_hidden = keep_page_rendering(engine).await.unwrap_or(false);

    let mode = generation_mode(scene.mode.as_deref())?;
    let aspect = scene.aspect.as_deref().unwrap_or("16:9");
    let model = scene
        .model
        .as_deref()
        .map(str::trim)
        .filter(|name| !name.is_empty());
    let count = scene.count.unwrap_or(2).clamp(1, 4);

    let cfg = json!({
        "mode": mode,
        "aspect": aspect,
        "model": model,
        "count": count,
        "prompt": scene.prompt,
        "asset_ids": scene.asset_ids,
        "characters": scene.characters,
        "style_pack": scene.style_pack,
        "video_type": scene.video_type,
        "duration": scene.duration,
        "resolution": scene.resolution,
    });

    let setup_res = engine
        .call_flow_async("setupGeneration", json!([cfg.clone()]))
        .await?;
    ensure_runtime_ok(&setup_res, "Failed to configure Flow generation UI")?;
    if enforce_settings {
        ensure_given_settings(scene, &setup_res)?;
    }

    let res = engine
        .call_flow_async("attachIngredients", json!([cfg]))
        .await?;
    ensure_runtime_ok(&res, "Failed to configure Flow generation UI")?;

    if let Some(frames) = &scene.frames
        && !frames.is_empty()
    {
        let mut uploaded = engine.upload_files("input[type=\"file\"]", frames).await;
        if uploaded.is_err() {
            // The 2026-11-15 front end opens a detached file input from the prompt box menu.
            uploaded = crate::upload::upload_through_menu(
                engine,
                crate::upload::PROMPT_INGREDIENTS_MENU,
                crate::upload::PROMPT_UPLOAD_ITEM,
                frames,
            )
            .await;
        }
        if let Err(first_err) = uploaded {
            let opened_trigger = engine
                .call_flow_js("uploadUiAction", json!(["open_trigger"]))
                .await
                .ok()
                .and_then(|v| v.as_bool())
                .unwrap_or(false);

            if opened_trigger {
                tokio::time::sleep(Duration::from_millis(350)).await;
                engine
                    .upload_files("input[type=\"file\"]", frames)
                    .await
                    .with_context(|| {
                        format!(
                            "Failed to upload reference files {:?} after opening the upload trigger",
                            frames
                        )
                    })?;
            } else {
                return Err(first_err).with_context(|| {
                    format!(
                        "Failed to upload reference files {:?} through input[type=\"file\"]",
                        frames
                    )
                });
            }
        }
        tokio::time::sleep(Duration::from_millis(250)).await;
        let _ = engine
            .call_flow_js("uploadUiAction", json!(["accept_consent"]))
            .await;
        tokio::time::sleep(Duration::from_millis(600)).await;
    }

    let mut submit_res = engine
        .call_flow_async("submitGeneration", json!([]))
        .await?;
    if submit_res.get("ok").and_then(|v| v.as_bool()) != Some(true) {
        let err = submit_res
            .get("error")
            .and_then(|v| v.as_str())
            .unwrap_or("unknown");
        let detail = submit_res
            .get("detail")
            .and_then(|v| v.as_str())
            .filter(|s| !s.is_empty());
        anyhow::ensure!(
            err != "direct_command_not_active",
            "direct_command_not_active: The Agent-first prompt box has no /image, /video, or \
             /animate command, so Start generation would send an Agent turn. The job did not \
             submit and used no credits."
        );
        match detail {
            Some(d) => anyhow::bail!(
                "Failed to find an enabled Create or Generate button in the Flow UI: {} ({})",
                err,
                d
            ),
            None => anyhow::bail!(
                "Failed to find an enabled Create or Generate button in the Flow UI: {}",
                err
            ),
        }
    }
    let op = begin_operation(engine, operation).await?;
    engine.click_mutation(&submit_res).await?;
    if let Some(obj) = submit_res.as_object_mut() {
        obj.insert("setup".to_string(), res);
        obj.insert("page_hidden".to_string(), json!(page_hidden));
        if let Some(settings) = setup_res.get("settings") {
            obj.insert("settings".to_string(), settings.clone());
        }
    }
    Ok((submit_res, op))
}

/// Formats compact setup and submit diagnostics for generation progress logs.
fn format_submit_progress(prefix: &str, submit_res: &serde_json::Value) -> String {
    fn str_or<'a>(obj: Option<&'a serde_json::Value>, key: &str, fallback: &'a str) -> &'a str {
        obj.and_then(|v| v.get(key))
            .and_then(|v| v.as_str())
            .unwrap_or(fallback)
    }
    let bool_or = |obj: Option<&serde_json::Value>, key: &str| {
        obj.and_then(|v| v.get(key))
            .and_then(|v| v.as_bool())
            .map_or("unknown", |b| if b { "true" } else { "false" })
    };

    let setup = submit_res.get("setup");
    let method = str_or(Some(submit_res), "method", "unknown");
    let hit_tag = str_or(Some(submit_res), "hit_tag", "none");
    let hit_inside_btn = bool_or(Some(submit_res), "hit_inside_btn");
    let page_hidden = bool_or(Some(submit_res), "page_hidden");
    let composer = str_or(setup, "composer", "unknown");
    let qa_mode = str_or(setup, "qa_mode", "unknown");
    let prompt_tier = str_or(setup, "prompt_tier", "unknown");
    let prompt_len = setup
        .and_then(|s| s.get("prompt_len"))
        .and_then(|v| v.as_u64())
        .unwrap_or(0);
    let settings_open = bool_or(setup, "settings_open");
    // The status that the settings panel showed for each requested setting.
    let settings = submit_res
        .get("settings")
        .and_then(|v| v.as_object())
        .map(|map| {
            map.iter()
                .map(|(key, status)| format!("{key}:{}", status.as_str().unwrap_or("unknown")))
                .collect::<Vec<_>>()
                .join(",")
        })
        .filter(|list| !list.is_empty())
        .unwrap_or_else(|| "none".to_string());

    format!(
        "{prefix} (method={method}, composer={composer}, qa_mode={qa_mode}, prompt_tier={prompt_tier}, prompt_len={prompt_len}, settings_open={settings_open}, settings={settings}, hit_tag={hit_tag}, hit_inside_btn={hit_inside_btn}, page_hidden={page_hidden})"
    )
}

/// Reads the project assets with the IDs `ids`, in the order of `ids`.
///
/// Fails with an unknown result when the page shows none of them, because Flow made them.
pub(crate) async fn assets_from_ids(
    engine: &ChromeEngine,
    ids: &[String],
) -> Result<(Vec<FlowAsset>, Option<String>, Option<String>)> {
    let snap = list_assets_with_project(engine).await?;
    let assets: Vec<FlowAsset> = ids
        .iter()
        .filter_map(|id| snap.assets.iter().find(|a| &a.id == id).cloned())
        .collect();
    if assets.is_empty() {
        return Err(OutcomeUnknown(format!(
            "outcome_unknown: Flow made the outputs {}, but the project list does not show \
             them. List the project assets before you submit the job again.",
            ids.join(", ")
        ))
        .into());
    }
    Ok((assets, snap.project_id, snap.project_title))
}

/// Downloads and indexes produced assets into SQLite when `should_download` is enabled.
pub(crate) async fn collect_created_assets(
    engine: &ChromeEngine,
    db: &FlowDb,
    assets: Vec<FlowAsset>,
    project_id: Option<String>,
    project_title: Option<String>,
    should_download: bool,
    on_progress: &ProgressCallback,
) -> JobResult {
    let mut files = Vec::new();
    let mut created_ids = Vec::new();
    let mut resources = Vec::new();
    let mut dl_errors = Vec::new();
    for asset in assets {
        created_ids.push(asset.id.clone());
        if should_download {
            match download_resolved_asset(
                engine,
                db,
                &asset,
                project_id.clone(),
                project_title.clone(),
            )
            .await
            {
                Ok(rec) => {
                    files.push(rec.file_path);
                    resources.push(rec.resource_uri);
                }
                Err(e) => dl_errors.push(format!("{}: {}", asset.id, e)),
            }
        }
    }
    if !dl_errors.is_empty() {
        on_progress(format!(
            "completed with download error(s): {}",
            dl_errors.join("; ")
        ));
    }
    JobResult {
        files,
        created: created_ids,
        resources,
    }
}

/// Submits a video or image generation job, waits for new assets, and downloads/indexes them if enabled.
pub(crate) async fn run_generation(
    engine: &ChromeEngine,
    db: &FlowDb,
    scene: &SceneParams,
    on_progress: ProgressCallback,
) -> Result<JobResult> {
    ensure_project_workspace_root(engine).await?;
    ensure_flow_store(engine).await?;
    if scene.video_type.as_deref() == Some("frames") {
        let count = scene.frames.as_ref().map_or(0, Vec::len)
            + scene.asset_ids.as_ref().map_or(0, Vec::len)
            + scene.characters.as_ref().map_or(0, Vec::len);
        anyhow::ensure!(
            count <= 2,
            "Frame mode accepts at most two references, got {count}"
        );
    }
    // Upload local frames into the library first and attach them as assets, so that the
    // uploaded tiles are not counted as generated outputs.
    let uploaded_scene;
    let scene = match scene.frames.as_deref() {
        Some(frames) if !frames.is_empty() => {
            validate_local_files(Some(frames), "Reference image").await?;
            on_progress("uploading reference images".to_string());
            match crate::upload::upload_to_library(engine, frames).await {
                Ok(ids) => {
                    let mut s = scene.clone();
                    s.asset_ids.get_or_insert_with(Vec::new).extend(ids);
                    s.frames = None;
                    uploaded_scene = s;
                    &uploaded_scene
                }
                Err(e) => {
                    on_progress(format!("library upload failed, using prompt upload: {e:#}"));
                    scene
                }
            }
        }
        _ => scene,
    };
    on_progress("preparing Flow UI".to_string());
    let snap = list_assets_with_project(engine).await?;
    let before: Vec<String> = snap.assets.into_iter().map(|a| a.id).collect();
    let expected_count = scene.count.unwrap_or(2).clamp(1, 4);
    let operation = json!({
        "kind": "generate",
        "expected_count": expected_count,
        "project_id": snap.project_id,
        "before_ids": before,
    });

    let (submit_res, op) = apply_generation_controls(engine, scene, true, operation).await?;
    let submit_summary = format_submit_progress("submitted generation", &submit_res);
    on_progress(submit_summary.clone());

    let done = wait_operation(
        engine,
        &op,
        WaitSettings {
            timeout: Duration::from_secs(420),
            label: "generation to produce assets",
            submit_summary: &submit_summary,
            update: None,
        },
        &on_progress,
    )
    .await?;
    on_progress(format!("created {} asset(s)", done.asset_ids.len()));
    let (new_assets, project_id, project_title) = assets_from_ids(engine, &done.asset_ids).await?;
    let should_dl = scene.download.unwrap_or(true);
    Ok(collect_created_assets(
        engine,
        db,
        new_assets,
        project_id,
        project_title,
        should_dl,
        &on_progress,
    )
    .await)
}

/// Opens an edit flow for an asset that matches `match_str`, submits `prompt`, and downloads/indexes outputs.
pub(crate) async fn run_edit(
    engine: &ChromeEngine,
    db: &FlowDb,
    match_str: &str,
    prompt: &str,
    on_progress: ProgressCallback,
) -> Result<JobResult> {
    ensure_project_workspace_root(engine).await?;
    let snap = list_assets_with_project(engine).await?;
    let target = match_one_asset(&snap.assets, match_str, true)?
        .cloned()
        .with_context(|| format!("No asset matches '{}' for edit", match_str))?;
    let submit_project = snap.project_id.clone();
    let before: Vec<String> = snap.assets.iter().map(|a| a.id.clone()).collect();

    let label = if target.name.is_empty() {
        target.id.clone()
    } else {
        target.name.clone()
    };
    on_progress(format!("preparing edit for {}", label));

    let edit_mode =
        if target.kind == "video" || (target.kind == "scene" && target.duration.is_some()) {
            "video"
        } else {
            "image"
        };

    let open_res = engine
        .call_flow_async(
            "openEditAsset",
            json!([target.id, target.url, target.primary_media_id]),
        )
        .await
        .unwrap_or_default();
    let mut opened_in_ui = open_res
        .get("opened")
        .and_then(|v| v.as_bool())
        .unwrap_or(false);

    if !opened_in_ui {
        if let Some(edit_url) = open_res.get("edit_url").and_then(|v| v.as_str()) {
            engine.navigate(edit_url).await?;
            tokio::time::sleep(Duration::from_millis(1200)).await;
            ensure_flow_store(engine).await?;
            opened_in_ui = true;
        }
    } else {
        let _ = ensure_flow_store(engine).await;
    }

    let mut attached_frames: Option<Vec<String>> = None;
    if !opened_in_ui {
        if edit_mode == "video" {
            anyhow::bail!(
                "Could not open an inline edit control or /edit/ route for video asset '{}'",
                label
            );
        }
        if target.url.is_some() || target.primary_media_id.is_some() {
            let local_path =
                if let Some(cached) = db.find_existing_file_for_asset(&target.id).await? {
                    cached.file_path
                } else {
                    let downloaded = download_resolved_asset(
                        engine,
                        db,
                        &target,
                        snap.project_id.clone(),
                        snap.project_title.clone(),
                    )
                    .await?;
                    downloaded.file_path
                };
            attached_frames = Some(vec![local_path]);
        }
    }

    let in_edit_route = engine
        .current_url()
        .await
        .unwrap_or_default()
        .contains("/edit/");
    on_progress(format!("submitting edit for {}", label));
    let scene = SceneParams {
        prompt: prompt.to_string(),
        mode: if in_edit_route {
            None
        } else {
            Some(edit_mode.to_string())
        },
        frames: attached_frames,
        count: Some(1),
        ..Default::default()
    };
    let operation = json!({
        "kind": "edit",
        "expected_count": 1,
        "project_id": submit_project,
        "before_ids": before,
        "watch": {
            "id": target.id,
            "primary_media_id": target.primary_media_id,
            "url": target.url,
        },
    });
    // The edit job selects these settings, and the edit page does not show all of them.
    let (submit_res, op) = apply_generation_controls(engine, &scene, false, operation).await?;
    let submit_summary = format_submit_progress("submitted edit", &submit_res);
    on_progress(submit_summary.clone());

    let done = wait_operation(
        engine,
        &op,
        WaitSettings {
            timeout: Duration::from_secs(420),
            label: "edit to produce assets",
            submit_summary: &submit_summary,
            update: None,
        },
        &on_progress,
    )
    .await?;
    let (created, project_id, project_title) = assets_from_ids(engine, &done.asset_ids).await?;
    ensure_project_workspace_root(engine).await?;
    Ok(collect_created_assets(
        engine,
        db,
        created,
        project_id,
        project_title,
        true,
        &on_progress,
    )
    .await)
}
