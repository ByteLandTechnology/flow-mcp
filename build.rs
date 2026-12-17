// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Cargo build script that bundles `ts/index.ts` into `$OUT_DIR/flow_runtime.js`.

use std::env;
use std::error::Error;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

/// Resolves the workspace root and compiles the browser TypeScript bundle via local `esbuild`.
fn main() -> Result<(), Box<dyn Error>> {
    let manifest_dir = PathBuf::from(
        env::var_os("CARGO_MANIFEST_DIR")
            .ok_or("missing CARGO_MANIFEST_DIR environment variable")?,
    );
    let out_dir =
        PathBuf::from(env::var_os("OUT_DIR").ok_or("missing OUT_DIR environment variable")?);

    emit_rerun_directives(&manifest_dir)?;

    let esbuild_bin = if cfg!(windows) {
        "esbuild.cmd"
    } else {
        "esbuild"
    };
    let esbuild_path = manifest_dir
        .join("node_modules")
        .join(".bin")
        .join(esbuild_bin);
    if !esbuild_path.is_file() {
        return Err(format!(
            "missing {}; run `npm ci` before building",
            esbuild_path.display()
        )
        .into());
    }

    let out_bundle = out_dir.join("flow_runtime.js");
    let output = Command::new(&esbuild_path)
        .current_dir(&manifest_dir)
        .arg("ts/index.ts")
        .arg("--bundle")
        .arg("--format=iife")
        .arg("--platform=browser")
        .arg("--target=es2022")
        .arg("--charset=utf8")
        .arg(format!("--outfile={}", out_bundle.display()))
        .output()
        .map_err(|err| format!("failed to run {}: {err}", esbuild_path.display()))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("esbuild failed ({}): {}", output.status, stderr.trim()).into());
    }

    write_verified_builds(&manifest_dir, &out_dir)?;
    emit_compat_version(&manifest_dir)
}

/// Reads `COMPAT_VERSION` and `COMPAT_API` from `ts/compat_version.ts` and gives them to the compiler
/// as the environment variables `FLOW_MCP_COMPAT_VERSION` and `FLOW_MCP_COMPAT_API`.
fn emit_compat_version(manifest_dir: &Path) -> Result<(), Box<dyn Error>> {
    let source = fs::read_to_string(manifest_dir.join("ts").join("compat_version.ts"))?;
    for (name, env_name) in [
        ("COMPAT_VERSION", "FLOW_MCP_COMPAT_VERSION"),
        ("COMPAT_API", "FLOW_MCP_COMPAT_API"),
    ] {
        let marker = format!("export const {name} = \"");
        let value = source
            .split_once(&marker)
            .and_then(|(_, rest)| rest.split_once('"'))
            .map(|(value, _)| value)
            .ok_or_else(|| format!("ts/compat_version.ts: missing `{marker}...\"`"))?;
        if value.is_empty() || !value.split('.').all(|part| part.parse::<u32>().is_ok()) {
            return Err(
                format!("ts/compat_version.ts: {name} `{value}` is not a dotted number").into(),
            );
        }
        println!("cargo:rustc-env={env_name}={value}");
    }
    Ok(())
}

/// Writes the build labels in `VERIFIED_BUILDS` to `$OUT_DIR/verified_builds.txt`, one on each line.
///
/// Each `ts/frontend_*.ts` file of one build holds one entry that starts with the build label.
/// `cargo xtask contracts` makes sure that `VERIFIED_BUILDS` registers each of these entries.
fn write_verified_builds(manifest_dir: &Path, out_dir: &Path) -> Result<(), Box<dyn Error>> {
    const ENTRY_START: &str = "[\"boq_labs-ai-sandbox-frontend_";
    const ENTRY_TYPE: &str = ": FrontendBuildEntry =";
    let mut labels = Vec::new();
    for name in ts_file_names(manifest_dir)? {
        if !name.starts_with("frontend_") {
            continue;
        }
        let source = fs::read_to_string(manifest_dir.join("ts").join(&name))?;
        let mut found = 0;
        let mut rest = source.as_str();
        while let Some(at) = rest.find(ENTRY_START) {
            rest = &rest[at + 2..];
            let Some(end) = rest.find('"') else {
                break;
            };
            let label = &rest[..end];
            found += 1;
            if !labels.iter().any(|known| known == label) {
                labels.push(label.to_string());
            }
        }
        // A label in a different notation would be absent from the Rust list with no compile error.
        let entries = source.matches(ENTRY_TYPE).count();
        if found != entries {
            return Err(format!(
                "ts/{name}: found {found} build labels for {entries} FrontendBuildEntry constants; put the label directly after the opening bracket of each entry"
            )
            .into());
        }
    }
    if labels.is_empty() {
        return Err("no verified Flow build labels found in ts/".into());
    }
    labels.sort();
    fs::write(out_dir.join("verified_builds.txt"), labels.join("\n"))?;
    Ok(())
}

/// Returns the sorted names of the `.ts` files in `ts/`.
fn ts_file_names(manifest_dir: &Path) -> Result<Vec<String>, Box<dyn Error>> {
    let mut names = Vec::new();
    for entry in fs::read_dir(manifest_dir.join("ts"))? {
        let path = entry?.path();
        if path.extension().and_then(|ext| ext.to_str()) == Some("ts")
            && let Some(name) = path.file_name().and_then(|n| n.to_str())
        {
            names.push(name.to_string());
        }
    }
    names.sort();
    Ok(names)
}

/// Emits Cargo change-detection directives for npm metadata and every file under `ts/`.
fn emit_rerun_directives(manifest_dir: &Path) -> Result<(), Box<dyn Error>> {
    println!("cargo:rerun-if-changed=package.json");
    println!("cargo:rerun-if-changed=package-lock.json");
    println!("cargo:rerun-if-changed=tsconfig.json");
    println!("cargo:rerun-if-changed=ts");
    for name in ts_file_names(manifest_dir)? {
        println!("cargo:rerun-if-changed=ts/{name}");
    }
    Ok(())
}
