// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Offline validation of Google Flow front-end build contracts and fallback stores.

use std::collections::BTreeSet;
use std::fs;
use std::path::Path;

/// Managed Flow operations that every verified build must define.
const REQUIRED_OPERATIONS: &[&str] = &[
    "agent_chat",
    "agent_attachments",
    "agent_settings",
    "project_upload",
    "collection_write",
    "character_bio",
    "asset_trash_store",
];

/// Required `AgentExport` keys on every `AgentChatFormat` constant.
const REQUIRED_AGENT_EXPORTS: &[&str] = &[
    "allocate",
    "init",
    "sessionList",
    "readSession",
    "resume",
    "rows",
    "metadata",
    "string",
    "turnType",
    "turns",
    "decode",
    "hydrate",
    "reply",
    "permission",
    "plan",
    "newEnvelope",
    "setContent",
    "mutable",
    "finish",
    "newContent",
    "setParts",
    "newPart",
    "setText",
    "errors",
    "legacyDecision",
    "clearLegacyRequest",
    "oneOf",
    "toolEventType",
    "toolEventGroup",
    "toolResultType",
    "resultItems",
    "structFields",
    "valueString",
];

/// Required `AgentSettingsExport` keys on every `AgentSettingsFormat` constant.
const REQUIRED_AGENT_SETTINGS_EXPORTS: &[&str] = &[
    "projectService",
    "projectKey",
    "modelService",
    "modelKey",
    "fetchModels",
    "serviceTier",
    "locale",
    "modelOptions",
    "defaultModel",
    "selectModel",
    "aspectLabels",
    "videoAspects",
    "imageAspect",
    "videoAspect",
    "request",
    "settings",
    "mask",
    "card",
    "rpc",
    "updateMethod",
    "finish",
    "message",
    "maskPaths",
    "string",
    "strings",
    "enumValue",
    "integer",
    "boolean",
    "setCards",
    "setMemoryEnabled",
];

/// Required `AgentAttachmentExport` keys on every `AgentAttachmentFormat` constant.
const REQUIRED_AGENT_ATTACHMENT_EXPORTS: &[&str] = &[
    "reference",
    "message",
    "text",
    "id",
    "validateFiles",
    "isVideo",
    "mimeType",
    "imageSize",
    "videoInfo",
    "confirmUpload",
];

/// File with the format types, the export lists, and `VERIFIED_BUILDS`.
const BUILDS_REL: &str = "ts/frontend_builds.ts";

/// Type of the one entry that the file of each build exports.
const ENTRY_TYPE: &str = "FrontendBuildEntry";

/// Format types with an `exports` map, and the keys that each map must define.
const EXPORT_MAP_TYPES: &[(&str, &[&str])] = &[
    ("AgentChatFormat", REQUIRED_AGENT_EXPORTS),
    ("AgentSettingsFormat", REQUIRED_AGENT_SETTINGS_EXPORTS),
    ("AgentAttachmentFormat", REQUIRED_AGENT_ATTACHMENT_EXPORTS),
];

