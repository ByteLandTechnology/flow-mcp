// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Chrome DevTools Protocol (CDP) WebSocket client and local HTTP target discovery.

use anyhow::{Context, Result};
use base64::Engine as _;
use futures_util::{SinkExt, StreamExt};
use serde::Deserialize;
use serde_json::{Value, json};
use std::collections::HashMap;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, OnceLock, Weak};
use std::time::Duration;
use tokio::sync::{Mutex, broadcast, oneshot};
use tokio_tungstenite::tungstenite::Message;
use tokio_tungstenite::tungstenite::protocol::WebSocketConfig;

use crate::engine::NetworkResponseEvent;
use crate::errors::CdpError;
use crate::frontend_pin::{FrontendPin, PagePin};

/// Maximum size of one CDP message and of one frame.
///
/// The default frame limit of the WebSocket library is 16 MiB. A larger CDP reply closes
/// the connection then. This limit keeps one reply of a usual size in one frame.
const CDP_MESSAGE_LIMIT: usize = 64 * 1024 * 1024;

/// Error object returned inside a CDP JSON-RPC response frame.
#[derive(Debug, Deserialize)]
struct CdpFrameError {
    /// Human-readable CDP failure description.
    message: Option<String>,
}

/// Incoming JSON frame received from Chrome over the CDP WebSocket.
#[derive(Debug, Deserialize)]
struct CdpInbound {
    /// Request identifier for command replies.
    id: Option<u64>,
    /// Result payload when a CDP command succeeds.
    result: Option<Value>,
    /// Error payload when a CDP command fails.
    error: Option<CdpFrameError>,
    /// Event method name when the frame is an asynchronous CDP event.
    method: Option<String>,
    /// Event parameter payload for asynchronous CDP events.
    params: Option<Value>,
}

/// Map of in-flight CDP command waiters and closed state.
struct PendingState {
    /// True once the WebSocket reader loop stops.
    closed: bool,
    /// Pending reply channels keyed by CDP command `id`.
    waiters: HashMap<u64, oneshot::Sender<Result<Value>>>,
}

/// Drop guard that removes a pending CDP waiter when a call cancels or times out.
struct PendingGuard<'a> {
    /// Shared pending waiter map.
    pending: &'a std::sync::Mutex<PendingState>,
    /// Command identifier owned by this call.
    id: u64,
    /// True while cleanup on drop remains active.
    armed: bool,
}

impl Drop for PendingGuard<'_> {
    fn drop(&mut self) {
        if self.armed
            && let Ok(mut guard) = self.pending.lock()
        {
            guard.waiters.remove(&self.id);
        }
    }
}

/// WebSocket sink type used to send CDP JSON commands.
type WsSink = futures_util::stream::SplitSink<
    tokio_tungstenite::WebSocketStream<tokio_tungstenite::MaybeTlsStream<tokio::net::TcpStream>>,
    Message,
>;

/// Shared WebSocket transport state for one CDP connection.
pub(crate) struct CdpTransport {
    /// Serialized outbound WebSocket sink.
    sink: Mutex<WsSink>,
    /// In-flight command response channels.
    pending: std::sync::Mutex<PendingState>,
    /// Monotonic CDP command ID generator.
    next_id: AtomicU64,
    /// True while the background WebSocket reader task is alive.
    alive: AtomicBool,
}

impl CdpTransport {
    /// Marks the transport closed and fails all pending command waiters.
    fn mark_closed(&self) {
        self.alive.store(false, Ordering::Release);
        if let Ok(mut guard) = self.pending.lock() {
            guard.closed = true;
            for (_, tx) in guard.waiters.drain() {
                let _ = tx.send(Err(CdpError::ConnectionClosed.into()));
            }
        }
    }

    /// Sends one CDP command and waits up to `timeout` for its reply frame.
    pub(crate) async fn call(
        &self,
        method: &str,
        params: Value,
        timeout: Duration,
    ) -> Result<Value> {
        let id = self.next_id.fetch_add(1, Ordering::Relaxed);
        let (tx, rx) = oneshot::channel();
        {
            let mut guard = self
                .pending
                .lock()
                .map_err(|_| anyhow::anyhow!("CDP waiter state lock poisoned"))?;
            if guard.closed {
                anyhow::bail!(CdpError::ConnectionClosed);
            }
            guard.waiters.insert(id, tx);
        }

        let mut pending_guard = PendingGuard {
            pending: &self.pending,
            id,
            armed: true,
        };

        let payload = json!({
            "id": id,
            "method": method,
            "params": params,
        });

        {
            let mut sink = self.sink.lock().await;
            sink.send(Message::Text(payload.to_string().into()))
                .await
                .with_context(|| format!("Failed to send CDP command {}", method))?;
        }

        let reply = tokio::time::timeout(timeout, rx)
            .await
            .map_err(|_| CdpError::Timeout {
                method: method.to_string(),
            })?
            .map_err(|_| CdpError::ClosedDuring {
                method: method.to_string(),
            })?;
        pending_guard.armed = false;
        reply
    }
}

