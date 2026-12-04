// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Parse and build Google Flow workspace routes.

use serde_json::Value;
use url::Url;

use crate::config::FLOW_URL;

/// Extracts the URL path without query or fragment parameters.
fn url_route_path(url: &str) -> String {
    if url.contains("://")
        && let Ok(parsed) = Url::parse(url)
    {
        return parsed.path().to_string();
    }
    url.split(['?', '#']).next().unwrap_or_default().to_string()
}

/// Extracts the `/project/<id>` segment from a Flow project URL.
pub(crate) fn project_id_from_url(url: &str) -> Option<String> {
    let path = url_route_path(url);
    let (_, project) = path.split_once("/project/")?;
    let id = project.split('/').next()?.trim();
    (!id.is_empty()).then(|| id.to_string())
}

/// Returns `true` when `url` points to a non-grid child route under `/project/<id>`.
///
/// Keeps `/project/<id>/collection/<cid>` as a grid view while treating deeper paths
/// such as `/project/<id>/collection/<cid>/character` as subroutes.
pub(crate) fn is_project_subroute_url(url: &str) -> bool {
    let path = url_route_path(url);
    let Some((_, project)) = path.split_once("/project/") else {
        return false;
    };
    let mut segs = project.trim_end_matches('/').split('/');
    if segs.next().is_none_or(|id| id.trim().is_empty()) {
        return false;
    }
    match (segs.next(), segs.next(), segs.next()) {
        (None, _, _) => false,
        (Some("collection"), Some(cid), None) if !cid.trim().is_empty() => false,
        (Some(seg), _, _) => !seg.trim().is_empty(),
    }
}

/// Extracts the `<cid>` segment when `url` starts with `/project/<id>/collection/<cid>`.
pub(crate) fn collection_id_from_url(url: &str) -> Option<String> {
    let path = url_route_path(url);
    let (_, project) = path.split_once("/project/")?;
    let mut segs = project.trim_end_matches('/').split('/');
    if segs.next().is_none_or(|id| id.trim().is_empty()) || segs.next() != Some("collection") {
        return None;
    }
    segs.next()
        .map(str::trim)
        .filter(|cid| !cid.is_empty())
        .map(str::to_string)
}

/// Returns `true` when `url` points to a `/character` or `/character/<id>` route under `/project/<id>`.
pub(crate) fn is_character_route_url(url: &str) -> bool {
    let path = url_route_path(url);
    let Some((_, project)) = path.split_once("/project/") else {
        return false;
    };
    let mut segs = project.trim_end_matches('/').split('/');
    if segs.next().is_none_or(|id| id.trim().is_empty()) {
        return false;
    }
    match (segs.next(), segs.next(), segs.next()) {
        (Some("character"), _, _) => true,
        (Some("collection"), Some(cid), Some("character")) => !cid.trim().is_empty(),
        _ => false,
    }
}

/// Strips one case-insensitive ASCII `prefix` from the start of `text`.
fn strip_ascii_prefix_ci<'a>(text: &'a str, prefix: &str) -> Option<&'a str> {
    let head = text.get(..prefix.len())?;
    head.eq_ignore_ascii_case(prefix)
        .then(|| text.get(prefix.len()..))
        .flatten()
}

/// Strips one case-insensitive ASCII `suffix` from the end of `text`.
fn strip_ascii_suffix_ci<'a>(text: &'a str, suffix: &str) -> Option<&'a str> {
    let start = text.len().checked_sub(suffix.len())?;
    let tail = text.get(start..)?;
    tail.eq_ignore_ascii_case(suffix)
        .then(|| text.get(..start))
        .flatten()
}

/// Removes one leading `"Google Flow - "` or trailing `"- Google Flow"` affix from `text`.
fn strip_google_flow_affix_once(text: &str) -> Option<&str> {
    if let Some(rest) = strip_ascii_prefix_ci(text, "google flow")
        && rest.starts_with(|ch: char| ch.is_whitespace() || matches!(ch, '-' | '–' | '—' | '|'))
        && let Some(stripped) = rest.trim_start().strip_prefix(['-', '–', '—', '|'])
    {
        return Some(stripped.trim());
    }
    if let Some(before) = strip_ascii_suffix_ci(text, "google flow")
        && before.ends_with(|ch: char| ch.is_whitespace() || matches!(ch, '-' | '–' | '—' | '|'))
        && let Some(stripped) = before.trim_end().strip_suffix(['-', '–', '—', '|'])
    {
        return Some(stripped.trim());
    }
    None
}