/// Validates `VERIFIED_BUILDS`, export tables, and registered stores offline.
pub(crate) fn check_flow_contracts(root: &Path) -> Vec<String> {
    let mut errors = Vec::new();
    let Ok(raw_builds) = fs::read_to_string(root.join(BUILDS_REL)) else {
        errors.push(format!("{BUILDS_REL}: cannot read Flow build definitions"));
        return errors;
    };
    let clean = strip_ts_comments(&raw_builds);

    for (const_name, expected) in [
        ("FRONTEND_OPERATIONS", REQUIRED_OPERATIONS),
        ("AGENT_EXPORTS", REQUIRED_AGENT_EXPORTS),
        ("AGENT_SETTINGS_EXPORTS", REQUIRED_AGENT_SETTINGS_EXPORTS),
        (
            "AGENT_ATTACHMENT_EXPORTS",
            REQUIRED_AGENT_ATTACHMENT_EXPORTS,
        ),
    ] {
        check_string_array(BUILDS_REL, &clean, const_name, expected, &mut errors);
    }

    let registered = registered_entries(&clean, &mut errors);
    let mut declared = BTreeSet::new();
    let mut labels = BTreeSet::new();
    let mut export_maps = [0usize; EXPORT_MAP_TYPES.len()];
    for rel in build_files(root, &mut errors) {
        let Ok(raw) = fs::read_to_string(root.join(&rel)) else {
            errors.push(format!("{rel}: cannot read Flow build formats"));
            continue;
        };
        let clean_build = strip_ts_comments(&raw);
        let entries = collect_typed_consts(&clean_build, ENTRY_TYPE);
        if entries.is_empty() {
            continue;
        }
        if entries.len() > 1 {
            errors.push(format!("{rel}: a build file must hold one `{ENTRY_TYPE}`"));
        }
        for (count, (type_name, expected)) in export_maps.iter_mut().zip(EXPORT_MAP_TYPES) {
            *count += check_typed_export_maps(&rel, &clean_build, type_name, expected, &mut errors);
        }
        for entry in entries {
            if !registered.contains(&entry) {
                errors.push(format!(
                    "{rel}: `{entry}` is not in `VERIFIED_BUILDS` of {BUILDS_REL}"
                ));
            }
            if let Some(label) = check_build_entry(&rel, &clean_build, &entry, &mut errors)
                && !labels.insert(label.clone())
            {
                errors.push(format!("{rel}: build label `{label}` has two entries"));
            }
            declared.insert(entry);
        }
    }
    for entry in registered.difference(&declared) {
        errors.push(format!(
            "{BUILDS_REL}: `VERIFIED_BUILDS` lists `{entry}`, but no build file declares it"
        ));
    }
    for (count, (type_name, _)) in export_maps.iter().zip(EXPORT_MAP_TYPES) {
        if *count == 0 {
            errors.push(format!("ts/: no `{type_name}` constants found"));
        }
    }

    let compat_rel = "ts/frontend_compatibility.ts";
    let compat_path = root.join(compat_rel);
    match fs::read_to_string(&compat_path) {
        Ok(raw_compat) => {
            let clean_compat = strip_ts_comments(&raw_compat);
            check_probe_store(compat_rel, &clean_compat, &mut errors);
        }
        Err(_) => errors.push(format!(
            "{compat_rel}: cannot read front-end compatibility probes"
        )),
    }

    errors
}

/// Returns the sorted relative paths of the `ts/frontend_*.ts` files, except `BUILDS_REL`.
fn build_files(root: &Path, errors: &mut Vec<String>) -> Vec<String> {
    let Ok(dir) = fs::read_dir(root.join("ts")) else {
        errors.push("ts/: cannot list the Flow build files".to_string());
        return Vec::new();
    };
    let mut files: Vec<String> = dir
        .filter_map(|entry| entry.ok()?.file_name().into_string().ok())
        .filter(|name| name.starts_with("frontend_") && name.ends_with(".ts"))
        .map(|name| format!("ts/{name}"))
        .filter(|rel| rel != BUILDS_REL)
        .collect();
    files.sort();
    files
}

/// Returns the entry constants that `VERIFIED_BUILDS` lists.
fn registered_entries(src: &str, errors: &mut Vec<String>) -> BTreeSet<String> {
    let mut entries = BTreeSet::new();
    let anchor = "const VERIFIED_BUILDS";
    let Some(pos) = src.find(anchor) else {
        errors.push(format!("{BUILDS_REL}: missing `{anchor}`"));
        return entries;
    };
    let list = src[pos..]
        .find("new Map")
        .and_then(|map_pos| delimited_slice(src, pos + map_pos, b'[', b']'));
    let Some((arr_body, _)) = list else {
        errors.push(format!(
            "{BUILDS_REL}: `VERIFIED_BUILDS` has no entry array literal"
        ));
        return entries;
    };
    for item in arr_body.split(',').map(str::trim) {
        if item.is_empty() {
            continue;
        }
        let is_ident = item.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_');
        if !is_ident {
            errors.push(format!(
                "{BUILDS_REL}: `VERIFIED_BUILDS` must list only entry constants, found `{item}`"
            ));
        } else if !entries.insert(item.to_string()) {
            errors.push(format!(
                "{BUILDS_REL}: `VERIFIED_BUILDS` lists `{item}` two times"
            ));
        }
    }
    if entries.is_empty() {
        errors.push(format!("{BUILDS_REL}: `VERIFIED_BUILDS` must not be empty"));
    }
    entries
}

