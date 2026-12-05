// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Google Flow project navigation, session checks, and Angular store discovery.
//!
//! Drives the Google Flow Angular SPA inside [`ChromeEngine`] to check session state,
//! open or create a project workspace, bind the verified project store, and read asset and
//! collection snapshots.

use anyhow::Result;
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use tokio::time::Duration;

use crate::auth::{check_page_auth, check_page_signed_in, is_flow_host_url, redirect_sso_if_about};
use crate::config::{FLOW_URL, has_persisted_session};
use crate::engine::{ChromeEngine, ENGINE_NAME};
pub(crate) use crate::project_route::{
    project_id_from_url, project_subroute_url, project_workspace_url,
};
use crate::project_store::{bind_current_store, prepare_project_store_status};

/// Angular error code for a required input that has no value yet.
const ANGULAR_REQUIRED_INPUT_ERROR: &str = "NG0950";

/// Parameters for `flow_status`.
#[derive(Debug, Clone, Deserialize, JsonSchema)]
pub(crate) struct StatusParams {
    /// Check the active Chrome page without navigation when true (default false).
    pub(crate) probe: Option<bool>,
}

/// Snapshot of the active Google Flow session and open project.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct FlowStatus {
    /// True when the browser session is signed in to Google Flow.
    pub(crate) signed_in: bool,
    /// True when the active URL points to a `/project/<id>` workspace.
    pub(crate) in_project: bool,
    /// Active project title when available.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) project: Option<String>,
    /// Active project ID parsed from `/project/<id>`.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) project_id: Option<String>,
    /// Active page URL in Chrome.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) url: Option<String>,
    /// Remaining AI credits on the Flow page.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) credits: Option<i64>,
    /// Number of media assets in the project store.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) assets_count: Option<usize>,
    /// Number of collections in the project store.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) collections_count: Option<usize>,
    /// True when the active Chrome page session exists.
    pub(crate) page_ready: bool,
    /// Browser engine identifier (`"chrome-cdp"`).
    pub(crate) engine: String,
    /// Front-end build label and project store checks of the active page.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) frontend: Option<Value>,
    /// Error message when page startup or probing fails.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) error: Option<String>,
}

