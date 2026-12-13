// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Gate for operations that change data in Google Flow.
//!
//! The names that this program reads from the Flow page are correct only for a verified
//! front-end build. On a different build, a write can go to a wrong field or a wrong
//! control. Thus each operation that changes data calls this gate first, and it stops
//! when the page does not run a verified build. Read operations do not call the gate.

use anyhow::Result;
use std::time::Duration;

use crate::engine::ChromeEngine;
use crate::frontend_snapshot::is_verified_build;
use crate::project::ensure_signed_in_flow_page;

/// Number of attempts to read the build label of a page that loads.
const LABEL_ATTEMPTS: u32 = 10;

/// Pause between two attempts to read the build label.
const LABEL_INTERVAL: Duration = Duration::from_millis(300);

/// Opens a signed-in Flow page and fails when its front-end build is not verified.
///
/// A page that the front-end pin answers shows the label of the saved build, so the gate
/// lets it pass.
pub(crate) async fn ensure_verified_build(engine: &ChromeEngine) -> Result<()> {
    ensure_signed_in_flow_page(engine).await?;
    let mut label = engine.build_label().await;
    for _ in 1..LABEL_ATTEMPTS {
        if label.is_some() {
            break;
        }
        tokio::time::sleep(LABEL_INTERVAL).await;
        label = engine.build_label().await;
    }
    match label {
        Some(label) if is_verified_build(&label) => Ok(()),
        Some(label) => anyhow::bail!(
            "unsupported_front_end: Google Flow runs the front-end build {label}, and this flow-mcp version did not verify it. Operations that change data do not run on this build, and this operation used no credits. Update flow-mcp. Read `frontend_pin.skip_reason` in flow_status to see why the front-end pin did not load a saved build."
        ),
        None => anyhow::bail!(
            "unsupported_front_end: The Google Flow page shows no front-end build label, so flow-mcp cannot confirm a verified build. Operations that change data do not run, and this operation used no credits."
        ),
    }
}
