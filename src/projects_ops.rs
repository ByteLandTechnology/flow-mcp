// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Google Flow project list, create, open, rename, and delete operations.

use anyhow::Result;
use schemars::JsonSchema;
use serde::Deserialize;
use serde_json::{Value, json};
use tokio::time::{Duration, Instant};

use crate::config::FLOW_URL;
use crate::engine::ChromeEngine;
use crate::project::{
    build_suffix, ensure_flow_store, ensure_project_workspace_root, ensure_signed_in_flow_page,
    eval_project_nav, project_id_from_url, project_workspace_url, read_snapshot,
};

/// Parameters for `flow_new_project`.
#[derive(Debug, Clone, Deserialize, JsonSchema)]
pub(crate) struct NewProjectParams {
    /// Project title applied after creation.
    pub(crate) title: Option<String>,
}

/// Parameters for `flow_projects`.
#[derive(Debug, Clone, Deserialize, JsonSchema)]
pub(crate) struct ProjectsParams {
    /// Action name: "list" (default), "create", "open", "rename", or "delete".
    pub(crate) action: Option<String>,
    /// Target project ID (optional for "open", "rename", or "delete").
    pub(crate) id: Option<String>,
    /// Project title for "create" or "rename", or case-insensitive title match for "open" or "delete".
    pub(crate) title: Option<String>,
}

/// Navigates to the Flow home page, clicks "New project", and persists `title` when provided.
pub(crate) async fn create_project(engine: &ChromeEngine, title: Option<&str>) -> Result<Value> {
    engine.ensure_page().await?;
    let initial_url = engine.current_url().await.unwrap_or_default();
    let already_on_home = crate::auth::is_signed_in_flow_url(&initial_url)
        && project_id_from_url(&initial_url).is_none();
    if !already_on_home {
        engine.navigate(FLOW_URL).await?;
        tokio::time::sleep(Duration::from_millis(900)).await;
    }
    let mut url = ensure_signed_in_flow_page(engine).await?;
    if project_id_from_url(&url).is_some() {
        engine.navigate(FLOW_URL).await?;
        tokio::time::sleep(Duration::from_millis(900)).await;
        url = ensure_signed_in_flow_page(engine).await?;
    }

    let mut clicked = false;
    for attempt in 0..50 {
        if attempt == 12 && already_on_home {
            engine.navigate(FLOW_URL).await?;
            tokio::time::sleep(Duration::from_millis(900)).await;
            url = ensure_signed_in_flow_page(engine).await?;
        }
        if eval_project_nav(engine, "click_new_project")
            .await?
            .as_bool()
            .unwrap_or(false)
        {
            clicked = true;
            break;
        }
        tokio::time::sleep(Duration::from_millis(300)).await;
    }
    if clicked {
        for _ in 0..40 {
            tokio::time::sleep(Duration::from_millis(400)).await;
            let cur = engine.current_url().await?;
            if cur.contains("accounts.google.com") {
                anyhow::bail!(
                    "Google Flow redirected to Google Sign-In ({}). Call flow_login to sign in.",
                    cur
                );
            }
            url = cur.clone();
            if project_id_from_url(&cur).is_some() {
                let has_ws = eval_project_nav(engine, "has_workspace")
                    .await
                    .ok()
                    .and_then(|v| v.as_bool())
                    .unwrap_or(false);
                if has_ws {
                    break;
                }
            }
        }
    }
    let project_id = project_id_from_url(&url);
    let mut final_title = title
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    if project_id.is_some() {
        let _ = ensure_flow_store(engine).await;
        if let Some(desired_title) = final_title.as_deref() {
            let res = run_projects_op(
                engine,
                json!({
                    "action": "set_title",
                    "title": desired_title,
                }),
            )
            .await?;
            if res.get("ok").and_then(|v| v.as_bool()) != Some(true) {
                anyhow::bail!(
                    "Failed to set project title: {}",
                    res.get("error")
                        .and_then(|v| v.as_str())
                        .unwrap_or("unknown")
                );
            }
            final_title = Some(confirm_project_title(engine, desired_title).await?);
        }
    }
    Ok(json!({
        "created": clicked && project_id.is_some(),
        "clicked": clicked,
        "project_id": project_id,
        "title": final_title,
        "url": url,
    }))
}

/// Invokes `projectsOp(req)` on the active Chrome page.
async fn run_projects_op(engine: &ChromeEngine, req: Value) -> Result<Value> {
    engine.call_flow_async("projectsOp", json!([req])).await
}

/// Navigates to the signed-in Google Flow home page.
async fn open_signed_in_home_page(engine: &ChromeEngine) -> Result<()> {
    engine.ensure_page().await?;
    engine.navigate(FLOW_URL).await?;
    tokio::time::sleep(Duration::from_millis(900)).await;
    let _ = ensure_signed_in_flow_page(engine).await?;
    tokio::time::sleep(Duration::from_millis(500)).await;
    Ok(())
}

