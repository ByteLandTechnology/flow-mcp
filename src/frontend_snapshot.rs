// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Local snapshots of verified Google Flow front-end builds under `<home>/frontend-snapshots`.

use anyhow::{Context, Result};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value, json};
use std::collections::BTreeSet;
use std::ops::Range;
use std::path::PathBuf;
use std::sync::OnceLock;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use crate::config::frontend_snapshots_dir;
use crate::platform::write_private_file_atomic;

/// Prefix of every Google Flow front-end build label.
const BUILD_PREFIX: &str = "boq_labs-ai-sandbox-frontend_";

/// URL prefix of every Google Flow front-end script.
pub(crate) const SCRIPT_URL_PREFIX: &str =
    "https://www.gstatic.com/_/mss/boq-labs-ai-sandbox/_/js/";

/// Build labels in `VERIFIED_BUILDS`, one on each line. `build.rs` writes this list.
const VERIFIED_BUILD_LABELS: &str = include_str!(concat!(env!("OUT_DIR"), "/verified_builds.txt"));

/// Number of snapshots that stay on disk after a capture.
const KEPT_SNAPSHOTS: usize = 3;

/// Largest number of lazy modules that one capture accepts.
const MAX_MODULES: usize = 400;

/// File name of the saved page document in a snapshot directory.
const PAGE_FILE: &str = "page.html";

/// File name of the saved base script in a snapshot directory.
const BASE_FILE: &str = "base.js";

/// File name of the saved script with all lazy modules in a snapshot directory.
const MODULES_FILE: &str = "modules.js";

/// File name of the snapshot manifest. A capture writes this file last.
const MANIFEST_FILE: &str = "manifest.json";

/// Returns true when `label` is a build label in `VERIFIED_BUILDS`.
pub(crate) fn is_verified_build(label: &str) -> bool {
    VERIFIED_BUILD_LABELS.lines().any(|line| line == label)
}

/// One HTTP response header.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct Header {
    /// Header name.
    pub(crate) name: String,
    /// Header value.
    pub(crate) value: String,
}

/// Description of one snapshot on disk.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub(crate) struct Manifest {
    /// Build label of the saved front end.
    pub(crate) build: String,
    /// URL of the saved page document.
    pub(crate) page_url: String,
    /// Response headers of the saved page document, without cookies.
    pub(crate) page_headers: Vec<Header>,
    /// URL of the base script.
    pub(crate) base_url: String,
    /// URL prefix of every script of this build.
    pub(crate) script_prefix: String,
    /// Names of the lazy modules in the saved module script.
    pub(crate) modules: Vec<String>,
    /// Capture time in seconds since the Unix epoch.
    pub(crate) captured_at: u64,
}

/// One complete snapshot on disk.
#[derive(Debug)]
pub(crate) struct Snapshot {
    /// Description of the snapshot.
    pub(crate) manifest: Manifest,
    /// Directory that holds the snapshot files.
    dir: PathBuf,
}

impl Snapshot {
    /// Reads the saved page document.
    pub(crate) fn page_html(&self) -> Result<String> {
        std::fs::read_to_string(self.dir.join(PAGE_FILE))
            .context("Failed to read the saved Flow page")
    }

    /// Reads the base script followed by all lazy modules.
    pub(crate) fn base_with_modules(&self) -> Result<Vec<u8>> {
        let mut script = std::fs::read(self.dir.join(BASE_FILE))
            .context("Failed to read the saved Flow base script")?;
        let modules = std::fs::read(self.dir.join(MODULES_FILE))
            .context("Failed to read the saved Flow modules")?;
        script.push(b'\n');
        script.extend_from_slice(&modules);
        Ok(script)
    }

    /// Returns true when `url` requests only lazy modules that this snapshot holds.
    pub(crate) fn holds_lazy_request(&self, url: &str) -> bool {
        if url == self.manifest.base_url || !url.starts_with(&self.manifest.script_prefix) {
            return false;
        }
        let path = url.split('?').next().unwrap_or(url);
        let Some((_, names)) = path.rsplit_once("/m=") else {
            return false;
        };
        !names.is_empty()
            && names
                .split(',')
                .all(|name| self.manifest.modules.iter().any(|known| known == name))
    }
}