/// WebSocket CDP client for one Chrome target.
pub(crate) struct CdpConnection {
    /// Shared WebSocket transport.
    transport: Arc<CdpTransport>,
    /// Background task reading inbound CDP frames.
    reader_handle: tokio::task::JoinHandle<()>,
}

impl Drop for CdpConnection {
    fn drop(&mut self) {
        self.transport.mark_closed();
        self.reader_handle.abort();
    }
}

impl CdpConnection {
    /// Connects to `ws_url` and enables `Page`, `Runtime`, `DOM`, and `Network` domains.
    ///
    /// When `pin` is set, the connection also pauses Flow page and script requests for the front-end pin.
    pub(crate) async fn connect_page(
        ws_url: &str,
        network_tx: broadcast::Sender<NetworkResponseEvent>,
        pin: Option<Arc<FrontendPin>>,
    ) -> Result<Self> {
        let pauses_requests = pin.is_some();
        let conn = Self::connect_raw(ws_url, Some(network_tx), pin).await?;
        conn.call("Page.enable", json!({})).await?;
        conn.call("Runtime.enable", json!({})).await?;
        conn.call("DOM.enable", json!({})).await?;
        conn.call("Network.enable", json!({})).await?;
        if pauses_requests {
            conn.call("Fetch.enable", FrontendPin::fetch_params())
                .await?;
        }
        Ok(conn)
    }

    /// Connects to `ws_url` without enabling page domains.
    pub(crate) async fn connect_basic(ws_url: &str) -> Result<Self> {
        Self::connect_raw(ws_url, None, None).await
    }

    /// Opens the WebSocket connection and spawns the inbound frame dispatcher task.
    async fn connect_raw(
        ws_url: &str,
        network_tx: Option<broadcast::Sender<NetworkResponseEvent>>,
        pin: Option<Arc<FrontendPin>>,
    ) -> Result<Self> {
        let (ws_stream, _) = tokio::time::timeout(
            Duration::from_secs(10),
            tokio_tungstenite::connect_async_with_config(
                ws_url,
                Some(
                    WebSocketConfig::default()
                        .max_message_size(Some(CDP_MESSAGE_LIMIT))
                        .max_frame_size(Some(CDP_MESSAGE_LIMIT)),
                ),
                false,
            ),
        )
        .await
        .with_context(|| format!("Timed out connecting to Chrome CDP WebSocket at {}", ws_url))?
        .with_context(|| format!("Failed to connect to Chrome CDP WebSocket at {}", ws_url))?;

        let pin = pin.map(PagePin::new);
        let (sink, mut stream) = ws_stream.split();
        let transport = Arc::new(CdpTransport {
            sink: Mutex::new(sink),
            pending: std::sync::Mutex::new(PendingState {
                closed: false,
                waiters: HashMap::new(),
            }),
            next_id: AtomicU64::new(1),
            alive: AtomicBool::new(true),
        });

        let weak_transport: Weak<CdpTransport> = Arc::downgrade(&transport);
        let reader_handle = tokio::spawn(async move {
            let mut req_methods: HashMap<String, String> = HashMap::new();
            let mut pending_bodies: HashMap<String, (String, String, u16)> = HashMap::new();

            while let Some(msg_res) = stream.next().await {
                let Ok(msg) = msg_res else {
                    break;
                };
                let text = match msg {
                    Message::Text(t) => t.to_string(),
                    Message::Binary(b) => match String::from_utf8(b.to_vec()) {
                        Ok(s) => s,
                        Err(_) => continue,
                    },
                    Message::Close(_) => break,
                    _ => continue,
                };
                let Ok(frame) = serde_json::from_str::<CdpInbound>(&text) else {
                    continue;
                };

                if let Some(id) = frame.id {
                    if let Some(t) = weak_transport.upgrade() {
                        let waiter = t
                            .pending
                            .lock()
                            .ok()
                            .and_then(|mut g| g.waiters.remove(&id));
                        if let Some(tx) = waiter {
                            if let Some(err) = frame.error {
                                let message = err.message.unwrap_or_else(|| "unknown".to_string());
                                let _ = tx.send(Err(CdpError::Protocol { message }.into()));
                            } else {
                                let _ = tx.send(Ok(frame.result.unwrap_or(Value::Null)));
                            }
                        }
                    }
                    continue;
                }

                let Some(method) = frame.method.as_deref() else {
                    continue;
                };
                if method == "Page.javascriptDialogOpening" {
                    if let Some(t) = weak_transport.upgrade() {
                        tokio::spawn(async move {
                            let _ = t
                                .call(
                                    "Page.handleJavaScriptDialog",
                                    json!({ "accept": true }),
                                    Duration::from_secs(5),
                                )
                                .await;
                        });
                    }
                    continue;
                }
                if method == "Fetch.requestPaused" {
                    if let (Some(pin), Some(t), Some(params)) =
                        (pin.as_ref(), weak_transport.upgrade(), frame.params)
                    {
                        tokio::spawn(Arc::clone(pin).on_request_paused(t, params));
                    }
                    continue;
                }

                let Some(tx) = network_tx.as_ref() else {
                    continue;
                };
                handle_network_event(
                    method,
                    frame.params.as_ref(),
                    &mut req_methods,
                    &mut pending_bodies,
                    &weak_transport,
                    tx,
                );
            }

            if let Some(t) = weak_transport.upgrade() {
                t.mark_closed();
            }
        });

        Ok(Self {
            transport,
            reader_handle,
        })
    }

