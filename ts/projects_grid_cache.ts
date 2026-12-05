// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Read and paginate home dashboard project card queries from Angular views and QueryClient.

import { resolveQueryClient } from "./agent_settings";
import type { AgentInjector, QueryClient } from "./agent_settings";
import {
  buildProjectUrl,
  isLiveLView,
  readOwn,
  resolveLView,
  withMapCapture,
} from "./angular";
import { delay } from "./dom";
import { activeProjectMetadataFormat } from "./frontend_builds";
import type { ProjectMetadataFormat } from "./frontend_builds";
import { runtimeState } from "./state";
import type { NgLView } from "./types";

/** Maximum number of pagination requests allowed per dashboard query or sentinel loop. */
export const MAX_GRID_PAGES = 50;

/** Maximum wait in milliseconds for initial grid queries to settle. */
const GRID_QUERY_SETTLE_TIMEOUT_MS = 8_000;

/** Polling interval in milliseconds while waiting on infinite-page queries. */
const GRID_QUERY_POLL_MS = 80;

/** Strict UUID pattern used when reading plain `projectId` properties. */
const UUID_EXACT_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Normalized project summary read from cached dashboard card protobufs. */
export interface CachedProjectItem {
  /** Project ID read from the card protobuf. */
  id: string;
  /** Project title read from the card metadata protobuf, or null when unset. */
  title: string | null;
  /** Canonical workspace URL for the project. */
  url: string;
}

/** Infinite query signal surface exposed on `flow-projects-grid`. */
interface InfiniteQuerySignal {
  /** Returns cached infinite-query data (`{ pages: unknown[] }`). */
  data?: () => unknown;
  /** Returns true while any fetch is in flight. */
  isFetching?: () => boolean;
  /** Returns true while the query displays placeholder data. */
  isPlaceholderData?: () => boolean;
  /** Returns true when the query encountered an error. */
  isError?: () => boolean;
  /** Returns true when another page token is available. */
  hasNextPage?: () => boolean;
  /** Returns true while `fetchNextPage()` is in flight. */
  isFetchingNextPage?: () => boolean;
  /** Returns true when the most recent next-page fetch failed. */
  isFetchNextPageError?: () => boolean;
  /** Requests the next page from the backend. */
  fetchNextPage?: () => Promise<unknown>;
}

/** Resolved infinite-query handles for a mounted `flow-projects-grid` component. */
interface ResolvedGridQueries {
  /** Verified metadata format for the active build. */
  format: ProjectMetadataFormat;
  /** Owned `PROJECTS` infinite query signal. */
  ownedQuery: InfiniteQuerySignal | undefined;
  /** Shared `SHARED_PROJECTS` infinite query signal. */
  sharedQuery: InfiniteQuerySignal | undefined;
  /** True when the `SHARED_PROJECTS` query is enabled on the grid. */
  sharedEnabled: boolean;
}

/** Calls a zero-argument boolean method on `target` when present. */
export function callBool(target: unknown, key: string): boolean {
  const fn = readOwn(target, key);
  if (typeof fn === "function") {
    try {
      return Boolean(fn.call(target));
    } catch {
      return false;
    }
  }
  return fn === true;
}

/** Calls a zero-argument getter method on `target` when present. */
export function callGetter(target: unknown, key: string): unknown {
  const fn = readOwn(target, key);
  if (typeof fn !== "function") return undefined;
  try {
    return fn.call(target);
  } catch {
    return undefined;
  }
}

/** Checks whether `candidate` exposes `QueryClient.queryCache.find`. */
export function asQueryClient(candidate: unknown): QueryClient | undefined {
  if (!candidate || typeof candidate !== "object") return undefined;
  const client = candidate as QueryClient;
  return typeof client.queryCache?.find === "function" ? client : undefined;
}