/// Facts that a Flow page document states about itself.
#[derive(Debug)]
pub(crate) struct PageInfo {
    /// Build label in `WIZ_global_data.cfb2h`.
    pub(crate) build: String,
    /// True when the document belongs to a signed-in session.
    pub(crate) signed_in: bool,
    /// URL of the base script.
    pub(crate) base_url: String,
}

/// Returns the byte range of the object literal that follows `marker` in `text`.
fn object_span(text: &str, marker: &str) -> Option<Range<usize>> {
    let start = text.find(marker)? + marker.len();
    let start = start + text[start..].find('{')?;
    let bytes = text.as_bytes();
    let mut depth = 0usize;
    let mut quote: Option<u8> = None;
    let mut index = start;
    while index < bytes.len() {
        let byte = bytes[index];
        match quote {
            Some(_) if byte == b'\\' => index += 1,
            Some(open) if byte == open => quote = None,
            Some(_) => {}
            None if byte == b'"' || byte == b'\'' => quote = Some(byte),
            None if byte == b'{' => depth += 1,
            None if byte == b'}' => {
                depth = depth.saturating_sub(1);
                if depth == 0 {
                    return Some(start..index + 1);
                }
            }
            None => {}
        }
        index += 1;
    }
    None
}

/// Returns the range and the value of `WIZ_global_data` in a Flow page document.
fn wiz_data(html: &str) -> Option<(Range<usize>, Map<String, Value>)> {
    let span = object_span(html, "window.WIZ_global_data =")?;
    let value = serde_json::from_str::<Map<String, Value>>(&html[span.clone()]).ok()?;
    Some((span, value))
}

/// Returns the URL of the script with the identifier `base-js` in a Flow page document.
fn base_script_url(html: &str) -> Option<String> {
    let id = html.find("id=\"base-js\"")?;
    let tag_start = html[..id].rfind("<script")?;
    let tag_end = id + html[id..].find('>')?;
    let tag = &html[tag_start..tag_end];
    let src = tag.find("src=\"")? + "src=\"".len();
    let end = src + tag[src..].find('"')?;
    Some(tag[src..end].replace("&amp;", "&"))
}

/// Reads the build label, the sign-in state, and the base script URL from a Flow page document.
pub(crate) fn inspect_page(html: &str) -> Option<PageInfo> {
    let (_, wiz) = wiz_data(html)?;
    let build = wiz.get("cfb2h")?.as_str()?.trim();
    if !valid_build_label(build) {
        return None;
    }
    let signed_in = wiz
        .get("SNlM0e")
        .and_then(Value::as_str)
        .is_some_and(|token| !token.is_empty());
    Some(PageInfo {
        build: build.to_string(),
        signed_in,
        base_url: base_script_url(html)?,
    })
}

/// Returns true when `label` is a Flow build label that is safe as a directory name.
fn valid_build_label(label: &str) -> bool {
    label.starts_with(BUILD_PREFIX)
        && label.len() <= 96
        && label
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'.' | b'_' | b'-'))
}

/// Encodes all bytes of `text` except unreserved URL characters.
fn percent_encode(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    for byte in text.bytes() {
        if byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_' | b'.' | b'~') {
            out.push(char::from(byte));
        } else {
            out.push_str(&format!("%{byte:02X}"));
        }
    }
    out
}

/// Returns `html` with only the build label in `WIZ_global_data`.
///
/// The other values belong to one session, and a pinned page takes them from the live document. The account bar of the page keeps the account name and the email address.
fn without_session_data(html: &str, build: &str) -> Option<String> {
    let (span, _) = wiz_data(html)?;
    let text = serde_json::to_string(&json!({ "cfb2h": build })).ok()?;
    Some(format!(
        "{}{}{}",
        &html[..span.start],
        text,
        &html[span.end..]
    ))
}