    /// Returns `true` when the WebSocket loop is still active.
    pub(crate) fn is_alive(&self) -> bool {
        self.transport.alive.load(Ordering::Acquire)
    }

    /// Sends one CDP command and awaits its result with a 30-second timeout.
    pub(crate) async fn call(&self, method: &str, params: Value) -> Result<Value> {
        self.call_with_timeout(method, params, Duration::from_secs(30))
            .await
    }

    /// Sends one CDP command and awaits its result with a custom timeout.
    pub(crate) async fn call_with_timeout(
        &self,
        method: &str,
        params: Value,
        timeout: Duration,
    ) -> Result<Value> {
        self.transport.call(method, params, timeout).await
    }
}

/// Processes CDP `Network.*` events and publishes request methods, status codes, and error excerpts.
fn handle_network_event(
    method: &str,
    params: Option<&Value>,
    req_methods: &mut HashMap<String, String>,
    pending_bodies: &mut HashMap<String, (String, String, u16)>,
    weak_transport: &Weak<CdpTransport>,
    network_tx: &broadcast::Sender<NetworkResponseEvent>,
) {
    let Some(p) = params else {
        return;
    };
    let Some(req_id) = p.get("requestId").and_then(|v| v.as_str()) else {
        return;
    };

    match method {
        "Network.requestWillBeSent" => {
            let req_method = p
                .pointer("/request/method")
                .and_then(|v| v.as_str())
                .unwrap_or("GET")
                .to_string();
            if req_methods.len() > 1024 {
                req_methods.clear();
            }
            // A generation request in flight rules out a second click, even before its response.
            if req_method == "POST"
                && let Some(url) = p.pointer("/request/url").and_then(Value::as_str)
                && crate::generation::is_generation_rpc_url(url)
            {
                let _ = network_tx.send(NetworkResponseEvent {
                    url: url.to_string(),
                    method: req_method.clone(),
                    status: 0,
                    error_excerpt: None,
                });
            }
            req_methods.insert(req_id.to_string(), req_method);
        }
        "Network.responseReceived" => {
            let Some(url) = p
                .pointer("/response/url")
                .and_then(|v| v.as_str())
                .map(ToString::to_string)
            else {
                return;
            };
            let status = p
                .pointer("/response/status")
                .and_then(|v| v.as_u64())
                .unwrap_or(0)
                .min(u16::MAX as u64) as u16;
            let req_method = req_methods
                .remove(req_id)
                .unwrap_or_else(|| "GET".to_string());

            if status >= 400 && is_error_body_candidate(&url) {
                if pending_bodies.len() > 256 {
                    pending_bodies.clear();
                }
                pending_bodies.insert(req_id.to_string(), (url, req_method, status));
            } else {
                let _ = network_tx.send(NetworkResponseEvent {
                    url,
                    method: req_method,
                    status,
                    error_excerpt: None,
                });
            }
        }
        "Network.loadingFinished" => {
            let Some((url, req_method, status)) = pending_bodies.remove(req_id) else {
                return;
            };
            let req_id_owned = req_id.to_string();
            let tx = network_tx.clone();
            let Some(t) = weak_transport.upgrade() else {
                let _ = tx.send(NetworkResponseEvent {
                    url,
                    method: req_method,
                    status,
                    error_excerpt: None,
                });
                return;
            };
            tokio::spawn(async move {
                let excerpt = fetch_error_excerpt(&t, &req_id_owned).await;
                let _ = tx.send(NetworkResponseEvent {
                    url,
                    method: req_method,
                    status,
                    error_excerpt: excerpt,
                });
            });
        }
        "Network.loadingFailed" => {
            req_methods.remove(req_id);
            if let Some((url, req_method, status)) = pending_bodies.remove(req_id) {
                let _ = network_tx.send(NetworkResponseEvent {
                    url,
                    method: req_method,
                    status,
                    error_excerpt: None,
                });
            }
        }
        _ => {}
    }
}