/// Replaces TypeScript comments with spaces while preserving string literals and newlines.
fn strip_ts_comments(src: &str) -> String {
    let bytes = src.as_bytes();
    let mut out = String::with_capacity(src.len());
    let mut i = 0usize;
    while i < bytes.len() {
        let b = bytes[i];
        if b == b'/' && i + 1 < bytes.len() && bytes[i + 1] == b'/' {
            i += 2;
            while i < bytes.len() && bytes[i] != b'\n' {
                out.push(' ');
                i += 1;
            }
            continue;
        }
        if b == b'/' && i + 1 < bytes.len() && bytes[i + 1] == b'*' {
            i += 2;
            while i + 1 < bytes.len() && !(bytes[i] == b'*' && bytes[i + 1] == b'/') {
                out.push(if bytes[i] == b'\n' { '\n' } else { ' ' });
                i += 1;
            }
            i = (i + 2).min(bytes.len());
            continue;
        }
        if b == b'"' || b == b'\'' || b == b'`' {
            let quote = b;
            out.push(char::from(quote));
            i += 1;
            while i < bytes.len() {
                let ch = src[i..].chars().next().unwrap_or('\0');
                out.push(ch);
                i += ch.len_utf8();
                if ch == '\\' && i < bytes.len() {
                    let esc = src[i..].chars().next().unwrap_or('\0');
                    out.push(esc);
                    i += esc.len_utf8();
                    continue;
                }
                if ch == char::from(quote) {
                    break;
                }
            }
            continue;
        }
        let ch = src[i..].chars().next().unwrap_or('\0');
        out.push(ch);
        i += ch.len_utf8();
    }
    out
}

/// Finds the slice enclosed by matching `open` and `close` delimiters starting at or after `from`.
fn delimited_slice(src: &str, from: usize, open: u8, close: u8) -> Option<(&str, usize)> {
    let bytes = src.as_bytes();
    let mut i = from;
    while i < bytes.len() && bytes[i] != open {
        i += 1;
    }
    if i >= bytes.len() {
        return None;
    }
    let body_start = i + 1;
    let mut depth = 1usize;
    i += 1;
    while i < bytes.len() && depth > 0 {
        let b = bytes[i];
        if b == b'"' || b == b'\'' || b == b'`' {
            let quote = b;
            i += 1;
            while i < bytes.len() {
                if bytes[i] == b'\\' {
                    i = (i + 2).min(bytes.len());
                    continue;
                }
                if bytes[i] == quote {
                    i += 1;
                    break;
                }
                i += 1;
            }
            continue;
        }
        if b == open {
            depth += 1;
        } else if b == close {
            depth -= 1;
            if depth == 0 {
                return Some((&src[body_start..i], i + 1));
            }
        }
        i += 1;
    }
    None
}

/// Extracts double-quoted string literals at the top level of `body`.
fn top_level_strings(body: &str) -> Vec<String> {
    let bytes = body.as_bytes();
    let mut items = Vec::new();
    let mut depth = 0usize;
    let mut i = 0usize;
    while i < bytes.len() {
        let b = bytes[i];
        if b == b'"' && depth == 0 {
            let start = i + 1;
            i += 1;
            while i < bytes.len() && bytes[i] != b'"' {
                if bytes[i] == b'\\' {
                    i = (i + 2).min(bytes.len());
                } else {
                    i += 1;
                }
            }
            if i <= bytes.len() {
                items.push(body[start..i].to_string());
            }
            i += 1;
            continue;
        }
        if matches!(b, b'{' | b'[' | b'(') {
            depth += 1;
        } else if matches!(b, b'}' | b']' | b')') {
            depth = depth.saturating_sub(1);
        }
        i += 1;
    }
    items
}

/// Extracts top-level `key: value` entries from a TypeScript object literal body.
fn top_level_object_entries(body: &str) -> Vec<(String, String)> {
    let bytes = body.as_bytes();
    let mut entries = Vec::new();
    let mut depth = 0usize;
    let mut start = 0usize;
    let mut i = 0usize;
    while i <= bytes.len() {
        let at_end = i == bytes.len();
        let b = if at_end { b',' } else { bytes[i] };
        if !at_end && (b == b'"' || b == b'\'' || b == b'`') {
            let quote = b;
            i += 1;
            while i < bytes.len() {
                if bytes[i] == b'\\' {
                    i = (i + 2).min(bytes.len());
                    continue;
                }
                if bytes[i] == quote {
                    break;
                }
                i += 1;
            }
            i += 1;
            continue;
        }
        if !at_end && matches!(b, b'{' | b'[' | b'(') {
            depth += 1;
        } else if !at_end && matches!(b, b'}' | b']' | b')') {
            depth = depth.saturating_sub(1);
        } else if b == b',' && depth == 0 {
            let segment = body[start..i].trim();
            if let Some((raw_key, raw_val)) = split_top_colon(segment) {
                let key = raw_key.trim().trim_matches('"').to_string();
                let val = raw_val.trim().to_string();
                if !key.is_empty() {
                    entries.push((key, val));
                }
            }
            start = i + 1;
        }
        i += 1;
    }
    entries
}