/** Resolves a `QueryClient` from captured Angular views or page injectors. */
export function findLiveQueryClient(): QueryClient | undefined {
  for (const view of runtimeState.ngLViewMap?.values() ?? []) {
    if (!isLiveLView(view)) continue;
    for (const slot of view) {
      if (!slot || typeof slot !== "object" || slot instanceof Node) continue;
      const direct = asQueryClient(slot);
      if (direct) return direct;
      if (typeof (slot as AgentInjector).get === "function") {
        const resolved = resolveQueryClient(slot as AgentInjector);
        if (resolved) return resolved;
      }
      const viaPage = resolveQueryClient({}, slot as Record<string, unknown>);
      if (viaPage) return viaPage;
    }
  }
  return undefined;
}

/** Calls `getterName` on a protobuf message and returns a trimmed non-empty string, or `null`. */
function readProtoString(msg: unknown, getterName: string | undefined): string | null {
  if (!msg || typeof msg !== "object" || !getterName) return null;
  const val = callGetter(msg, getterName);
  return typeof val === "string" && val.trim() ? val.trim() : null;
}

/** Extracts a project title from a cached `PROJECT` or `PROJECT_DETAILS` message. */
export function extractProjectDetailTitle(
  data: unknown,
  format: ProjectMetadataFormat | undefined,
): string | null {
  if (!data || typeof data !== "object") return null;
  if (format) {
    const fromInfo = readProtoString(
      callGetter(data, format.projectInfoGetter),
      format.projectTitleGetter,
    );
    if (fromInfo !== null) return fromInfo;
    const fromMeta = readProtoString(
      callGetter(data, format.cardMetadataGetter),
      format.cardTitleGetter,
    );
    if (fromMeta !== null) return fromMeta;
  }
  const directTitle = readOwn(data, "title") ?? readOwn(data, "displayName");
  return typeof directTitle === "string" && directTitle.trim() ? directTitle.trim() : null;
}

/** Extracts `{ id, title }` from one owned or shared project card protobuf entry. */
function extractCardProtobuf(
  rawEntry: unknown,
  isShared: boolean,
  format: ProjectMetadataFormat,
): { id: string; title: string | null } | null {
  if (!rawEntry || typeof rawEntry !== "object") return null;
  const unwrapped = isShared ? callGetter(rawEntry, format.sharedProjectGetter) : rawEntry;
  if (!unwrapped || typeof unwrapped !== "object") return null;

  let id = readProtoString(unwrapped, format.cardIdGetter);
  if (!id) {
    const plain = readOwn(unwrapped, "projectId");
    if (typeof plain === "string" && UUID_EXACT_RE.test(plain.trim())) {
      id = plain.trim();
    }
  }
  if (!id) return null;

  const meta = callGetter(unwrapped, format.cardMetadataGetter);
  const title =
    readProtoString(meta, format.cardTitleGetter) ??
    extractProjectDetailTitle(unwrapped, format);
  return { id, title };
}

/** Reads cached project entries from an infinite-query `data` value (`{ pages: [...] }`). */
function collectPagesEntries(
  data: unknown,
  itemsKey: string,
  isShared: boolean,
  format: ProjectMetadataFormat,
  into: Map<string, CachedProjectItem>,
): void {
  const pages = readOwn(data, "pages");
  if (!Array.isArray(pages)) return;
  for (const page of pages) {
    const items = readOwn(page, itemsKey);
    if (!Array.isArray(items)) continue;
    for (const rawItem of items) {
      const parsed = extractCardProtobuf(rawItem, isShared, format);
      if (!parsed || into.has(parsed.id)) continue;
      into.set(parsed.id, {
        id: parsed.id,
        title: parsed.title,
        url: buildProjectUrl(parsed.id),
      });
    }
  }
}

/** Checks whether `candidate` is a `flow-projects-grid` component instance. */
function isProjectsGridComponent(
  candidate: unknown,
  gridClass: unknown,
  format: ProjectMetadataFormat,
): candidate is Record<string, unknown> {
  if (!candidate || typeof candidate !== "object" || candidate instanceof Node) return false;
  if (typeof gridClass === "function" && candidate instanceof gridClass) return true;
  const owned = readOwn(candidate, format.ownedQuery);
  const shared = readOwn(candidate, format.sharedQuery);
  return (
    typeof readOwn(owned, "fetchNextPage") === "function" &&
    typeof readOwn(shared, "fetchNextPage") === "function"
  );
}

