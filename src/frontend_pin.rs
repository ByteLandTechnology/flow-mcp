// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Front-end pin: answers Google Flow page and script requests from a saved verified build.
//!
//! Google ships a new Flow front-end build often, and each build renames the names that this program reads. While the live build is a verified build, this module saves the page document and all scripts of that build. When Google serves a build that is not verified, this module answers the page request with the saved document and the saved scripts, so the page continues to run the verified build.

use anyhow::{Context, Result};
use base64::Engine as _;
use serde_json::{Value, json};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use crate::cdp::CdpTransport;
use crate::frontend_snapshot::{
    Header, LivePage, SCRIPT_URL_PREFIX, Snapshot, capture, has_snapshot, inspect_page,
    is_verified_build, latest_verified, pinned_html, snapshot_builds,
};

/// Time limit for one CDP command that answers a paused request.
const ANSWER_TIMEOUT: Duration = Duration::from_secs(30);

/// Response headers that do not apply to a saved or changed body.
const BODY_HEADERS: &[&str] = &["content-encoding", "content-length", "transfer-encoding"];

/// Script that answers a lazy module request when the base script already holds the module.
const EMPTY_SCRIPT: &str = "\"use strict\";\n";

/// State of the front-end pin for one Chrome process.
#[derive(Default)]
struct PinState {
    /// Build label of the newest page document that Google served.
    live_build: Option<String>,
    /// Build label of the snapshot that answered the newest page document, if a snapshot answered it.
    pinned_build: Option<String>,
    /// Build label of the capture that runs now.
    capturing: Option<String>,
    /// Message of the newest capture or pin failure.
    last_error: Option<String>,
}

/// Saves verified Flow front-end builds and pins pages to them.
#[derive(Default)]
pub(crate) struct FrontendPin {
    /// Shared state for all pages of one Chrome process.
    state: Mutex<PinState>,
}

impl FrontendPin {
    /// Creates a pin with no live build and no active snapshot.
    pub(crate) fn new() -> Arc<Self> {
        Arc::new(Self::default())
    }

    /// Returns the `Fetch.enable` parameters that pause Flow page documents and Flow scripts.
    pub(crate) fn fetch_params() -> Value {
        json!({
            "patterns": [
                {
                    "urlPattern": "https://flow.google.com/*",
                    "resourceType": "Document",
                    "requestStage": "Response",
                },
                {
                    "urlPattern": "https://labs.google/fx/*",
                    "resourceType": "Document",
                    "requestStage": "Response",
                },
                {
                    "urlPattern": format!("{SCRIPT_URL_PREFIX}*"),
                    "requestStage": "Request",
                },
            ],
        })
    }

    /// Returns the pin state for `flow_status`.
    pub(crate) fn status(&self) -> Value {
        let (live, pinned, capturing, last_error) = match self.state.lock() {
            Ok(state) => (
                state.live_build.clone(),
                state.pinned_build.clone(),
                state.capturing.clone(),
                state.last_error.clone(),
            ),
            Err(_) => (None, None, None, None),
        };
        json!({
            "enabled": true,
            "live_build": live,
            "pinned_build": pinned,
            "snapshots": snapshot_builds(),
            "capturing": capturing,
            "last_error": last_error,
        })
    }

    /// Changes the shared state with `change`.
    fn update(&self, change: impl FnOnce(&mut PinState)) {
        if let Ok(mut state) = self.state.lock() {
            change(&mut state);
        }
    }

    /// Saves a snapshot of the live verified build in a background task, one build at a time.
    fn start_capture(self: &Arc<Self>, page: LivePage) {
        let Ok(mut state) = self.state.lock() else {
            return;
        };
        if state.capturing.is_some() {
            return;
        }
        state.capturing = Some(page.build.clone());
        drop(state);

        let pin = Arc::clone(self);
        tokio::spawn(async move {
            let result = capture(page).await;
            pin.update(|state| {
                state.capturing = None;
                state.last_error = result.err().map(|error| format!("{error:#}"));
            });
        });
    }
}