/// Replaces each occurrence of a first text of `pairs` in `text` with its second text.
///
/// The function reads `text` one time, so it does not change a text that it wrote. When two first texts start at the same position, the longer one applies.
fn replace_each(text: &str, pairs: &[(String, String)]) -> String {
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    loop {
        let next = pairs
            .iter()
            .filter_map(|(from, to)| rest.find(from.as_str()).map(|at| (at, from, to)))
            .min_by(|a, b| a.0.cmp(&b.0).then(b.1.len().cmp(&a.1.len())));
        let Some((at, from, to)) = next else {
            out.push_str(rest);
            return out;
        };
        out.push_str(&rest[..at]);
        out.push_str(to);
        rest = &rest[at + from.len()..];
    }
}

/// Returns the text pairs that change the address of the saved page into the address of the live page.
fn address_pairs(saved_url: &str, live_url: &str) -> Option<Vec<(String, String)>> {
    let mut pairs = vec![
        (percent_encode(saved_url), percent_encode(live_url)),
        (
            saved_url.replace('&', "&amp;"),
            live_url.replace('&', "&amp;"),
        ),
        (saved_url.to_string(), live_url.to_string()),
    ];
    let saved_path = url::Url::parse(saved_url).ok()?.path().to_string();
    let live_path = url::Url::parse(live_url).ok()?.path().to_string();
    if saved_path.len() > 1 {
        pairs.push((percent_encode(&saved_path), percent_encode(&live_path)));
        pairs.push((saved_path, live_path));
    }
    pairs.retain(|(from, to)| !from.is_empty() && from != to);
    Some(pairs)
}

/// Builds the page that pins a session to the saved build.
///
/// The result is the saved document with the session values of the live document. It keeps the saved build label, and it replaces the address of the saved page with the address of the live page. The address change does not apply to the live session values.
pub(crate) fn pinned_html(
    saved_html: &str,
    live_html: &str,
    saved_url: &str,
    live_url: &str,
) -> Option<String> {
    let (span, saved) = wiz_data(saved_html)?;
    let (_, mut merged) = wiz_data(live_html)?;
    merged.insert("cfb2h".to_string(), saved.get("cfb2h")?.clone());
    let text = serde_json::to_string(&merged).ok()?.replace('<', "\\u003c");
    let pairs = address_pairs(saved_url, live_url)?;
    Some(format!(
        "{}{}{}",
        replace_each(&saved_html[..span.start], &pairs),
        text,
        replace_each(&saved_html[span.end..], &pairs)
    ))
}

/// Parts of the script URLs of one build.
struct ScriptUrls {
    /// URL through the `k=` segment, without a slash at the end.
    head: String,
    /// The `am=` segment.
    am: String,
    /// The `ee=` segment.
    ee: String,
    /// Style key in `_F_cssRowKey`.
    css_key: String,
    /// Signature in `_F_combinedSignature`.
    signature: String,
}

impl ScriptUrls {
    /// Reads the URL parts from the base script URL and the page document.
    fn parse(base_url: &str, html: &str) -> Option<Self> {
        let rest = base_url.strip_prefix(SCRIPT_URL_PREFIX)?;
        let segment = |prefix: &str| rest.split('/').find(|part| part.starts_with(prefix));
        Some(Self {
            head: format!("{SCRIPT_URL_PREFIX}{}", segment("k=")?),
            am: segment("am=")?.to_string(),
            ee: segment("ee=")?.to_string(),
            css_key: script_assignment(html, "_F_cssRowKey")?,
            signature: script_assignment(html, "_F_combinedSignature")?,
        })
    }

    /// Returns the URL that serves `names`, with their dependencies when `deps` is true.
    fn lazy(&self, names: &[String], deps: bool) -> String {
        format!(
            "{}/ck={}/{}/d={}/exm=_b/excm=_b/ed=1/br=1/wt=2/ujg=1/rs={}/{}/dti=1/m={}",
            self.head,
            self.css_key,
            self.am,
            u8::from(deps),
            self.signature,
            self.ee,
            names.join(",")
        )
    }
}

/// Returns the quoted string that an inline script assigns to `name`.
fn script_assignment(html: &str, name: &str) -> Option<String> {
    let after = &html[html.find(name)? + name.len()..];
    let open = after.find('\'')?;
    if !after[..open].chars().all(|c| c == '=' || c.is_whitespace()) {
        return None;
    }
    let value = &after[open + 1..];
    let value = &value[..value.find('\'')?];
    let safe = !value.is_empty()
        && value
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || matches!(b, b'.' | b'_' | b'-'));
    safe.then(|| value.to_string())
}