/** Locates a mounted `flow-projects-grid` component synchronously without DOM events. */
function locateProjectsGridSync(
  format: ProjectMetadataFormat,
  extraMaps?: Iterable<Map<unknown, unknown>>,
): Record<string, unknown> | null {
  const namespace = readOwn(window, "default_AiSandboxAngularFrontend");
  const gridClass = readOwn(namespace, format.gridClass);
  const host = document.querySelector("flow-projects-grid");
  if (host) {
    const directHit = resolveLView(host)?.find((slot) =>
      isProjectsGridComponent(slot, gridClass, format),
    );
    if (directHit) return directHit;
    const ctx = (host as unknown as { __ngContext__?: unknown }).__ngContext__;
    if (typeof ctx === "number" && extraMaps) {
      for (const map of extraMaps) {
        const view = map.get(ctx);
        const mappedHit = Array.isArray(view)
          ? view.find((slot) => isProjectsGridComponent(slot, gridClass, format))
          : undefined;
        if (mappedHit) {
          runtimeState.ngLViewMap = map as Map<number, NgLView>;
          return mappedHit;
        }
      }
    }
  }
  for (const view of runtimeState.ngLViewMap?.values() ?? []) {
    if (!isLiveLView(view)) continue;
    const hit = view.find((slot) => isProjectsGridComponent(slot, gridClass, format));
    if (hit) return hit;
  }
  return null;
}

/** Checks whether `SHARED_PROJECTS` is enabled on `grid` via its feature-flag method or active query state. */
function isSharedProjectsEnabled(
  grid: Record<string, unknown>,
  sharedQuery: InfiniteQuerySignal | undefined,
  format: ProjectMetadataFormat,
): boolean {
  if (typeof readOwn(grid, format.sharedEnabled) === "function") {
    return callBool(grid, format.sharedEnabled);
  }
  const flags = readOwn(grid, format.gridFlags);
  if (typeof readOwn(flags, format.sharedEnabled) === "function") {
    return callBool(flags, format.sharedEnabled);
  }
  return Boolean(
    callGetter(sharedQuery, "data") !== undefined ||
      callBool(sharedQuery, "isFetching") ||
      callBool(sharedQuery, "hasNextPage"),
  );
}

/** Resolves the mounted `flow-projects-grid` infinite queries on the Flow home page. */
async function resolveProjectsGridQueries(waitMount: boolean): Promise<ResolvedGridQueries | null> {
  const format = activeProjectMetadataFormat();
  if (!format) return null;
  let grid = locateProjectsGridSync(format);
  if (!grid && waitMount) {
    for (let attempt = 0; attempt < 25 && !grid; attempt += 1) {
      const host = document.querySelector("flow-projects-grid");
      if (host) {
        const captured = new Set<Map<unknown, unknown>>();
        await withMapCapture(
          (map, _key, _value, write) => {
            if (!write) captured.add(map);
          },
          async () => {
            const card = host.querySelector("flow-project-card, button");
            if (card instanceof HTMLElement) {
              card.dispatchEvent(new PointerEvent("pointerenter", { bubbles: false }));
              card.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
            }
            await delay(40);
          },
        );
        grid = locateProjectsGridSync(format, captured);
        if (grid) break;
      }
      const loading = Boolean(
        document.querySelector("flow-loading-page, .projects-loading-container"),
      );
      if (!loading && !host && attempt >= 4) break;
      await delay(120);
    }
  }
  if (!grid) return null;
  const ownedQuery = readOwn(grid, format.ownedQuery) as InfiniteQuerySignal | undefined;
  const sharedQuery = readOwn(grid, format.sharedQuery) as InfiniteQuerySignal | undefined;
  const sharedEnabled = isSharedProjectsEnabled(grid, sharedQuery, format);
  return { format, ownedQuery, sharedQuery, sharedEnabled };
}