/// Lists all existing Flow projects from the Flow home page.
async fn list_projects(engine: &ChromeEngine) -> Result<Value> {
    open_signed_in_home_page(engine).await?;
    let res = run_projects_op(engine, json!({ "action": "list" })).await?;
    if res.get("ok").and_then(|v| v.as_bool()) != Some(true) {
        anyhow::bail!(
            "Failed to list Flow projects: {}",
            res.get("error")
                .and_then(|v| v.as_str())
                .unwrap_or("unknown")
        );
    }
    Ok(res)
}

/// Opens a Flow project by `id` or `title` and binds the project store.
async fn open_project(
    engine: &ChromeEngine,
    id: Option<&str>,
    title: Option<&str>,
) -> Result<Value> {
    let mut target_id = id.map(|s| s.trim().to_string()).filter(|s| !s.is_empty());
    let mut matched_title = title.map(|s| s.trim().to_string());

    if target_id.is_none() {
        let want = title
            .map(|s| s.trim().to_ascii_lowercase())
            .filter(|s| !s.is_empty())
            .ok_or_else(|| anyhow::anyhow!("Provide `id` or `title` to open a project"))?;
        let listed = list_projects(engine).await?;
        let projects = listed
            .get("projects")
            .and_then(|v| v.as_array())
            .cloned()
            .unwrap_or_default();
        let hit = projects.into_iter().find(|p| {
            p.get("title")
                .and_then(|v| v.as_str())
                .map(|t| t.trim().to_ascii_lowercase().contains(&want))
                .unwrap_or(false)
        });
        let Some(p) = hit else {
            anyhow::bail!("No Google Flow project matches title '{}'", want);
        };
        target_id = p.get("id").and_then(|v| v.as_str()).map(|s| s.to_string());
        if let Some(t) = p.get("title").and_then(|v| v.as_str()) {
            matched_title = Some(t.to_string());
        }
    }

    let pid =
        target_id.ok_or_else(|| anyhow::anyhow!("Resolved project has no valid project ID"))?;
    let cur = engine.current_url().await.unwrap_or_default();
    let project_url = project_workspace_url(&cur, &pid);
    engine.navigate(&project_url).await?;
    tokio::time::sleep(Duration::from_millis(800)).await;
    ensure_flow_store(engine).await?;
    let snap = read_snapshot(engine).await?;
    Ok(json!({
        "opened": true,
        "project_id": pid,
        "title": snap.get("projectTitle").and_then(|v| v.as_str()).map(|s| s.to_string()).or(matched_title),
        "url": engine.current_url().await.unwrap_or(project_url),
        "assets_count": snap.get("assets").and_then(|v| v.as_array()).map(|a| a.len()).unwrap_or(0),
        "collections_count": snap.get("collections").and_then(|v| v.as_array()).map(|c| c.len()).unwrap_or(0),
    }))
}

/// Returns true when the header editable title control holds `desired` outside editing mode.
async fn dom_project_title_matches(engine: &ChromeEngine, desired: &str) -> bool {
    let Ok(res) = run_projects_op(engine, json!({ "action": "get_title" })).await else {
        return false;
    };
    res.get("ok").and_then(Value::as_bool) == Some(true)
        && res.get("editing").and_then(Value::as_bool) == Some(false)
        && res.get("title").and_then(Value::as_str).map(str::trim) == Some(desired)
}

/// Polls project snapshots or the settled header title input until the title holds `desired`.
async fn confirm_project_title(engine: &ChromeEngine, desired: &str) -> Result<String> {
    let deadline = Instant::now() + Duration::from_secs(6);
    tokio::time::sleep(Duration::from_millis(250)).await;
    while Instant::now() < deadline {
        match read_snapshot(engine).await {
            Ok(snap) => {
                if snap
                    .get("projectTitle")
                    .and_then(Value::as_str)
                    .map(str::trim)
                    == Some(desired)
                {
                    tokio::time::sleep(Duration::from_millis(200)).await;
                    if let Ok(settled) = read_snapshot(engine).await
                        && settled
                            .get("projectTitle")
                            .and_then(Value::as_str)
                            .map(str::trim)
                            == Some(desired)
                    {
                        return Ok(desired.to_string());
                    }
                }
            }
            Err(_) if dom_project_title_matches(engine, desired).await => {
                tokio::time::sleep(Duration::from_millis(200)).await;
                if dom_project_title_matches(engine, desired).await {
                    return Ok(desired.to_string());
                }
            }
            Err(_) => {}
        }
        tokio::time::sleep(Duration::from_millis(250)).await;
    }
    anyhow::bail!(
        "Failed to confirm project title '{desired}' in the Flow project store{}",
        build_suffix(engine).await
    )
}

/// Counts entries in a `projectsOp` list payload that match `id` or exact `title`.
fn count_matching_project_entries(
    entries: &[Value],
    id: Option<&str>,
    title: Option<&str>,
) -> usize {
    let want_id = id.map(str::trim).filter(|s| !s.is_empty());
    let want_title = title.map(str::trim).filter(|s| !s.is_empty());
    entries
        .iter()
        .filter(|entry| {
            if let Some(wid) = want_id
                && entry.get("id").and_then(Value::as_str) == Some(wid)
            {
                return true;
            }
            if let Some(wtitle) = want_title
                && entry
                    .get("title")
                    .and_then(Value::as_str)
                    .is_some_and(|t| t.trim().eq_ignore_ascii_case(wtitle))
            {
                return true;
            }
            false
        })
        .count()
}