/// One call of a module loader in a script.
struct LoaderCall<'a> {
    /// Name of the loader function.
    function: &'a str,
    /// Name of the module that the call loads.
    module: &'a str,
    /// True when `.then(` follows the call.
    chained: bool,
}

/// Returns the start of `text` up to the first byte that `accept` refuses.
fn take_while(text: &str, accept: impl Fn(u8) -> bool) -> &str {
    let end = text.bytes().position(|b| !accept(b)).unwrap_or(text.len());
    &text[..end]
}

/// Finds each `_.NAME("MODULE")` and `(0,_.NAME)("MODULE")` call in `script`.
fn loader_calls(script: &str) -> Vec<LoaderCall<'_>> {
    let mut calls = Vec::new();
    let mut rest = script;
    while let Some(at) = rest.find("_.") {
        rest = &rest[at + 2..];
        let function = take_while(rest, |b| {
            b.is_ascii_alphanumeric() || b == b'$' || b == b'_'
        });
        if function.is_empty() || function.len() > 6 {
            continue;
        }
        let after = &rest[function.len()..];
        let after = after.strip_prefix(')').unwrap_or(after);
        let Some(after) = after.strip_prefix("(\"") else {
            continue;
        };
        let module = take_while(after, |b| b.is_ascii_alphanumeric() || b == b'_');
        if !(4..=10).contains(&module.len()) {
            continue;
        }
        let Some(tail) = after[module.len()..].strip_prefix("\")") else {
            continue;
        };
        calls.push(LoaderCall {
            function,
            module,
            chained: tail.starts_with(".then("),
        });
    }
    calls
}

/// Returns the loader function name that the most chained calls in `script` use.
fn loader_name(script: &str) -> Option<String> {
    let mut votes: Vec<(&str, usize)> = Vec::new();
    for call in loader_calls(script).iter().filter(|call| call.chained) {
        match votes.iter_mut().find(|(name, _)| *name == call.function) {
            Some((_, count)) => *count += 1,
            None => votes.push((call.function, 1)),
        }
    }
    votes
        .into_iter()
        .max_by_key(|(_, count)| *count)
        .map(|(name, _)| name.to_string())
}

/// Returns the module names that `script` loads with the function `loader`.
fn loaded_modules(script: &str, loader: &str) -> Vec<String> {
    loader_calls(script)
        .iter()
        .filter(|call| call.function == loader)
        .map(|call| call.module.to_string())
        .collect()
}

/// Returns the shared HTTP client for script downloads.
fn http_client() -> &'static reqwest::Client {
    static HTTP: OnceLock<reqwest::Client> = OnceLock::new();
    HTTP.get_or_init(|| {
        reqwest::Client::builder()
            .connect_timeout(Duration::from_secs(15))
            .timeout(Duration::from_secs(120))
            .build()
            .unwrap_or_else(|_| reqwest::Client::new())
    })
}

/// Downloads `url` as text.
async fn download(url: &str) -> Result<String> {
    let response = http_client()
        .get(url)
        .send()
        .await
        .context("Failed to request a Flow script")?
        .error_for_status()
        .context("Google did not serve a Flow script")?;
    response
        .text()
        .await
        .context("Failed to read a Flow script")
}

/// A Flow page document that Chrome received from Google.
#[derive(Debug)]
pub(crate) struct LivePage {
    /// Build label of the document.
    pub(crate) build: String,
    /// URL of the document.
    pub(crate) url: String,
    /// Text of the document.
    pub(crate) html: String,
    /// Response headers of the document, without cookies.
    pub(crate) headers: Vec<Header>,
    /// URL of the base script.
    pub(crate) base_url: String,
}

