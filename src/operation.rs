// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Waits for a submitted Google Flow operation through the browser runtime.
//!
//! The browser runtime watches the page (requests, answers, notices, and tiles) and gives
//! the state of the operation. This module only asks for the state and keeps the rules
//! that a runtime package must not change: the time limit, an unknown result when the
//! page gives no answer, and a confirmed failure only when the runtime says so.

use anyhow::Result;
use serde_json::{Value, json};
use tokio::time::{Duration, Instant};

use crate::engine::{ChromeEngine, ensure_runtime_ok};
use crate::errors::{NotSignedIn, OutcomeUnknown};
use crate::queue::ProgressCallback;

/// Shortest poll interval that a runtime can ask for.
const MIN_POLL: Duration = Duration::from_millis(250);

/// Longest poll interval that a runtime can ask for.
const MAX_POLL: Duration = Duration::from_secs(5);

/// Poll interval when the runtime gives none.
const DEFAULT_POLL: Duration = Duration::from_millis(1500);

/// Failed status calls in a row after which the result is unknown.
const MAX_CALL_ERRORS: u32 = 3;

/// Most characters of a runtime text in a message.
const TEXT_LIMIT: usize = 1500;

/// An operation that the browser runtime watches.
pub(crate) struct Operation {
    /// Handle that the runtime gave.
    handle: String,
    /// Poll interval that the runtime asked for.
    poll: Duration,
}

/// Settings of one wait.
pub(crate) struct WaitSettings<'a> {
    /// Longest time to wait.
    pub(crate) timeout: Duration,
    /// Words after "Timed out waiting for Flow" in a timeout message.
    pub(crate) label: &'a str,
    /// Submit diagnostics for a timeout message.
    pub(crate) submit_summary: &'a str,
    /// Values for `operationStatus` that the caller knows only after the submit.
    pub(crate) update: Option<Value>,
}

/// Result of an operation that the runtime reported as done.
pub(crate) struct OperationDone {
    /// Output tile IDs.
    pub(crate) asset_ids: Vec<String>,
    /// Kind-specific output, for example character media.
    pub(crate) result: Value,
}

/// Starts the runtime watch for an operation. Call it just before the submit.
///
/// `request` is the `operationBegin` request: `kind` and the values of that kind.
pub(crate) async fn begin_operation(engine: &ChromeEngine, request: Value) -> Result<Operation> {
    let res = engine
        .call_flow_js("operationBegin", json!([request]))
        .await?;
    ensure_runtime_ok(&res, "Failed to start the operation watch")?;
    let handle = res
        .get("handle")
        .and_then(Value::as_str)
        .filter(|h| !h.is_empty())
        .ok_or_else(|| anyhow::anyhow!("The operation watch returned no handle"))?
        .to_string();
    Ok(Operation {
        handle,
        poll: poll_interval(&res).unwrap_or(DEFAULT_POLL),
    })
}

/// Stops the runtime watch. Errors do not matter, because the result is already known.
pub(crate) async fn end_operation(engine: &ChromeEngine, op: &Operation) {
    let _ = engine
        .call_flow_js("operationEnd", json!([op.handle]))
        .await;
}

/// Reads the poll interval of a runtime result, limited to the allowed range.
fn poll_interval(value: &Value) -> Option<Duration> {
    value
        .get("poll_ms")
        .and_then(Value::as_u64)
        .map(|ms| Duration::from_millis(ms).clamp(MIN_POLL, MAX_POLL))
}

/// Reads a text field of a runtime result, shortened for a message.
fn text_field<'a>(value: &'a Value, key: &str) -> Option<&'a str> {
    value
        .get(key)
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(|s| match s.char_indices().nth(TEXT_LIMIT) {
            Some((end, _)) => &s[..end],
            None => s,
        })
}