/// Polls home-view project entries until the deleted project is absent from the page.
async fn confirm_project_deleted(
    engine: &ChromeEngine,
    deleted_id: Option<&str>,
    title: Option<&str>,
    before_matches: usize,
) -> Result<()> {
    let want_id = deleted_id.map(str::trim).filter(|s| !s.is_empty());
    let deadline = Instant::now() + Duration::from_secs(5);
    while Instant::now() < deadline {
        let listed = run_projects_op(engine, json!({ "action": "list" })).await?;
        if listed.get("ok").and_then(Value::as_bool) == Some(true)
            && let Some(projects) = listed.get("projects").and_then(Value::as_array)
        {
            let gone = match want_id {
                Some(did) => !projects
                    .iter()
                    .any(|p| p.get("id").and_then(Value::as_str) == Some(did)),
                None => count_matching_project_entries(projects, None, title) < before_matches,
            };
            if gone {
                return Ok(());
            }
        }
        tokio::time::sleep(Duration::from_millis(250)).await;
    }
    anyhow::bail!("Failed to confirm project deletion on the Flow home page")
}

/// Renames the active project (or the project identified by `id`).
async fn rename_project(engine: &ChromeEngine, id: Option<&str>, title: &str) -> Result<Value> {
    let trimmed = title.trim();
    if trimmed.is_empty() {
        anyhow::bail!("New project title must not be empty");
    }
    if let Some(pid) = id.map(|s| s.trim()).filter(|s| !s.is_empty()) {
        let cur = engine.current_url().await.unwrap_or_default();
        if project_id_from_url(&cur).as_deref() != Some(pid) {
            let _ = open_project(engine, Some(pid), None).await?;
        }
    } else {
        ensure_project_workspace_root(engine).await?;
        let _ = ensure_flow_store(engine).await;
    }
    let res = run_projects_op(engine, json!({ "action": "set_title", "title": trimmed })).await?;
    if res.get("ok").and_then(|v| v.as_bool()) != Some(true) {
        anyhow::bail!(
            "Failed to rename project: {}",
            res.get("error")
                .and_then(|v| v.as_str())
                .unwrap_or("unknown")
        );
    }
    let confirmed_title = confirm_project_title(engine, trimmed).await?;
    let cur = engine.current_url().await.unwrap_or_default();
    Ok(json!({
        "ok": true,
        "project_id": project_id_from_url(&cur),
        "title": confirmed_title,
    }))
}

/// Deletes a Flow project from the Flow home page by `id` or exact `title`.
async fn delete_project(
    engine: &ChromeEngine,
    id: Option<&str>,
    title: Option<&str>,
) -> Result<Value> {
    if id.map(|s| s.trim()).filter(|s| !s.is_empty()).is_none()
        && title.map(|s| s.trim()).filter(|s| !s.is_empty()).is_none()
    {
        anyhow::bail!("Provide `id` or `title` to delete a project");
    }
    open_signed_in_home_page(engine).await?;

    let before_list = run_projects_op(engine, json!({ "action": "list" })).await?;
    let before_matches = before_list
        .get("projects")
        .and_then(Value::as_array)
        .map_or(1, |projects| {
            count_matching_project_entries(projects, id, title)
        });

    let res = run_projects_op(
        engine,
        json!({ "action": "delete", "project_id": id, "title": title }),
    )
    .await?;
    if res.get("ok").and_then(|v| v.as_bool()) != Some(true) {
        anyhow::bail!(
            "Failed to delete project: {}",
            res.get("error")
                .and_then(|v| v.as_str())
                .unwrap_or("unknown")
        );
    }
    let deleted_id = res.get("deleted_id").and_then(Value::as_str).or(id);
    confirm_project_deleted(engine, deleted_id, title, before_matches).await?;
    Ok(res)
}

/// Dispatches `flow_projects` actions (`list`, `create`, `open`, `rename`, `delete`).
pub(crate) async fn handle_projects(engine: &ChromeEngine, req: ProjectsParams) -> Result<Value> {
    let action = req.action.as_deref().unwrap_or("list").trim();
    match action {
        "list" => list_projects(engine).await,
        "create" => create_project(engine, req.title.as_deref()).await,
        "open" => open_project(engine, req.id.as_deref(), req.title.as_deref()).await,
        "rename" => {
            let title = req
                .title
                .as_deref()
                .ok_or_else(|| anyhow::anyhow!("`title` is required for action \"rename\""))?;
            rename_project(engine, req.id.as_deref(), title).await
        }
        "delete" => delete_project(engine, req.id.as_deref(), req.title.as_deref()).await,
        other => anyhow::bail!("Unknown project action: {}", other),
    }
}