/// Downloads all scripts of the build of `page` and saves a complete snapshot.
pub(crate) async fn capture(page: LivePage) -> Result<()> {
    anyhow::ensure!(valid_build_label(&page.build), "Invalid Flow build label");
    let urls = ScriptUrls::parse(&page.base_url, &page.html)
        .context("The Flow page does not state its script addresses")?;
    let base = download(&page.base_url).await?;
    let loader =
        loader_name(&base).context("The Flow base script does not show its module loader")?;

    let mut modules = BTreeSet::new();
    let mut queue = loaded_modules(&base, &loader);
    while let Some(name) = queue.pop() {
        if !modules.insert(name.clone()) {
            continue;
        }
        anyhow::ensure!(modules.len() <= MAX_MODULES, "Too many Flow modules");
        let script = download(&urls.lazy(std::slice::from_ref(&name), false)).await?;
        queue.extend(
            loaded_modules(&script, &loader)
                .into_iter()
                .filter(|found| !modules.contains(found)),
        );
    }
    anyhow::ensure!(!modules.is_empty(), "The Flow base script loads no modules");

    let modules: Vec<String> = modules.into_iter().collect();
    let bundle = download(&urls.lazy(&modules, true)).await?;
    for name in &modules {
        anyhow::ensure!(
            bundle.contains(&format!("(\"{name}\")")),
            "The Flow module script does not hold module {name}"
        );
    }

    let saved_html = without_session_data(&page.html, &page.build)
        .context("The Flow page does not state its session data")?;
    let manifest = Manifest {
        build: page.build,
        page_url: page.url,
        page_headers: page.headers,
        base_url: page.base_url,
        script_prefix: format!("{}/", urls.head),
        modules,
        captured_at: SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|elapsed| elapsed.as_secs())
            .unwrap_or(0),
    };
    tokio::task::spawn_blocking(move || save_snapshot(&manifest, &saved_html, &base, &bundle))
        .await
        .context("The snapshot write task did not complete")?
}

/// Writes the files of one snapshot, the manifest last, and removes the snapshots over the limit.
fn save_snapshot(manifest: &Manifest, page: &str, base: &str, modules: &str) -> Result<()> {
    let dir = frontend_snapshots_dir().join(&manifest.build);
    write_private_file_atomic(&dir.join(PAGE_FILE), page.as_bytes())?;
    write_private_file_atomic(&dir.join(BASE_FILE), base.as_bytes())?;
    write_private_file_atomic(&dir.join(MODULES_FILE), modules.as_bytes())?;
    write_private_file_atomic(
        &dir.join(MANIFEST_FILE),
        serde_json::to_string_pretty(manifest)?.as_bytes(),
    )?;
    prune();
    Ok(())
}

/// Reads every complete snapshot on disk, newest first.
fn snapshots() -> Vec<Snapshot> {
    let Ok(entries) = std::fs::read_dir(frontend_snapshots_dir()) else {
        return Vec::new();
    };
    let mut found: Vec<Snapshot> = entries
        .flatten()
        .filter_map(|entry| {
            let dir = entry.path();
            let text = std::fs::read_to_string(dir.join(MANIFEST_FILE)).ok()?;
            let manifest = serde_json::from_str::<Manifest>(&text).ok()?;
            let name = dir.file_name()?.to_str()?;
            (valid_build_label(&manifest.build) && manifest.build == name)
                .then_some(Snapshot { manifest, dir })
        })
        .collect();
    found.sort_by_key(|snapshot| std::cmp::Reverse(snapshot.manifest.captured_at));
    found
}

/// Returns the build labels of all complete snapshots, newest first.
pub(crate) fn snapshot_builds() -> Vec<String> {
    snapshots()
        .into_iter()
        .map(|snapshot| snapshot.manifest.build)
        .collect()
}

/// Returns true when a complete snapshot of `build` is on disk.
pub(crate) fn has_snapshot(build: &str) -> bool {
    valid_build_label(build)
        && frontend_snapshots_dir()
            .join(build)
            .join(MANIFEST_FILE)
            .is_file()
}

/// Returns the newest snapshot of a build that this program supports.
pub(crate) fn latest_verified() -> Option<Snapshot> {
    snapshots()
        .into_iter()
        .find(|snapshot| is_verified_build(&snapshot.manifest.build))
}

/// Deletes all snapshots except the newest ones.
fn prune() {
    for old in snapshots().into_iter().skip(KEPT_SNAPSHOTS) {
        let _ = std::fs::remove_dir_all(&old.dir);
    }
}