/// Front-end pin of one page connection.
///
/// Each page keeps its own snapshot, because two pages can get different live builds while Google ships a build.
pub(crate) struct PagePin {
    /// Pin state that all pages of one Chrome process share.
    shared: Arc<FrontendPin>,
    /// Snapshot that answers the script requests of this page, set by the newest page document.
    pinned: Mutex<Option<Arc<Snapshot>>>,
}

impl PagePin {
    /// Creates the pin of one page connection.
    pub(crate) fn new(shared: Arc<FrontendPin>) -> Arc<Self> {
        Arc::new(Self {
            shared,
            pinned: Mutex::new(None),
        })
    }

    /// Returns the snapshot that answers the script requests of this page now.
    fn pinned(&self) -> Option<Arc<Snapshot>> {
        self.pinned.lock().ok().and_then(|pinned| pinned.clone())
    }

    /// Sets the snapshot of this page, and records its build label in the shared state.
    fn set_pinned(&self, snapshot: Option<Arc<Snapshot>>) {
        let build = snapshot
            .as_ref()
            .map(|snapshot| snapshot.manifest.build.clone());
        if let Ok(mut pinned) = self.pinned.lock() {
            *pinned = snapshot;
        }
        self.shared.update(|state| state.pinned_build = build);
    }

    /// Answers one `Fetch.requestPaused` event, or lets the request continue.
    pub(crate) async fn on_request_paused(self: Arc<Self>, cdp: Arc<CdpTransport>, params: Value) {
        let Some(request_id) = params.get("requestId").and_then(Value::as_str) else {
            return;
        };
        let answered = match self.answer(&cdp, request_id, &params).await {
            Ok(answered) => answered,
            Err(error) => {
                self.shared
                    .update(|state| state.last_error = Some(format!("{error:#}")));
                false
            }
        };
        if !answered {
            let _ = cdp
                .call(
                    "Fetch.continueRequest",
                    json!({ "requestId": request_id }),
                    ANSWER_TIMEOUT,
                )
                .await;
        }
    }

    /// Returns true when this call answered the paused request.
    async fn answer(&self, cdp: &CdpTransport, request_id: &str, params: &Value) -> Result<bool> {
        let url = params
            .pointer("/request/url")
            .and_then(Value::as_str)
            .unwrap_or_default();
        let status = params.get("responseStatusCode").and_then(Value::as_u64);
        let is_document = params.get("resourceType").and_then(Value::as_str) == Some("Document");
        let is_response = status.is_some() || params.get("responseErrorReason").is_some();
        if is_response {
            if is_document && status == Some(200) {
                return self.answer_document(cdp, request_id, url, params).await;
            }
            return Ok(false);
        }
        self.answer_script(cdp, request_id, url).await
    }

    /// Reads the live page document, starts a capture for a verified build, or pins the page.
    async fn answer_document(
        &self,
        cdp: &CdpTransport,
        request_id: &str,
        url: &str,
        params: &Value,
    ) -> Result<bool> {
        let live_html = response_body(cdp, request_id).await?;
        let Some(info) = inspect_page(&live_html) else {
            return Ok(false);
        };
        let headers = response_headers(params);
        self.shared
            .update(|state| state.live_build = Some(info.build.clone()));

        if is_verified_build(&info.build) {
            self.set_pinned(None);
            if info.signed_in && !has_snapshot(&info.build) {
                self.shared.start_capture(LivePage {
                    build: info.build,
                    url: url.to_string(),
                    html: live_html,
                    headers: without_cookies(headers),
                    base_url: info.base_url,
                });
            }
            return Ok(false);
        }

        let snapshot = if info.signed_in {
            latest_verified()
        } else {
            None
        };
        let Some(snapshot) = snapshot else {
            return Ok(false);
        };
        let saved_html = snapshot.page_html()?;
        let html = pinned_html(&saved_html, &live_html, &snapshot.manifest.page_url, url)
            .context("Failed to merge the saved Flow page with the live session")?;
        let mut response_headers = snapshot.manifest.page_headers.clone();
        response_headers.extend(headers.into_iter().filter(is_cookie));

        self.set_pinned(Some(Arc::new(snapshot)));
        // Chrome answers a cached script without a request, so the cache stays off on a pinned page.
        // Chrome replies to this command only after the paused request continues, so the two calls run together.
        let cache_off = cdp.call(
            "Network.setCacheDisabled",
            json!({ "cacheDisabled": true }),
            ANSWER_TIMEOUT,
        );
        let page = fulfill(cdp, request_id, &response_headers, html.as_bytes());
        let (cache_off, page) = tokio::join!(cache_off, page);
        page?;
        cache_off?;
        Ok(true)
    }

