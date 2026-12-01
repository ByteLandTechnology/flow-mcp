// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Parse Google Flow URL prefixes, non-workspace route denylists, and account query parameters.

/** Parsed prefix and normalized route details of a Flow pathname. */
export interface StrippedFlowPath {
  /** Active prefix starting with `/` when present, keeping original case. */
  prefix: string;
  /** Normalized lowercase route starting with `/` without trailing slashes. */
  route: string;
  /** True when `/fx/tools/flow` appears among the stripped prefixes. */
  hasLabsFlowPrefix: boolean;
  /** Account index extracted from `/u/<digits>` when present. */
  pathAuthuser: string | null;
}

/** Reserved Flow top-level route names that cannot act as `<org>` before `/global`. */
const RESERVED_FLOW_SEGMENTS = new Set([
  "project",
  "projects",
  "search",
  "changelogs",
  "about",
  "shared",
  "flow",
  "tools",
  "fx",
  "u",
  "unsupported-country",
  "unsupported-browser",
  "unavailable",
  "age-restricted",
  "privacy",
  "credits-terms",
  "academy",
  "404",
  "login",
  "debug",
  "api",
  "_",
]);

/** Non-workspace Flow routes matched by exact segment or segment prefix after prefix stripping. */
const NON_WORKSPACE_SEGMENT_PREFIXES = [
  "/unsupported-country",
  "/unsupported-browser",
  "/unavailable",
  "/age-restricted",
  "/privacy",
  "/credits-terms",
  "/about",
  "/flow/about",
  "/academy",
  "/shared/tool",
  "/shared",
  "/flow/shared/tool",
  "/flow/shared",
  "/tools/flow/shared/tool",
  "/tools/flow/shared",
  "/404",
  "/login",
  "/tools/flow/about",
  "/tools/flow/login",
  "/api",
  "/_",
];

/** Returns `true` when `path` equals `prefix` or starts with `prefix` followed by `/`. */
function hasSegmentPrefix(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

/** Strips `/fx/tools/flow`, `/fx`, `/u/<digits>`, and `/<org>/global` prefixes from `pathname`. */
export function splitFlowPath(
  pathname: string = location.pathname,
): StrippedFlowPath {
  const cleanPath = (pathname || "/").split(/[?#]/)[0] || "/";
  const segs = cleanPath.split("/").filter(Boolean);
  const prefixSegs: string[] = [];
  let hasLabsFlowPrefix = false;
  let pathAuthuser: string | null = null;
  let i = 0;
  while (i < segs.length) {
    const low0 = segs[i].toLowerCase();
    const low1 = (segs[i + 1] || "").toLowerCase();
    const low2 = (segs[i + 2] || "").toLowerCase();
    if (low0 === "fx" && low1 === "tools" && low2 === "flow") {
      hasLabsFlowPrefix = true;
      prefixSegs.push(segs[i], segs[i + 1], segs[i + 2]);
      i += 3;
    } else if (low0 === "fx") {
      prefixSegs.push(segs[i]);
      i += 1;
    } else if (low0 === "u" && /^\d+$/.test(segs[i + 1] || "")) {
      pathAuthuser = segs[i + 1];
      prefixSegs.push(segs[i], segs[i + 1]);
      i += 2;
    } else if (low1 === "global" && !RESERVED_FLOW_SEGMENTS.has(low0)) {
      prefixSegs.push(segs[i], segs[i + 1]);
      i += 2;
    } else {
      break;
    }
  }
  const prefix = prefixSegs.length > 0 ? `/${prefixSegs.join("/")}` : "";
  const route =
    i >= segs.length ? "/" : `/${segs.slice(i).join("/").toLowerCase()}`;
  return { prefix, route, hasLabsFlowPrefix, pathAuthuser };
}

/** Returns `true` when a prefix-stripped lowercase `route` is outside the Flow non-workspace denylist. */
export function isWorkspaceFlowRoute(route: string): boolean {
  if (route === "/flow") {
    return false;
  }
  return !NON_WORKSPACE_SEGMENT_PREFIXES.some((prefix) =>
    hasSegmentPrefix(route, prefix),
  );
}

/** Returns `true` when `hostname` and `pathname` target an active Flow workspace route. */
export function isWorkspaceLocation(
  hostname: string,
  pathname: string,
): boolean {
  const host = (hostname || "").toLowerCase();
  const onLabsHost = host === "labs.google" || host.endsWith(".labs.google");
  if (host !== "flow.google.com" && !onLabsHost) {
    return false;
  }
  const stripped = splitFlowPath(pathname || "/");
  if (onLabsHost && !stripped.hasLabsFlowPrefix) {
    return false;
  }
  return isWorkspaceFlowRoute(stripped.route);
}

/** Resolves the active `authuser` value from the URL query or `/u/<digits>` prefix. */
export function resolveFlowAuthuser(
  search: string = location.search,
  pathname: string = location.pathname,
): string | null {
  const fromQuery = new URLSearchParams(search).get("authuser")?.trim();
  if (fromQuery) return fromQuery;
  return splitFlowPath(pathname).pathAuthuser;
}