/// Splits `segment` at its first top-level `:` character.
fn split_top_colon(segment: &str) -> Option<(&str, &str)> {
    let bytes = segment.as_bytes();
    let mut depth = 0usize;
    let mut i = 0usize;
    while i < bytes.len() {
        let b = bytes[i];
        if b == b'"' || b == b'\'' || b == b'`' {
            let quote = b;
            i += 1;
            while i < bytes.len() {
                if bytes[i] == b'\\' {
                    i = (i + 2).min(bytes.len());
                    continue;
                }
                if bytes[i] == quote {
                    break;
                }
                i += 1;
            }
            i += 1;
            continue;
        }
        if matches!(b, b'{' | b'[' | b'(') {
            depth += 1;
        } else if matches!(b, b'}' | b']' | b')') {
            depth = depth.saturating_sub(1);
        } else if b == b':' && depth == 0 {
            return Some((&segment[..i], &segment[i + 1..]));
        }
        i += 1;
    }
    None
}

/// Verifies that a named TypeScript string array constant contains the exact `expected` set.
fn check_string_array(
    label: &str,
    src: &str,
    const_name: &str,
    expected: &[&str],
    errors: &mut Vec<String>,
) {
    let needle = format!("const {const_name}");
    let Some(pos) = src.find(&needle) else {
        errors.push(format!("{label}: missing `{const_name}` constant"));
        return;
    };
    let Some(eq_rel) = src[pos..].find('=') else {
        errors.push(format!("{label}: `{const_name}` has no initializer"));
        return;
    };
    let Some((arr_body, _)) = delimited_slice(src, pos + eq_rel, b'[', b']') else {
        errors.push(format!("{label}: `{const_name}` is not an array literal"));
        return;
    };
    let found = top_level_strings(arr_body);
    let found_set: BTreeSet<&str> = found.iter().map(String::as_str).collect();
    if found.len() != found_set.len() {
        errors.push(format!(
            "{label}: `{const_name}` contains duplicate entries"
        ));
    }
    for req in expected {
        if !found_set.contains(req) {
            errors.push(format!(
                "{label}: `{const_name}` omits required entry `{req}`"
            ));
        }
    }
    if found_set.len() != expected.len() {
        errors.push(format!(
            "{label}: `{const_name}` has {} unique entries, expected {}",
            found_set.len(),
            expected.len()
        ));
    }
}

/// Collects `const <NAME>: <type_name>` constant identifiers in `src`.
fn collect_typed_consts(src: &str, type_name: &str) -> BTreeSet<String> {
    let mut names = BTreeSet::new();
    let marker = format!(": {type_name}");
    let mut offset = 0usize;
    while let Some(rel) = src[offset..].find(&marker) {
        let pos = offset + rel;
        let prefix = src[..pos].trim_end();
        if let Some(const_pos) = prefix.rfind("const ") {
            let candidate = prefix[const_pos + "const ".len()..].trim();
            if !candidate.is_empty()
                && candidate
                    .bytes()
                    .all(|b| b.is_ascii_alphanumeric() || b == b'_')
            {
                names.insert(candidate.to_string());
            }
        }
        offset = pos + marker.len();
    }
    names
}

/// Verifies `exports` maps on every constant of type `type_name`, and returns the number of constants.
fn check_typed_export_maps(
    label: &str,
    src: &str,
    type_name: &str,
    expected: &[&str],
    errors: &mut Vec<String>,
) -> usize {
    let consts = collect_typed_consts(src, type_name);
    let count = consts.len();
    for name in consts {
        let needle = format!("const {name}: {type_name}");
        let Some(pos) = src.find(&needle) else {
            continue;
        };
        let Some((obj_body, _)) = delimited_slice(src, pos + needle.len(), b'{', b'}') else {
            errors.push(format!("{label}: `{name}` has no object literal"));
            continue;
        };
        let entries = top_level_object_entries(obj_body);
        let Some((_, exports_val)) = entries.iter().find(|(k, _)| k == "exports") else {
            errors.push(format!("{label}: `{name}` omits `exports`"));
            continue;
        };
        let Some((exports_body, _)) = delimited_slice(exports_val, 0, b'{', b'}') else {
            errors.push(format!(
                "{label}: `{name}.exports` is not an object literal"
            ));
            continue;
        };
        let export_entries = top_level_object_entries(exports_body);
        let mut keys = BTreeSet::new();
        for (k, v) in &export_entries {
            let unquoted = v.trim_matches('"');
            if !v.starts_with('"') || !v.ends_with('"') || unquoted.is_empty() {
                errors.push(format!(
                    "{label}: `{name}.exports.{k}` must be a non-empty string literal"
                ));
            }
            keys.insert(k.as_str());
        }
        for req in expected {
            if !keys.contains(req) {
                errors.push(format!(
                    "{label}: `{name}.exports` omits required export `{req}`"
                ));
            }
        }
    }
    count
}

