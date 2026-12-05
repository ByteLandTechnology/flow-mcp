// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Mutate project titles in ProjectStore and read workspace project title caches.

import type { QueryClient } from "./agent_settings";
import { readOwn } from "./angular";
import { delay } from "./dom";
import {
  activeProjectMetadataFormat,
  activeProjectStoreFormat,
  frontendBuild,
  readBuildLabel,
  withMutationAliases,
} from "./frontend_builds";
import type { ProjectMetadataFormat } from "./frontend_builds";
import {
  asQueryClient,
  callBool,
  callGetter,
  collectProjectsFromQueryCache,
  extractProjectDetailTitle,
  findLiveQueryClient,
} from "./projects_grid_cache";
import {
  clearProjectStore,
  currentProjectStore,
  findProjectStoreInView,
  isCurrent,
  projectInRoute,
  projectStore,
  resolveAsyncMutator,
  serializeStoreMutation,
} from "./project_store";
import type { ProjectStore } from "./project_store";
import { runtimeState } from "./state";
import type { StoreProbeCheck } from "./types";

/** Maximum wait in milliseconds for initial project metadata queries to settle. */
const METADATA_SETTLE_TIMEOUT_MS = 8_000;

/** Polling interval in milliseconds while waiting on project metadata queries. */
const METADATA_POLL_MS = 80;

/** Confirmation timeout in milliseconds after dispatching `set_project_title`. */
const TITLE_CONFIRM_TIMEOUT_MS = 6_000;

/** Request payload accepted by `projectMetadataOp`. */
export interface ProjectMetadataRequest {
  /** Action name (`"set_title"`). */
  action: string;
  /** Desired project title for `"set_title"`. */
  title?: string | null;
}

/** Strips `"Google Flow - "` wrappers and generic `"Google Flow"` titles from `document.title`. */
export function cleanFlowDocumentTitle(raw: string | null | undefined): string | null {
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed) return null;
  if (/^google\s+flow\s*[-–|:—]\s*ai\s+creative\s+studio\b/i.test(trimmed)) {
    return null;
  }
  const stripped = trimmed
    .replace(/^google\s+flow\s*[-–|:—]\s*/i, "")
    .replace(/\s*[-–|:—]\s*google\s+flow$/i, "")
    .trim();
  if (!stripped || /^google\s+flow$/i.test(stripped)) {
    return null;
  }
  return stripped;
}

/** Checks the project metadata service, mutator, and title signal for `probeStore`. */
export function projectMetadataChecks(buildLabel: string | null): StoreProbeCheck[] {
  const format = frontendBuild(buildLabel)?.projectMetadata;
  if (!format) return [];
  const namespace = readOwn(window, "default_AiSandboxAngularFrontend");
  const serviceClass = readOwn(namespace, format.metadataServiceClass);
  const pid = projectInRoute();
  const store = pid ? currentProjectStore(pid) : null;
  const metadataService = store ? readOwn(store.service, format.metadataService) : null;
  const mutator = store
    ? resolveAsyncMutator(store.service, readOwn(store.service, format.metadataMutator))
    : null;
  const dispatcher = readOwn(metadataService, format.metadataDispatcher);
  const titleSignal = store ? readOwn(store.service, format.titleSignal) : null;
  return [
    {
      name: "metadata_service",
      ok: typeof serviceClass === "function" && typeof dispatcher === "function",
      detail: typeof dispatcher === "function" ? "present" : "missing",
    },
    {
      name: "metadata_mutator",
      ok: typeof mutator === "function" || typeof dispatcher === "function",
      detail: typeof mutator === "function" ? "present" : "missing",
    },
    {
      name: "project_title_signal",
      ok: typeof titleSignal === "function",
      detail: typeof titleSignal === "function" ? "present" : "missing",
    },
  ];
}

/** Resolves the active `ProjectStore` for `projectId` from bound state or captured `LView`s. */
function resolveStoreForProject(projectId: string | null): ProjectStore | null {
  if (!projectId) return null;
  const direct = currentProjectStore(projectId);
  if (direct) return direct;
  const seen = new Set<object>();
  for (const view of runtimeState.ngLViewMap?.values() ?? []) {
    const hits = findProjectStoreInView(view, projectId, seen);
    if (hits.length > 0) return hits[0];
  }
  return null;
}