    /// Answers the base script and lazy module requests of the pinned build.
    async fn answer_script(&self, cdp: &CdpTransport, request_id: &str, url: &str) -> Result<bool> {
        let Some(snapshot) = self.pinned() else {
            return Ok(false);
        };
        let headers = [
            Header {
                name: "content-type".to_string(),
                value: "text/javascript; charset=UTF-8".to_string(),
            },
            Header {
                name: "cache-control".to_string(),
                value: "no-store".to_string(),
            },
        ];
        if url == snapshot.manifest.base_url {
            let script = snapshot.base_with_modules()?;
            fulfill(cdp, request_id, &headers, &script).await?;
            return Ok(true);
        }
        if snapshot.holds_lazy_request(url) {
            fulfill(cdp, request_id, &headers, EMPTY_SCRIPT.as_bytes()).await?;
            return Ok(true);
        }
        Ok(false)
    }
}

/// Returns true when `header` sets a cookie.
fn is_cookie(header: &Header) -> bool {
    header.name.eq_ignore_ascii_case("set-cookie")
}

/// Removes the headers that set cookies.
fn without_cookies(headers: Vec<Header>) -> Vec<Header> {
    headers
        .into_iter()
        .filter(|header| !is_cookie(header))
        .collect()
}

/// Reads the response headers of a paused request, without the headers that describe the body encoding.
fn response_headers(params: &Value) -> Vec<Header> {
    params
        .get("responseHeaders")
        .and_then(Value::as_array)
        .map(|headers| {
            headers
                .iter()
                .filter_map(|header| {
                    Some(Header {
                        name: header.get("name")?.as_str()?.to_string(),
                        value: header.get("value")?.as_str()?.to_string(),
                    })
                })
                .filter(|header| {
                    !BODY_HEADERS
                        .iter()
                        .any(|name| header.name.eq_ignore_ascii_case(name))
                })
                .collect()
        })
        .unwrap_or_default()
}

/// Reads the response body of a request that is paused at the response stage.
async fn response_body(cdp: &CdpTransport, request_id: &str) -> Result<String> {
    let result = cdp
        .call(
            "Fetch.getResponseBody",
            json!({ "requestId": request_id }),
            ANSWER_TIMEOUT,
        )
        .await?;
    let body = result
        .get("body")
        .and_then(Value::as_str)
        .context("Chrome did not return the Flow page body")?;
    if result.get("base64Encoded").and_then(Value::as_bool) == Some(true) {
        let bytes = base64::engine::general_purpose::STANDARD
            .decode(body)
            .context("Chrome returned an invalid Flow page body")?;
        return Ok(String::from_utf8_lossy(&bytes).into_owned());
    }
    Ok(body.to_string())
}

/// Answers a paused request with status 200, `headers`, and `body`.
async fn fulfill(
    cdp: &CdpTransport,
    request_id: &str,
    headers: &[Header],
    body: &[u8],
) -> Result<()> {
    cdp.call(
        "Fetch.fulfillRequest",
        json!({
            "requestId": request_id,
            "responseCode": 200,
            "responseHeaders": headers,
            "body": base64::engine::general_purpose::STANDARD.encode(body),
        }),
        ANSWER_TIMEOUT,
    )
    .await?;
    Ok(())
}
