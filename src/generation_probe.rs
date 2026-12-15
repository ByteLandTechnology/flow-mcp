// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Check the first generation click before permitting one more click on the same button.

use anyhow::Result;
use serde_json::{Value, json};
use std::collections::HashSet;
use tokio::sync::broadcast::{Receiver, error::TryRecvError};
use tokio::time::{Duration, Instant, sleep_until, timeout};

use crate::assets::read_project_assets;
use crate::engine::{ChromeEngine, NetworkResponseEvent};
use crate::errors::OutcomeUnknown;
use crate::generation::is_generation_rpc_url;

/// Each permitted click adds one acceptance window.
const WINDOW: Duration = Duration::from_secs(25);
/// Give the page time to clear the composer after a click.
const SETTLE: Duration = Duration::from_millis(1500);
/// Limit each observation and overlay cleanup call.
const READ_LIMIT: Duration = Duration::from_secs(2);

/// Restore the overlay after dispatch or when the final check cancels the click.
async fn restore(engine: &ChromeEngine, target: &Value) {
    if target["overlay_neutralized"] == true {
        let _ = timeout(
            READ_LIMIT,
            engine.call_flow_js("restoreSubmitOverlay", json!([])),
        )
        .await;
    }
}

/// Send one click. Restore the overlay after mouse release or a dispatch error.
pub(crate) async fn dispatch_submit(engine: &ChromeEngine, target: &Value) -> Result<()> {
    let click = engine.click_mutation(target).await;
    restore(engine, target).await;
    anyhow::ensure!(click?, "submit target has no coordinates");
    Ok(())
}

/// Use a separate receiver so the asset wait still sees all responses and errors.
pub(crate) struct SubmitProbe {
    /// Time of the first dispatch.
    started: Instant,
    /// Network events from the first dispatch onward.
    events: Receiver<NetworkResponseEvent>,
}

impl SubmitProbe {
    /// Start the probe before the first click.
    pub(crate) fn new(events: Receiver<NetworkResponseEvent>) -> Self {
        Self {
            started: Instant::now(),
            events,
        }
    }

    /// Do not repeat a request in flight, a rejected request, or a click with missing events.
    fn network_quiet(&mut self) -> bool {
        loop {
            match self.events.try_recv() {
                Ok(event)
                    if event.url.contains("/AiSandboxAngularFrontend/jserror")
                        || (event.method.eq_ignore_ascii_case("POST")
                            && is_generation_rpc_url(&event.url)) =>
                {
                    return false;
                }
                Ok(_) => continue,
                Err(TryRecvError::Empty) => return true,
                Err(_) => return false,
            }
        }
    }

    /// Never repeat a click after the composer clears or a new tile appears.
    pub(crate) async fn observe(
        mut self,
        engine: &ChromeEngine,
        prompt: &str,
        project: Option<&str>,
        before: &HashSet<String>,
        summary: &mut String,
    ) -> Result<Option<Instant>> {
        sleep_until(self.started + SETTLE).await;
        let mut deadline = Some(self.started + WINDOW);
        let mut target = Value::Null;
        let mut first = String::new();
        for pass in 0..2 {
            let snapshot = timeout(READ_LIMIT, read_project_assets(engine)).await;
            let same_project = match snapshot {
                Ok(Ok(snap)) if project.is_some() && snap.project_id.as_deref() == project => {
                    if snap.assets.iter().any(|asset| !before.contains(&asset.id)) {
                        deadline = None;
                    }
                    true
                }
                _ => false,
            };
            let state = composer_state(engine, prompt, &target).await;
            let composer = state["composer"].as_str().unwrap_or("unknown");
            if pass == 0 {
                first = composer.to_string();
            }
            if composer == "empty" {
                deadline = None;
            }
            let quiet = self.network_quiet();
            if !same_project
                || !quiet
                || composer != "matching"
                || state["enabled"] != true
                || deadline.is_none_or(|t| Instant::now() >= t)
            {
                restore(engine, &target).await;
                summary.push_str(&format!(", reclick=false, first_composer={first}, observed_composer={composer}, network_quiet={quiet}"));
                return Ok(deadline);
            }
            if pass == 0 {
                // Reuse the same DOM button and overlay checks. Do not set the prompt again.
                let prepared = timeout(
                    Duration::from_secs(6),
                    engine.call_flow_async("submitGeneration", json!([true])),
                )
                .await;
                match prepared {
                    Ok(Ok(point)) if point["ok"] == true && point["hit_inside_btn"] == true => {
                        target = point
                    }
                    _ => {
                        summary.push_str(
                            ", reclick=false, first_composer=matching, target_unavailable=true",
                        );
                        return Ok(deadline);
                    }
                }
            }
        }
        let second = Instant::now();
        dispatch_submit(engine, &target).await.map_err(|error| OutcomeUnknown(format!(
            "outcome_unknown: reclick=true, first_composer=matching, dispatch failed: {error:#}. Check the project and credits before retrying."
        )))?;
        sleep_until(second + SETTLE).await;
        let state = composer_state(engine, prompt, &Value::Null).await;
        let composer = state["composer"].as_str().unwrap_or("unknown");
        summary.push_str(&format!(
            ", reclick=true, first_composer=matching, observed_composer={composer}"
        ));
        if let Ok(Ok(snap)) = timeout(READ_LIMIT, read_project_assets(engine)).await
            && project.is_some()
            && snap.project_id.as_deref() == project
            && snap.assets.iter().any(|asset| !before.contains(&asset.id))
        {
            return Ok(None);
        }
        Ok(Some(self.started + WINDOW + WINDOW))
    }
}

/// Do not use a missing textbox as evidence of an empty prompt.
async fn composer_state(engine: &ChromeEngine, prompt: &str, target: &Value) -> Value {
    timeout(
        READ_LIMIT,
        engine.call_flow_js("generationSubmitState", json!([prompt, target])),
    )
    .await
    .ok()
    .and_then(Result::ok)
    .unwrap_or(Value::Null)
}