/** Resolves the shared `QueryClient` from `store` or captured Angular views. */
function findSharedQueryClient(store: ProjectStore | null): QueryClient | undefined {
  if (store) {
    const tilesClient = asQueryClient(
      readOwn(readOwn(store.service, store.format.tilesService), store.format.queryClient),
    );
    if (tilesClient) return tilesClient;
    const metaFormat = activeProjectMetadataFormat();
    if (metaFormat) {
      const metaService = readOwn(store.service, metaFormat.metadataService);
      const metaClient = asQueryClient(readOwn(metaService, store.format.queryClient));
      if (metaClient) return metaClient;
    }
  }
  return findLiveQueryClient();
}

/** Builds the candidate `QueryClient` keys for `projectId`. */
function buildCandidateProjectKeys(
  projectId: string,
  format: ProjectMetadataFormat | undefined,
): unknown[][] {
  const keys: unknown[][] = [
    ["PROJECT", projectId],
    ["PROJECT_DETAILS", projectId],
  ];
  if (format?.projectKey) {
    const namespace = readOwn(window, "default_AiSandboxAngularFrontend");
    const keyFn = readOwn(namespace, format.projectKey);
    if (typeof keyFn === "function") {
      try {
        const built: unknown = keyFn(projectId);
        if (Array.isArray(built)) keys.unshift(built);
      } catch {
        // Ignore key builder error and inspect standard keys.
      }
    }
  }
  return keys;
}

/** Reads the title for `projectId` from `QueryClient` (`PROJECT`, `PROJECT_DETAILS`, or grid caches). */
function readTitleFromQueryClient(
  client: QueryClient | undefined,
  projectId: string,
  format: ProjectMetadataFormat | undefined,
): string | null {
  const cache = client?.queryCache;
  if (!cache) return null;

  for (const queryKey of buildCandidateProjectKeys(projectId, format)) {
    const direct = typeof client?.ha === "function" ? client.ha(queryKey) : undefined;
    const fromDirect = extractProjectDetailTitle(direct, format);
    if (fromDirect !== null) return fromDirect;

    const query = cache.find?.({ queryKey, exact: true });
    const fromFind = extractProjectDetailTitle(readOwn(query?.state, "data"), format);
    if (fromFind !== null) return fromFind;
  }

  if (!format) return null;
  const cached = collectProjectsFromQueryCache(client, format);
  return cached.items.get(projectId)?.title ?? null;
}

/** Reads the authoritative project title from `ProjectStore`, `QueryClient`, or cleaned `document.title`. */
export function readProjectTitle(projectId: string | null): string | null {
  const format = activeProjectMetadataFormat();
  const store = resolveStoreForProject(projectId);
  if (store && format) {
    const rawSignalTitle = callGetter(store.service, format.titleSignal);
    if (typeof rawSignalTitle === "string" && rawSignalTitle.trim()) {
      return rawSignalTitle.trim();
    }
  }
  const client = findSharedQueryClient(store);
  if (projectId) {
    const cachedTitle = readTitleFromQueryClient(client, projectId, format);
    if (cachedTitle !== null) return cachedTitle;
  }
  const onSubroute = /\/project\/[^/?#]+\/[^/?#]+/.test(location.pathname || "");
  if (onSubroute && store && format) {
    const querySignal = readOwn(store.service, format.metadataQuery);
    if (callGetter(querySignal, "data") !== undefined) {
      return null;
    }
  }
  return cleanFlowDocumentTitle(document.title);
}

/** Waits for the store's `PROJECT` metadata query to populate initial data before mutating. */
async function ensureProjectMetadataLoaded(
  store: ProjectStore,
  format: ProjectMetadataFormat,
): Promise<void> {
  const querySignal = readOwn(store.service, format.metadataQuery);
  const client = findSharedQueryClient(store);
  const projectKeys = buildCandidateProjectKeys(store.projectId, format).filter(
    (key) => key[0] !== "PROJECT_DETAILS",
  );
  const hasMetadata = (): boolean => {
    if (callGetter(querySignal, "data") !== undefined) return true;
    for (const queryKey of projectKeys) {
      if (client?.ha?.(queryKey) !== undefined) return true;
      const query = client?.queryCache?.find?.({ queryKey, exact: true });
      if (readOwn(query?.state, "data") !== undefined) return true;
    }
    return false;
  };
  if (hasMetadata()) return;

  const refetch = readOwn(querySignal, "refetch");
  if (typeof refetch === "function" && !callBool(querySignal, "isFetching")) {
    void Promise.resolve(refetch.call(querySignal)).catch(() => null);
  }
  const deadline = Date.now() + METADATA_SETTLE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (currentProjectStore(store.projectId) !== store || !isCurrent(store)) {
      clearProjectStore();
      throw new Error("project_store_changed");
    }
    if (hasMetadata()) return;
    if (callBool(querySignal, "isError") && !callBool(querySignal, "isFetching")) {
      throw new Error("project_metadata_load_failed");
    }
    await delay(METADATA_POLL_MS);
  }
  if (hasMetadata()) return;
  throw new Error("project_metadata_not_loaded");
}