/// Validates the entry constant `entry` of one build file, and returns its build label.
fn check_build_entry(
    label: &str,
    src: &str,
    entry: &str,
    errors: &mut Vec<String>,
) -> Option<String> {
    let needle = format!("const {entry}: {ENTRY_TYPE}");
    let pos = src.find(&needle)?;
    let Some((tuple_body, _)) = delimited_slice(src, pos + needle.len(), b'[', b']') else {
        errors.push(format!("{label}: `{entry}` has no tuple literal"));
        return None;
    };
    let tuple_strings = top_level_strings(tuple_body);
    let Some(build_id) = tuple_strings.first() else {
        errors.push(format!("{label}: `{entry}` has no build label string"));
        return None;
    };
    if !build_id.starts_with("boq_labs-ai-sandbox-frontend_") {
        errors.push(format!(
            "{label}: invalid Flow build label `{build_id}` in `{entry}`"
        ));
    }
    let Some((build_obj, _)) = delimited_slice(tuple_body, 0, b'{', b'}') else {
        errors.push(format!(
            "{label}: build `{build_id}` has no configuration object"
        ));
        return Some(build_id.clone());
    };
    let fields = top_level_object_entries(build_obj);
    let declared_stores = collect_typed_consts(src, "ProjectStoreFormat");
    match fields.iter().find(|(k, _)| k == "projectStore") {
        Some((_, store_ident)) if declared_stores.contains(store_ident.as_str()) => {
            for store in declared_stores.iter().filter(|store| *store != store_ident) {
                errors.push(format!("{label}: store `{store}` has no registered build"));
            }
        }
        Some((_, store_ident)) => errors.push(format!(
            "{label}: build `{build_id}` references unknown projectStore `{store_ident}`"
        )),
        None => errors.push(format!("{label}: build `{build_id}` omits `projectStore`")),
    }
    let Some((_, ops_val)) = fields.iter().find(|(k, _)| k == "operations") else {
        errors.push(format!("{label}: build `{build_id}` omits `operations`"));
        return Some(build_id.clone());
    };
    let Some((ops_body, _)) = delimited_slice(ops_val, 0, b'{', b'}') else {
        errors.push(format!(
            "{label}: build `{build_id}` `operations` is not an object literal"
        ));
        return Some(build_id.clone());
    };
    let ops_entries = top_level_object_entries(ops_body);
    let ops_keys: BTreeSet<&str> = ops_entries.iter().map(|(k, _)| k.as_str()).collect();
    let legacy = fields
        .iter()
        .any(|(key, value)| key == "legacy" && value == "true");
    for op in REQUIRED_OPERATIONS {
        if legacy
            && !matches!(
                *op,
                "collection_write" | "asset_trash_store" | "character_bio"
            )
        {
            continue;
        }
        if !ops_keys.contains(op) {
            errors.push(format!(
                "{label}: build `{build_id}` omits operation `{op}`"
            ));
        }
    }
    Some(build_id.clone())
}

/// Verifies that `probeStore()` checks all seven managed operations and build verification.
fn check_probe_store(label: &str, src: &str, errors: &mut Vec<String>) {
    let Some(fn_pos) = src.find("export function probeStore") else {
        errors.push(format!("{label}: missing `export function probeStore`"));
        return;
    };
    let Some((fn_body, _)) = delimited_slice(src, fn_pos, b'{', b'}') else {
        errors.push(format!("{label}: `probeStore` has no function body"));
        return;
    };
    for op in REQUIRED_OPERATIONS {
        let key = format!("{op}:");
        if !fn_body.contains(&key) {
            errors.push(format!(
                "{label}: `probeStore` omits compatibility check for `{op}`"
            ));
        }
    }
    if !fn_body.contains("FRONTEND_OPERATIONS.every") {
        errors.push(format!(
            "{label}: `probeStore` must require all `FRONTEND_OPERATIONS` in top-level `ok`"
        ));
    }
}