/// Returns a trimmed project title from the store or cleans one `"Google Flow"` wrapper from `document.title`.
pub(crate) fn clean_project_title(raw: Option<&str>, verified: bool) -> Option<String> {
    let text = raw?.trim();
    if text.is_empty() {
        return None;
    }
    if verified {
        return Some(text.to_string());
    }
    if text.eq_ignore_ascii_case("google flow")
        || text.eq_ignore_ascii_case("untitled")
        || strip_ascii_prefix_ci(text, "google flow - ai creative studio").is_some()
        || strip_ascii_prefix_ci(text, "ai creative studio").is_some()
    {
        return None;
    }
    let cleaned = strip_google_flow_affix_once(text).unwrap_or(text);
    if cleaned.is_empty()
        || cleaned.eq_ignore_ascii_case("google flow")
        || cleaned.eq_ignore_ascii_case("untitled")
        || strip_ascii_prefix_ci(cleaned, "ai creative studio").is_some()
    {
        return None;
    }
    Some(cleaned.to_string())
}

/// Reads and cleans `projectTitle` from a `readStoreSnapshot` payload using `projectTitleVerified`.
pub(crate) fn snapshot_project_title(snap: &Value) -> Option<String> {
    let verified = snap
        .get("projectTitleVerified")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    clean_project_title(snap.get("projectTitle").and_then(Value::as_str), verified)
}

/// Returns `true` when `host` is a Google Flow host (`flow.google.com` or `labs.google`).
pub(crate) fn is_flow_origin_host(host: Option<&str>) -> bool {
    let Some(h) = host else {
        return false;
    };
    h.eq_ignore_ascii_case("flow.google.com")
        || h.eq_ignore_ascii_case("labs.google")
        || h.to_ascii_lowercase().ends_with(".labs.google")
}

/// Extracts the active route prefix before `/project/` from a Flow URL path.
fn flow_route_prefix(path: &str) -> String {
    if let Some((before, _)) = path.split_once("/project/") {
        return before.trim_end_matches('/').to_string();
    }
    let segs: Vec<&str> = path.split('/').filter(|s| !s.is_empty()).collect();
    let mut prefix = Vec::new();
    let mut i = 0;
    while i < segs.len() {
        if segs[i..].starts_with(&["fx", "tools", "flow"]) {
            prefix.extend_from_slice(&["fx", "tools", "flow"]);
            i += 3;
        } else if i + 1 < segs.len()
            && segs[i] == "u"
            && !segs[i + 1].is_empty()
            && segs[i + 1].bytes().all(|b| b.is_ascii_digit())
        {
            prefix.extend_from_slice(&["u", segs[i + 1]]);
            i += 2;
        } else if i + 1 < segs.len()
            && segs[i + 1] == "global"
            && !matches!(
                segs[i],
                "project" | "projects" | "about" | "shared" | "flow" | "tools" | "fx" | "u"
            )
        {
            prefix.extend_from_slice(&[segs[i], "global"]);
            i += 2;
        } else {
            break;
        }
    }
    if prefix.is_empty() {
        String::new()
    } else {
        format!("/{}", prefix.join("/"))
    }
}

/// Builds a Google Flow `/project/<id>` or subroute URL with active prefixes, `hl=en`, and `authuser`.
pub(crate) fn project_subroute_url(
    reference_url: &str,
    project_id: &str,
    subroute: &str,
) -> String {
    let parsed = Url::parse(reference_url)
        .ok()
        .filter(|u| matches!(u.scheme(), "https" | "http") && is_flow_origin_host(u.host_str()));
    let prefix = parsed
        .as_ref()
        .map(|u| flow_route_prefix(u.path()))
        .unwrap_or_default();
    let authuser = parsed.as_ref().and_then(|u| {
        u.query_pairs()
            .find(|(k, _)| k == "authuser")
            .map(|(_, v)| v.trim().to_string())
            .filter(|v| !v.is_empty())
    });
    let clean_sub = subroute.trim_start_matches('/');
    let route_path = if clean_sub.is_empty() {
        format!("{prefix}/project/{project_id}")
    } else {
        format!("{prefix}/project/{project_id}/{clean_sub}")
    };
    if let Some(mut base) = parsed.or_else(|| Url::parse(FLOW_URL).ok()) {
        base.set_path(&route_path);
        base.set_fragment(None);
        {
            let mut qp = base.query_pairs_mut();
            qp.clear();
            qp.append_pair("hl", "en");
            if let Some(au) = authuser.as_deref() {
                qp.append_pair("authuser", au);
            }
        }
        return base.into();
    }
    format!("https://flow.google.com{route_path}?hl=en")
}

/// Builds the Google Flow `/project/<id>` workspace URL with active prefixes, `hl=en`, and `authuser`.
pub(crate) fn project_workspace_url(reference_url: &str, project_id: &str) -> String {
    project_subroute_url(reference_url, project_id, "")
}

/// Extracts `<id>` from a `/character/<id>` URL path.
pub(crate) fn character_id_from_url(url: &str) -> Option<String> {
    url.split("/character/")
        .nth(1)
        .and_then(|rest| rest.split(['/', '?', '#']).next())
        .filter(|id| !id.is_empty())
        .map(str::to_string)
}