/** Returns the number of loaded pages in an infinite query signal. */
function readPagesCount(query: InfiniteQuerySignal | undefined): number {
  const pages = readOwn(callGetter(query, "data"), "pages");
  return Array.isArray(pages) ? pages.length : 0;
}

/** Waits until an infinite query finishes its initial load or in-flight next-page fetch. */
async function waitInfiniteQueryIdle(
  query: InfiniteQuerySignal | undefined,
  waitInitial: boolean,
): Promise<void> {
  if (!query) return;
  const deadline = Date.now() + GRID_QUERY_SETTLE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (callBool(query, "isError")) return;
    const fetchingNext = callBool(query, "isFetchingNextPage");
    const initialBusy =
      waitInitial &&
      readPagesCount(query) === 0 &&
      (callBool(query, "isFetching") || callBool(query, "isPlaceholderData"));
    if (!fetchingNext && !initialBusy) return;
    await delay(GRID_QUERY_POLL_MS);
  }
}

/** Fetches all remaining pages of `query` up to `MAX_GRID_PAGES` (`50`). */
async function fetchAllInfinitePages(
  query: InfiniteQuerySignal | undefined,
  enabled: boolean,
): Promise<void> {
  if (!query || !enabled || typeof query.fetchNextPage !== "function") return;
  await waitInfiniteQueryIdle(query, true);
  for (let page = 0; page < MAX_GRID_PAGES; page += 1) {
    await waitInfiniteQueryIdle(query, false);
    if (!callBool(query, "hasNextPage") || callBool(query, "isFetchNextPageError")) break;
    const beforePages = readPagesCount(query);
    try {
      await Promise.resolve(query.fetchNextPage());
    } catch {
      break;
    }
    await waitInfiniteQueryIdle(query, false);
    if (readPagesCount(query) <= beforePages && callBool(query, "hasNextPage")) break;
  }
}

/** Collects cached dashboard project cards from `QueryClient` without triggering fetches. */
export function collectProjectsFromQueryCache(
  client: QueryClient | undefined,
  format: ProjectMetadataFormat,
): { sawProjectsQuery: boolean; items: Map<string, CachedProjectItem> } {
  const items = new Map<string, CachedProjectItem>();
  let sawProjectsQuery = false;
  const findAll = readOwn(client?.queryCache, "findAll");
  if (typeof findAll !== "function") return { sawProjectsQuery, items };
  const queries: unknown = findAll.call(client?.queryCache);
  if (!Array.isArray(queries)) return { sawProjectsQuery, items };
  for (const query of queries) {
    const key = readOwn(query, "queryKey");
    if (!Array.isArray(key) || typeof key[0] !== "string") continue;
    const data = readOwn(readOwn(query, "state"), "data");
    if (key[0] === "PROJECTS") {
      sawProjectsQuery = true;
      collectPagesEntries(data, format.ownedQuery, false, format, items);
    } else if (key[0] === "SHARED_PROJECTS") {
      sawProjectsQuery = true;
      collectPagesEntries(data, format.sharedQuery, true, format, items);
    }
  }
  return { sawProjectsQuery, items };
}

/** Inspects `flow-projects-grid` (`PROJECTS` and `SHARED_PROJECTS`), fetches all pages, and reads cached card protobufs. */
export async function listCachedProjects(): Promise<CachedProjectItem[] | null> {
  const resolved = await resolveProjectsGridQueries(true);
  if (resolved) {
    const { format, ownedQuery, sharedQuery, sharedEnabled } = resolved;
    await Promise.all([
      fetchAllInfinitePages(ownedQuery, true),
      fetchAllInfinitePages(sharedQuery, sharedEnabled),
    ]);
    const items = new Map<string, CachedProjectItem>();
    collectPagesEntries(callGetter(ownedQuery, "data"), format.ownedQuery, false, format, items);
    if (sharedEnabled) {
      collectPagesEntries(callGetter(sharedQuery, "data"), format.sharedQuery, true, format, items);
    }
    return [...items.values()];
  }
  const format = activeProjectMetadataFormat();
  if (!format) return null;
  const cached = collectProjectsFromQueryCache(findLiveQueryClient(), format);
  return cached.sawProjectsQuery ? [...cached.items.values()] : null;
}