/// Returns `true` when `url` belongs to a Flow or Google auth host worth fetching on HTTP errors.
fn is_error_body_candidate(url: &str) -> bool {
    url.contains("aisandbox-pa.googleapis.com")
        || url.contains("labs.google")
        || url.contains("recaptcha")
}

/// Fetches and truncates the response body of a failed CDP HTTP request to 500 characters.
async fn fetch_error_excerpt(transport: &CdpTransport, request_id: &str) -> Option<String> {
    let val = transport
        .call(
            "Network.getResponseBody",
            json!({ "requestId": request_id }),
            Duration::from_secs(3),
        )
        .await
        .ok()?;
    let raw_body = val.get("body").and_then(|v| v.as_str())?;
    let text = if val
        .get("base64Encoded")
        .and_then(|v| v.as_bool())
        .unwrap_or(false)
    {
        let bytes = base64::engine::general_purpose::STANDARD
            .decode(raw_body)
            .ok()?;
        String::from_utf8_lossy(&bytes).into_owned()
    } else {
        raw_body.to_string()
    };
    let excerpt = text.chars().take(500).collect::<String>();
    let trimmed = excerpt.trim();
    (!trimmed.is_empty()).then(|| trimmed.to_string())
}

/// Returns the shared HTTP client for local Chrome CDP endpoint discovery.
fn http_client() -> &'static reqwest::Client {
    static HTTP: OnceLock<reqwest::Client> = OnceLock::new();
    HTTP.get_or_init(|| {
        reqwest::Client::builder()
            .no_proxy()
            .connect_timeout(Duration::from_millis(500))
            .timeout(Duration::from_secs(5))
            .build()
            .unwrap_or_else(|_| reqwest::Client::new())
    })
}

/// Queries `/json/version` from a local Chrome CDP HTTP endpoint.
pub(crate) async fn fetch_json_version(endpoint: &str) -> Option<Value> {
    let url = format!("{}/json/version", endpoint.trim_end_matches('/'));
    let resp = http_client().get(&url).send().await.ok()?;
    if !resp.status().is_success() {
        return None;
    }
    resp.json::<Value>().await.ok()
}

/// Picks the preferred Google Flow or fallback `"page"` target from `/json/list`.
fn select_page_target(list: &[Value]) -> Option<&Value> {
    list.iter()
        .find(|t| {
            t.get("type").and_then(|v| v.as_str()) == Some("page")
                && t.get("url").and_then(|v| v.as_str()).is_some_and(|u| {
                    u.contains("flow.google.com")
                        || u.contains("labs.google")
                        || u.contains("accounts.google.com")
                })
        })
        .or_else(|| {
            list.iter()
                .find(|t| t.get("type").and_then(|v| v.as_str()) == Some("page"))
        })
}

/// Finds or creates a page target on `endpoint` and returns its `webSocketDebuggerUrl`.
pub(crate) async fn find_or_create_page_target(endpoint: &str) -> Result<String> {
    let base = endpoint.trim_end_matches('/');
    let list_url = format!("{}/json/list", base);
    if let Ok(resp) = http_client().get(&list_url).send().await
        && resp.status().is_success()
        && let Ok(list) = resp.json::<Vec<Value>>().await
        && let Some(page) = select_page_target(&list)
        && let Some(ws) = page.get("webSocketDebuggerUrl").and_then(|v| v.as_str())
    {
        return Ok(ws.to_string());
    }

    let new_url = format!("{}/json/new?about:blank", base);
    let resp =
        http_client().put(&new_url).send().await.with_context(|| {
            format!("Failed to request a new Chrome page target at {}", new_url)
        })?;
    let page: Value = resp
        .json()
        .await
        .context("Failed to parse Chrome /json/new response")?;
    let ws = page
        .get("webSocketDebuggerUrl")
        .and_then(|v| v.as_str())
        .ok_or_else(|| {
            anyhow::anyhow!("Missing webSocketDebuggerUrl in Chrome /json/new response")
        })?
        .to_string();
    Ok(ws)
}

/// Gets the WebSocket URL for the specified Chrome target.
pub(crate) async fn page_target_socket(endpoint: &str, target_id: &str) -> Result<String> {
    let url = format!("{}/json/list", endpoint.trim_end_matches('/'));
    let list: Vec<Value> = http_client()
        .get(url)
        .send()
        .await?
        .error_for_status()?
        .json()
        .await?;
    list.iter()
        .find(|target| target["id"].as_str() == Some(target_id))
        .and_then(|target| target["webSocketDebuggerUrl"].as_str())
        .map(str::to_owned)
        .context("Chrome did not report the new page target")
}