/** Runs `projectMetadataOp` (`set_title`) in the pinned `ProjectStore` session. */
export async function projectMetadataOp(
  projectId: string,
  session: string,
  req: ProjectMetadataRequest,
): Promise<unknown> {
  const label = readBuildLabel();
  const build = frontendBuild(label);
  if (!build) {
    return { ok: false, error: "unsupported_front_end", build: label };
  }
  const store = projectStore(projectId, session);
  if (!store) {
    return { ok: false, error: "project_changed" };
  }
  const format = build.projectMetadata;
  if (!format) {
    return { ok: false, error: "legacy_project_title", build: label };
  }

  const action = String(req?.action || "").toLowerCase();
  if (action !== "set_title") {
    return { ok: false, error: `unknown_project_metadata_action:${action}` };
  }
  const desired = String(req?.title ?? "").trim();
  if (!desired) {
    return { ok: false, error: "empty_title" };
  }

  let writeStarted = false;
  try {
    await serializeStoreMutation(async () => {
      if (!activeProjectStoreFormat()) {
        clearProjectStore();
        throw new Error("unsupported_front_end");
      }
      if (currentProjectStore(store.projectId) !== store || !isCurrent(store)) {
        clearProjectStore();
        throw new Error("project_store_changed");
      }
      await ensureProjectMetadataLoaded(store, format);
      const payload = withMutationAliases({
        type: "set_project_title",
        [format.titleField]: desired,
      });
      const mutator = resolveAsyncMutator(
        store.service,
        readOwn(store.service, format.metadataMutator),
      );
      if (mutator) {
        writeStarted = true;
        await mutator(payload);
        return;
      }
      const metadataService = readOwn(store.service, format.metadataService);
      const dispatcher = readOwn(metadataService, format.metadataDispatcher);
      if (typeof dispatcher === "function") {
        writeStarted = true;
        await dispatcher.call(metadataService, store.projectId, payload);
        const querySignal = readOwn(store.service, format.metadataQuery);
        const refetch = readOwn(querySignal, "refetch");
        if (typeof refetch === "function") {
          await Promise.resolve(refetch.call(querySignal)).catch(() => null);
        }
        return;
      }
      throw new Error("metadata_mutator_missing");
    });
  } catch (err) {
    if (!writeStarted) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
    throw err;
  }

  const matchesDesired = (): boolean => {
    const signalVal = callGetter(store.service, format.titleSignal);
    if (typeof signalVal === "string" && signalVal.trim() === desired) return true;
    return readTitleFromQueryClient(findSharedQueryClient(store), projectId, format) === desired;
  };

  const deadline = Date.now() + TITLE_CONFIRM_TIMEOUT_MS;
  while (Date.now() < deadline && projectStore(projectId, session) === store && isCurrent(store)) {
    const mutating = callBool(readOwn(store.service, format.metadataMutator), "isPending");
    if (!mutating && matchesDesired()) {
      await delay(120);
      if (matchesDesired()) {
        return { ok: true, confirmed: true, project_id: projectId, title: desired };
      }
    }
    await delay(METADATA_POLL_MS);
  }
  return { ok: false, error: "project_title_not_confirmed" };
}