/// Navigates back to `/project/<id>` when Chrome is on a non-grid project subroute.
pub(crate) async fn ensure_project_workspace_root(engine: &ChromeEngine) -> Result<()> {
    let is_subroute = |url: &str| {
        let path = url.split(['?', '#']).next().unwrap_or_default();
        let Some((_, project)) = path.split_once("/project/") else {
            return false;
        };
        let mut segs = project.trim_end_matches('/').split('/');
        if segs.next().is_none_or(str::is_empty) {
            return false;
        }
        match (segs.next(), segs.next(), segs.next()) {
            (
                Some(
                    "character" | "scene" | "edit" | "chat" | "tool" | "tools" | "create-tool"
                    | "trash",
                ),
                _,
                _,
            ) => true,
            (Some("collection"), Some(cid), Some("character")) => !cid.is_empty(),
            _ => false,
        }
    };
    let current = engine.current_url().await?;
    if !is_subroute(&current) {
        return Ok(());
    }
    let project_id = project_id_from_url(&current)
        .ok_or_else(|| anyhow::anyhow!("Cannot identify the active Flow project"))?;
    let workspace = project_workspace_url(&current, &project_id);
    let returned = |url: &str| {
        is_flow_host_url(url)
            && !is_subroute(url)
            && project_id_from_url(url).as_deref() == Some(project_id.as_str())
            && project_workspace_url(url, &project_id) == workspace
    };
    let _ = eval_project_nav(engine, "exit_subroute").await;
    if returned(&engine.current_url().await.unwrap_or_default()) {
        return Ok(());
    }
    engine.navigate(&workspace).await?;
    for _ in 0..10 {
        if returned(&engine.current_url().await.unwrap_or_default()) {
            return Ok(());
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    anyhow::bail!("Cannot return to the active Flow project workspace")
}

/// Opens a Flow page and verifies access with the active Chrome profile.
pub(crate) async fn ensure_signed_in_flow_page(engine: &ChromeEngine) -> Result<String> {
    engine.ensure_page().await?;
    let mut url = engine.current_url().await?;
    if !is_flow_host_url(&url) {
        engine.navigate(FLOW_URL).await?;
        tokio::time::sleep(Duration::from_millis(600)).await;
        url = engine.current_url().await?;
    }
    redirect_sso_if_about(engine, &mut url).await?;
    if url.contains("accounts.google.com") {
        anyhow::bail!(
            "Google Flow session is not signed in (current URL: {}). Call flow_login first.",
            url
        );
    }
    if !check_page_signed_in(engine).await {
        url = engine.current_url().await.unwrap_or(url);
        anyhow::bail!(
            "Session is not signed in to Google Flow (at {}). Complete sign-in and call flow_login.",
            url
        );
    }
    url = engine.current_url().await.unwrap_or(url);
    Ok(url)
}

/// Evaluates `projectNav(action)` in the active browser page.
pub(crate) async fn eval_project_nav(engine: &ChromeEngine, action: &str) -> Result<Value> {
    engine.call_flow_async("projectNav", json!([action])).await
}

/// Reads Google Flow session state without navigation when `probe` is `true`,
/// or opens Flow when `probe` is `false`. Reads the store without changing project routes.
pub(crate) async fn get_flow_state(engine: &ChromeEngine, probe: bool) -> FlowStatus {
    if !probe && !engine.has_page().await && !has_persisted_session() {
        return FlowStatus {
            signed_in: false,
            in_project: false,
            project: None,
            project_id: None,
            url: None,
            credits: None,
            assets_count: None,
            collections_count: None,
            page_ready: false,
            engine: ENGINE_NAME.to_string(),
            frontend: None,
            error: None,
        };
    }

    let (page_ready, page_err) = if probe {
        (engine.has_page().await, None)
    } else {
        match engine.ensure_page().await {
            Ok(()) => (true, None),
            Err(err) => (false, Some(err)),
        }
    };

    if !page_ready {
        let error = if probe {
            Some("No active Flow page exists".to_string())
        } else if let Some(err) = page_err {
            Some(format!("Failed to initialize the Chrome page: {err:#}"))
        } else {
            Some("Failed to initialize the Chrome page".to_string())
        };
        return FlowStatus {
            signed_in: false,
            in_project: false,
            project: None,
            project_id: None,
            url: None,
            credits: None,
            assets_count: None,
            collections_count: None,
            page_ready: false,
            engine: ENGINE_NAME.to_string(),
            frontend: None,
            error,
        };
    }

    let mut url = engine.current_url().await.unwrap_or_default();
    if !probe {
        if url.is_empty() || url == "about:blank" {
            let _ = engine.navigate(FLOW_URL).await;
            url = engine.current_url().await.unwrap_or_default();
        }
        let _ = redirect_sso_if_about(engine, &mut url).await;
    }
    let auth_check = check_page_auth(engine, false).await;
    if !probe {
        url = engine.current_url().await.unwrap_or(url);
    }
    let project_id = project_id_from_url(&url);
    let in_project = project_id.is_some();
    let signed_in = auth_check
        .get("signed_in")
        .and_then(Value::as_bool)
        .unwrap_or(false);

    let mut project = auth_check
        .get("title")
        .and_then(|v| v.as_str())
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    let mut credits = None;
    let mut assets_count = None;
    let mut collections_count = None;

    if let Some(project_id) = &project_id {
        prepare_project_store_status(engine, project_id).await;
    }

    if in_project {
        let snap = engine
            .call_flow_js("readStoreSnapshot", json!([]))
            .await
            .unwrap_or(Value::Null);
        if snap.get("ok").and_then(|v| v.as_bool()) == Some(true) {
            if let Some(t) = snap.get("projectTitle").and_then(|v| v.as_str())
                && !t.is_empty()
            {
                project = Some(t.to_string());
            }
            credits = snap.get("credits").and_then(|v| v.as_i64());
            assets_count = snap
                .get("assets")
                .and_then(|v| v.as_array())
                .map(|a| a.len());
            collections_count = snap
                .get("collections")
                .and_then(|v| v.as_array())
                .map(|c| c.len());
        }
    }

    let frontend = if in_project {
        engine.call_flow_js("probeStore", json!([])).await.ok()
    } else if is_flow_host_url(&url) {
        engine.call_flow_js("probeBuild", json!([])).await.ok()
    } else {
        None
    };

    FlowStatus {
        signed_in,
        in_project,
        project,
        project_id,
        url: Some(url),
        credits,
        assets_count,
        collections_count,
        page_ready: true,
        engine: ENGINE_NAME.to_string(),
        frontend,
        error: None,
    }
}

/// Signs in if needed, opens a `/project/<id>` route, and binds the verified project store.
pub(crate) async fn ensure_flow_store(engine: &ChromeEngine) -> Result<()> {
    let Some(_store_guard) = engine.try_lock_project_store() else {
        let url = engine.current_url().await?;
        if let Some(project_id) = project_id_from_url(&url) {
            let status = engine
                .call_flow_js("projectStoreStatus", json!([project_id]))
                .await?;
            if status["ok"].as_bool() == Some(true) {
                return Ok(());
            }
        }
        anyhow::bail!("The Flow project store is busy");
    };
    let mut url = ensure_signed_in_flow_page(engine).await?;

    if project_id_from_url(&url).is_none() {
        let entered = eval_project_nav(engine, "enter_existing")
            .await
            .unwrap_or(Value::Null);

        if entered.as_str() == Some("none") {
            anyhow::bail!(
                "No Google Flow project is open. Call flow_new_project or flow_projects to create one first."
            );
        }

        let mut entered_project = false;
        for _ in 0..30 {
            tokio::time::sleep(Duration::from_millis(500)).await;
            let cur = engine.current_url().await.unwrap_or_default();
            if cur.contains("accounts.google.com") {
                anyhow::bail!(
                    "Google Flow redirected to Google Sign-In ({}). Call flow_login to sign in.",
                    cur
                );
            }
            if project_id_from_url(&cur).is_some() {
                url = cur;
                entered_project = true;
                let has_workspace = eval_project_nav(engine, "has_workspace")
                    .await
                    .ok()
                    .and_then(|v| v.as_bool())
                    .unwrap_or(false);
                if has_workspace {
                    break;
                }
            }
        }

        if !entered_project {
            anyhow::bail!(
                "No Google Flow project is open. Call flow_new_project or flow_projects to open or create one first."
            );
        }
    }

    let Some(project_id) = project_id_from_url(&url) else {
        anyhow::bail!(
            "No Google Flow project is open. Call flow_new_project or flow_projects to open or create one first."
        );
    };

    let workspace = project_workspace_url(&url, &project_id);
    let mut input_pending = false;
    for attempt in 0..10 {
        let active_url = engine.current_url().await?;
        anyhow::ensure!(
            is_flow_host_url(&active_url)
                && project_id_from_url(&active_url).as_deref() == Some(project_id.as_str())
                && project_workspace_url(&active_url, &project_id) == workspace,
            "The active Flow project changed during store setup"
        );
        let status = store_loading_result(bind_current_store(engine, &project_id).await)?;
        let status_err = status.get("error").and_then(Value::as_str);
        if status["ok"].as_bool() == Some(true) {
            return Ok(());
        }
        if status_err == Some("unsupported_front_end") {
            anyhow::bail!(
                "Google Flow front end build is not supported (unsupported_front_end).{}",
                build_suffix(engine).await
            );
        }
        if status_err == Some("store_loading") {
            tokio::time::sleep(Duration::from_millis(250)).await;
            continue;
        }
        input_pending = status_err == Some(ANGULAR_REQUIRED_INPUT_ERROR);

        let discovery =
            store_loading_result(engine.call_flow_async("discoverStore", json!([])).await)?;
        let discovery_err = discovery.get("error").and_then(Value::as_str);
        if discovery_err == Some("unsupported_front_end") {
            anyhow::bail!(
                "Google Flow front end build is not supported (unsupported_front_end).{}",
                build_suffix(engine).await
            );
        }
        input_pending |= discovery_err == Some(ANGULAR_REQUIRED_INPUT_ERROR);
        if discovery["bound"].as_bool() == Some(true) {
            tokio::time::sleep(Duration::from_millis(250)).await;
            continue;
        }
        if attempt == 2 && !input_pending {
            let pos = eval_project_nav(engine, "first_tile_center")
                .await
                .unwrap_or(Value::Null);
            if let (Some(x), Some(y)) = (
                pos.get("x").and_then(|v| v.as_f64()),
                pos.get("y").and_then(|v| v.as_f64()),
            ) {
                let _ = engine.mouse_move(x, y).await;
            }
        }
        tokio::time::sleep(Duration::from_millis(350)).await;
    }
    if input_pending {
        anyhow::bail!(
            "The Flow project store is still loading (Angular {ANGULAR_REQUIRED_INPUT_ERROR}).{}",
            build_suffix(engine).await
        );
    }
    anyhow::bail!(
        "Failed to bind the Flow project store. Open a Flow project first.{}",
        build_suffix(engine).await
    )
}

/// Treats an unset Angular input as a loading result for a project store read.
fn store_loading_result(result: Result<Value>) -> Result<Value> {
    match result {
        Err(error)
            if error.to_string().lines().next().is_some_and(|line| {
                line.strip_prefix("JavaScript error: ")
                    .is_some_and(|message| {
                        message
                            .split(|ch: char| !ch.is_ascii_alphanumeric())
                            .any(|part| part == ANGULAR_REQUIRED_INPUT_ERROR)
                    })
            }) =>
        {
            Ok(json!({ "ok": false, "error": ANGULAR_REQUIRED_INPUT_ERROR }))
        }
        result => result,
    }
}

/// Returns a message suffix with the front-end build label, or an empty string when the page has no label.
pub(crate) async fn build_suffix(engine: &ChromeEngine) -> String {
    match engine.build_label().await {
        Some(label) => format!(" Flow front end build: {label}."),
        None => String::new(),
    }
}

/// Binds the Flow store if needed and returns a JSON snapshot of assets, collections, title, and credits.
pub(crate) async fn read_snapshot(engine: &ChromeEngine) -> Result<Value> {
    if engine.has_page().await
        && let Ok(snap) = engine.call_flow_js("readStoreSnapshot", json!([])).await
    {
        if snap.get("ok").and_then(|v| v.as_bool()) == Some(true) {
            return Ok(snap);
        }
        if snap.get("error").and_then(Value::as_str) == Some("unsupported_front_end") {
            anyhow::bail!(
                "Google Flow front end build is not supported (unsupported_front_end).{}",
                build_suffix(engine).await
            );
        }
    }
    ensure_flow_store(engine).await?;
    let mut last_err = "store_not_bound".to_string();
    for attempt in 0..25 {
        let snap = store_loading_result(engine.call_flow_js("readStoreSnapshot", json!([])).await)?;
        if snap.get("ok").and_then(|v| v.as_bool()) == Some(true) {
            return Ok(snap);
        }
        last_err = snap
            .get("error")
            .and_then(|v| v.as_str())
            .unwrap_or("unknown")
            .to_string();
        if last_err == "unsupported_front_end" {
            anyhow::bail!(
                "Google Flow front end build is not supported (unsupported_front_end).{}",
                build_suffix(engine).await
            );
        }
        if attempt < 2
            && matches!(
                last_err.as_str(),
                "store_not_bound" | "route_changed" | "project_mismatch"
            )
        {
            ensure_flow_store(engine).await?;
            continue;
        }
        let delay_ms = if matches!(
            last_err.as_str(),
            "store_loading" | ANGULAR_REQUIRED_INPUT_ERROR
        ) {
            200
        } else {
            150
        };
        tokio::time::sleep(Duration::from_millis(delay_ms)).await;
    }
    anyhow::bail!(
        "Failed to read Flow asset snapshot ({last_err}){}",
        build_suffix(engine).await
    );
}