/** Reads currently loaded dashboard card protobufs without triggering additional pagination. */
export function snapshotLoadedGridProjects(): Map<string, CachedProjectItem> {
  const format = activeProjectMetadataFormat();
  if (!format) return new Map();
  const grid = locateProjectsGridSync(format);
  if (grid) {
    const items = new Map<string, CachedProjectItem>();
    const ownedQuery = readOwn(grid, format.ownedQuery) as InfiniteQuerySignal | undefined;
    const sharedQuery = readOwn(grid, format.sharedQuery) as InfiniteQuerySignal | undefined;
    collectPagesEntries(callGetter(ownedQuery, "data"), format.ownedQuery, false, format, items);
    if (isSharedProjectsEnabled(grid, sharedQuery, format)) {
      collectPagesEntries(callGetter(sharedQuery, "data"), format.sharedQuery, true, format, items);
    }
    return items;
  }
  return collectProjectsFromQueryCache(findLiveQueryClient(), format).items;
}

/** Returns `true` when `flow-projects-grid` currently has an in-flight `PROJECTS` or `SHARED_PROJECTS` fetch. */
export function isProjectsGridFetching(): boolean {
  const format = activeProjectMetadataFormat();
  if (!format) return false;
  const grid = locateProjectsGridSync(format);
  if (!grid) return false;
  const ownedQuery = readOwn(grid, format.ownedQuery) as InfiniteQuerySignal | undefined;
  const sharedQuery = readOwn(grid, format.sharedQuery) as InfiniteQuerySignal | undefined;
  const ownedBusy = callBool(ownedQuery, "isFetching");
  const sharedBusy =
    isSharedProjectsEnabled(grid, sharedQuery, format) && callBool(sharedQuery, "isFetching");
  return ownedBusy || sharedBusy;
}

/** Advances `flow-projects-grid` by one page when `hasNextPage()` is true, returning whether a page was fetched. */
export async function advanceProjectsGridPage(): Promise<boolean> {
  const resolved = await resolveProjectsGridQueries(true);
  if (!resolved) return false;
  const { ownedQuery, sharedQuery, sharedEnabled } = resolved;

  await Promise.all([
    waitInfiniteQueryIdle(ownedQuery, true),
    sharedEnabled ? waitInfiniteQueryIdle(sharedQuery, true) : Promise.resolve(),
  ]);

  const tasks: Array<Promise<unknown>> = [];
  const beforeOwned = readPagesCount(ownedQuery);
  const beforeShared = readPagesCount(sharedQuery);

  if (
    ownedQuery &&
    typeof ownedQuery.fetchNextPage === "function" &&
    callBool(ownedQuery, "hasNextPage") &&
    !callBool(ownedQuery, "isFetchNextPageError")
  ) {
    tasks.push(Promise.resolve(ownedQuery.fetchNextPage()).catch(() => null));
  }
  if (
    sharedEnabled &&
    sharedQuery &&
    typeof sharedQuery.fetchNextPage === "function" &&
    callBool(sharedQuery, "hasNextPage") &&
    !callBool(sharedQuery, "isFetchNextPageError")
  ) {
    tasks.push(Promise.resolve(sharedQuery.fetchNextPage()).catch(() => null));
  }
  if (tasks.length === 0) return false;

  await Promise.all(tasks);
  await Promise.all([
    waitInfiniteQueryIdle(ownedQuery, false),
    sharedEnabled ? waitInfiniteQueryIdle(sharedQuery, false) : Promise.resolve(),
  ]);

  return readPagesCount(ownedQuery) > beforeOwned || readPagesCount(sharedQuery) > beforeShared;
}