/// Returns the error code of a runtime result with only `a-z`, `0-9`, and `_`.
fn error_code(value: &Value) -> String {
    let code: String = text_field(value, "code")
        .unwrap_or("operation_failed")
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_')
        .take(64)
        .collect();
    if code.is_empty() {
        "operation_failed".to_string()
    } else {
        code.to_ascii_lowercase()
    }
}

/// Makes the error of a `failed` result.
///
/// Only `confirmed: true` makes a confirmed failure. Each other value makes an unknown
/// result, because Flow can still do the work.
fn failure(value: &Value) -> anyhow::Error {
    let code = error_code(value);
    let message = text_field(value, "message").unwrap_or("Flow did not finish the operation");
    let text = format!("{code}: {message}");
    if value.get("confirmed").and_then(Value::as_bool) == Some(true) {
        anyhow::anyhow!(text)
    } else {
        OutcomeUnknown(text).into()
    }
}

/// Reads the output of a `done` result.
fn done(value: &Value) -> OperationDone {
    let asset_ids = value
        .get("asset_ids")
        .and_then(Value::as_array)
        .map(|ids| {
            ids.iter()
                .filter_map(Value::as_str)
                .map(str::to_string)
                .collect()
        })
        .unwrap_or_default();
    OperationDone {
        asset_ids,
        result: value.get("result").cloned().unwrap_or(Value::Null),
    }
}

/// Waits until the runtime reports the operation as done or failed, or the time ends.
///
/// A state that this program does not know counts as pending. At the time limit the
/// result is unknown, and the message holds the last runtime diagnostics.
pub(crate) async fn wait_operation(
    engine: &ChromeEngine,
    op: &Operation,
    settings: WaitSettings<'_>,
    on_progress: &ProgressCallback,
) -> Result<OperationDone> {
    let result = poll_operation(engine, op, &settings, on_progress).await;
    end_operation(engine, op).await;
    result
}

/// Polls `operationStatus` for [`wait_operation`].
async fn poll_operation(
    engine: &ChromeEngine,
    op: &Operation,
    settings: &WaitSettings<'_>,
    on_progress: &ProgressCallback,
) -> Result<OperationDone> {
    let deadline = Instant::now() + settings.timeout;
    let mut poll = op.poll;
    let mut call_errors = 0u32;
    let mut summary = String::from("no state from the page");
    let mut last_progress = String::new();
    let update = settings.update.clone().unwrap_or(Value::Null);
    while Instant::now() < deadline {
        tokio::time::sleep(poll.min(deadline.saturating_duration_since(Instant::now()))).await;
        let status = match engine
            .call_flow_async("operationStatus", json!([op.handle, update]))
            .await
        {
            Ok(status) => {
                call_errors = 0;
                status
            }
            Err(err) => {
                if err.downcast_ref::<NotSignedIn>().is_some() {
                    return Err(err);
                }
                call_errors += 1;
                if call_errors >= MAX_CALL_ERRORS {
                    return Err(OutcomeUnknown(format!(
                        "outcome_unknown: The page did not answer while Flow ran the job ({err:#}). \
                         List the project assets before you submit the job again. ({})",
                        settings.submit_summary
                    ))
                    .into());
                }
                continue;
            }
        };
        if let Some(text) = text_field(&status, "summary") {
            summary = text.to_string();
        }
        if let Some(next) = poll_interval(&status) {
            poll = next;
        }
        match status.get("state").and_then(Value::as_str) {
            Some("done") => return Ok(done(&status)),
            Some("failed") => return Err(failure(&status)),
            _ => {
                let progress = text_field(&status, "progress").unwrap_or("waiting for Flow");
                if progress != last_progress {
                    on_progress(format!("{progress} ({})", settings.submit_summary));
                    last_progress = progress.to_string();
                }
            }
        }
    }
    Err(OutcomeUnknown(format!(
        "outcome_unknown: Timed out waiting for Flow {} ({summary}; {})",
        settings.label, settings.submit_summary
    ))
    .into())
}
