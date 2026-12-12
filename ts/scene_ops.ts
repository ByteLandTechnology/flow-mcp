// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Create Google Flow scenes and append workflow clips via bound store state.

import { createScene } from "./angular";
import { delay, findMediaContainer, isTrashedTile, legacyTile } from "./dom";
import { activeProjectStoreFormat, readBuildLabel } from "./frontend_builds";
import {
  activeProjectStore,
  beginProjectMutation,
  clearProjectStore,
  currentProjectStore,
  fetchProjectStore,
  projectMutationPending,
  projectsToRefresh,
  refreshAfterUnknown,
  refreshProjectStore,
} from "./project_store";
import { sceneContents, splitSceneClipId } from "./scene_tiles";
import { clearStore, runtimeState } from "./state";
import type { FlowTile, SceneClipItem, SceneOpRequest } from "./types";

/** Number of reads that confirm a scene change after the callback times out. */
const SCENE_CONFIRM_ATTEMPTS = 8;
/** Time between two confirmation reads. */
const SCENE_CONFIRM_INTERVAL_MS = 1_000;
/** Maximum time in milliseconds to wait for a scene clip addition callback. Flow can need 12 seconds or more. */
const SCENE_ADD_CLIPS_TIMEOUT_MS = 45_000;

/** Store errors thrown before a mutation leaves the browser. */
const PRE_SUBMIT_ERRORS = new Set([
  "unsupported_front_end",
  "project_store_changed",
  "store_mutate_missing",
]);

/** Recorded identifiers of one clip in a scene. */
interface ClipIdentity {
  /** Workflow identifier on the clip. */
  workflowId: string | null;
  /** Primary media identifier on the clip. */
  primaryMediaId: string | null;
}

/** Expected identifiers of one clip requested in `create` or `add_clips`. */
interface ExpectedClip {
  /** Source asset ID passed by the caller. */
  assetId: string;
  /** Resolved workflow ID sent to Flow. */
  workflowId: string;
  /** Source primary media ID when known. */
  primaryMediaId: string | null;
}

/** Outcome of waiting for a submitted `add_clips` mutation and its callback. */
type AddClipsWaitOutcome =
  | { kind: "settled" }
  | { kind: "timeout" }
  | { kind: "rejected"; error: string; preSubmit: boolean };

/** Extracts the workflow and primary media IDs from a scene clip item. */
function readClipIdentity(clip: SceneClipItem | undefined): ClipIdentity {
  const wf = clip?.workflowId;
  const media = clip?.primaryMediaId;
  return {
    workflowId: wf == null || wf === "" ? null : String(wf),
    primaryMediaId: media == null || media === "" ? null : String(media),
  };
}

/** Reads the primary media ID of a source project tile when present. */
function sourcePrimaryMediaId(rawTile: FlowTile | undefined): string | null {
  const tile = legacyTile(rawTile);
  const raw =
    tile?.primaryMediaId ??
    (rawTile ? findMediaContainer(rawTile)?.[1].id : undefined) ??
    null;
  return raw == null || raw === "" ? null : String(raw);
}

/** Returns true when `tile` exists in the store and cannot act as a target scene. */
function isInvalidSceneTile(tile: FlowTile | undefined): boolean {
  return Boolean(
    tile &&
      (isTrashedTile(tile) ||
        tile.isPending === true ||
        (typeof tile.type === "string" && tile.type.toUpperCase() !== "SCENE")),
  );
}

/** Finds a live, non-trashed scene tile in `tiles` by ID. */
function findLiveSceneTile(
  tiles: Map<string, FlowTile> | null | undefined,
  sceneId: string,
): FlowTile | null {
  if (!(tiles instanceof Map)) return null;
  const candidate = tiles.get(sceneId);
  if (
    candidate &&
    !isTrashedTile(candidate) &&
    !candidate.isPending &&
    String(candidate.type ?? "SCENE").toUpperCase() === "SCENE"
  ) {
    return candidate;
  }
  for (const [id, tile] of tiles.entries()) {
    if (
      String(tile?.id ?? id) === sceneId &&
      !isTrashedTile(tile) &&
      !tile?.isPending &&
      String(tile?.type ?? "").toUpperCase() === "SCENE"
    ) {
      return tile;
    }
  }
  return null;
}

/** Returns true when `actual` matches a recorded pre-submission clip `prior`. */
function clipMatchesPrior(actual: ClipIdentity, prior: ClipIdentity): boolean {
  if (prior.workflowId !== null && actual.workflowId !== null) {
    return actual.workflowId === prior.workflowId;
  }
  if (prior.workflowId !== null && actual.workflowId === prior.workflowId) {
    return true;
  }
  return (
    prior.primaryMediaId !== null &&
    actual.primaryMediaId === prior.primaryMediaId
  );
}

/** Returns true when `actual` matches a requested clip `expected`. */
function clipMatchesExpected(actual: ClipIdentity, expected: ExpectedClip): boolean {
  if (
    actual.workflowId !== null &&
    (actual.workflowId === expected.workflowId ||
      actual.workflowId === expected.assetId)
  ) {
    return true;
  }
  return (
    expected.primaryMediaId !== null &&
    actual.primaryMediaId === expected.primaryMediaId
  );
}

/** Checks whether `afterScene` holds all `before` and `expected` clips in the intended order and count. */
function sceneClipsConfirmed(
  before: ClipIdentity[],
  afterScene: FlowTile,
  expected: ExpectedClip[],
  position: number | null | undefined,
): boolean {
  const after = sceneContents(afterScene).clips.map(readClipIdentity);
  if (after.length !== before.length + expected.length) return false;

  const insertAt =
    typeof position === "number" && Number.isFinite(position)
      ? Math.max(0, Math.min(Math.trunc(position), before.length))
      : before.length;
  return (
    before.slice(0, insertAt).every((b, i) => clipMatchesPrior(after[i], b)) &&
    expected.every((exp, i) => clipMatchesExpected(after[insertAt + i], exp)) &&
    before
      .slice(insertAt)
      .every((b, i) => clipMatchesPrior(after[insertAt + expected.length + i], b))
  );
}

/** Counts occurrences of each workflow ID in `workflowIds`. */
function countWorkflows(workflowIds: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const wfId of workflowIds) {
    counts.set(wfId, (counts.get(wfId) ?? 0) + 1);
  }
  return counts;
}

/** Checks that `tile` is a settled `SCENE` tile whose active clips include `expectedCounts`. */
function sceneClipsContain(
  tile: FlowTile | undefined,
  minLength: number,
  expectedCounts: ReadonlyMap<string, number>,
  expectedSlice?: { start: number; workflows: readonly string[] },
): boolean {
  if (!tile || isTrashedTile(tile) || tile.isPending === true) return false;
  if (String(tile.type ?? "").toUpperCase() !== "SCENE") return false;
  const clipWorkflows = sceneContents(tile)
    .clips.map((clip) => String(clip?.workflowId ?? "").trim())
    .filter(Boolean);
  if (clipWorkflows.length < minLength) return false;
  const actualCounts = countWorkflows(clipWorkflows);
  for (const [wfId, needed] of expectedCounts.entries()) {
    if ((actualCounts.get(wfId) ?? 0) < needed) return false;
  }
  if (expectedSlice && clipWorkflows.length === minLength) {
    const { start, workflows } = expectedSlice;
    for (let i = 0; i < workflows.length; i += 1) {
      if (clipWorkflows[start + i] !== workflows[i]) return false;
    }
  }
  return true;
}

/** Resolves one requested asset or `<sceneId>:<wfId>` ID to verified clip metadata. */
function resolveClipTarget(
  tiles: Map<string, FlowTile>,
  rawId: string,
): { ok: true; clip: ExpectedClip } | { ok: false; error: string } {
  const clipRef = !tiles.has(rawId) ? splitSceneClipId(rawId) : null;
  const lookupKey = clipRef ? clipRef.workflowId : rawId;
  let sourceSceneClip: SceneClipItem | undefined;
  if (clipRef) {
    const sourceScene = findLiveSceneTile(tiles, clipRef.sceneId);
    if (!sourceScene) {
      return { ok: false, error: `asset_not_found:${rawId}` };
    }
    const clips = sceneContents(sourceScene).clips;
    for (let i = clips.length - 1; i >= 0; i -= 1) {
      if (String(clips[i]?.workflowId ?? "") === lookupKey) {
        sourceSceneClip = clips[i];
        break;
      }
    }
    if (!sourceSceneClip) {
      return { ok: false, error: `asset_not_found:${rawId}` };
    }
  }

  let matched = tiles.get(lookupKey);
  if (!matched || isTrashedTile(matched)) {
    matched = undefined;
    for (const candidate of tiles.values()) {
      if (
        candidate &&
        !isTrashedTile(candidate) &&
        (String(candidate.workflowId ?? "") === lookupKey ||
          String(candidate.id ?? "") === lookupKey)
      ) {
        matched = candidate;
        break;
      }
    }
  }

  if (!matched || isTrashedTile(matched)) {
    if (sourceSceneClip) {
      return {
        ok: true,
        clip: {
          assetId: rawId,
          workflowId: lookupKey,
          primaryMediaId: readClipIdentity(sourceSceneClip).primaryMediaId,
        },
      };
    }
    return { ok: false, error: `asset_not_found:${rawId}` };
  }

  const tileType = String(matched.type ?? "").toUpperCase();
  if (tileType !== "VIDEO") {
    return { ok: false, error: `asset_not_video:${rawId}:${tileType || "UNKNOWN"}` };
  }
  if (matched.isPending === true) {
    return { ok: false, error: `video_asset_pending:${rawId}` };
  }
  const wfId = String(matched.workflowId || matched.id || "").trim();
  if (!wfId) {
    return { ok: false, error: `video_workflow_id_missing:${rawId}` };
  }
  return {
    ok: true,
    clip: {
      assetId: rawId,
      workflowId: wfId,
      primaryMediaId:
        (sourceSceneClip ? readClipIdentity(sourceSceneClip).primaryMediaId : null) ??
        sourcePrimaryMediaId(matched),
    },
  };
}

/** Validates that every ID in `assetIds` resolves to a live `VIDEO` workflow clip. */
function resolveVerifiedVideoClips(
  tiles: Map<string, FlowTile>,
  assetIds: readonly string[],
): { ok: true; clips: ExpectedClip[] } | { ok: false; error: string } {
  const clips: ExpectedClip[] = [];
  for (const raw of assetIds) {
    const trimmed = String(raw ?? "").trim();
    if (!trimmed) {
      return { ok: false, error: "empty_asset_id" };
    }
    const resolved = resolveClipTarget(tiles, trimmed);
    if (!resolved.ok) return resolved;
    clips.push(resolved.clip);
  }
  return { ok: true, clips };
}

/** Creates a scene or adds workflow clips to an existing scene. */
export async function sceneOp(req: SceneOpRequest): Promise<unknown> {
  const build = readBuildLabel();
  if (!activeProjectStoreFormat()) {
    clearProjectStore();
    return { ok: false, error: "unsupported_front_end", build };
  }
  const helper = runtimeState.store;
  if (!helper || !helper.isCurrent()) {
    if (helper) clearStore();
    return { ok: false, error: "store_not_bound" };
  }
  if (!helper.isReady()) {
    return { ok: false, error: "store_loading" };
  }
  const getMap = (): Map<string, FlowTile> | null | undefined => helper.getTileMap();
  let tileMap = getMap();
  if (!(tileMap instanceof Map) || !helper.mutate) {
    return { ok: false, error: "store_not_bound" };
  }

  const action = String(req?.action || "").toLowerCase();

  if (action === "create") {
    if (projectMutationPending) {
      return { ok: false, error: "project_mutation_pending" };
    }
    const projectId = helper.projectId;
    const store = (projectId ? currentProjectStore(projectId) : null) ?? activeProjectStore();
    if (projectId && projectsToRefresh.has(projectId)) {
      const refreshed = store ? await refreshAfterUnknown(store) : null;
      if (!refreshed) {
        return { ok: false, error: "project_refresh_failed", project_id: projectId };
      }
      tileMap = refreshed;
    }
    const assetIds = Array.isArray(req?.asset_ids)
      ? req.asset_ids.map(String)
      : [];
    const resolved = resolveVerifiedVideoClips(tileMap, assetIds);
    if (!resolved.ok) return resolved;
    const workflowIds = resolved.clips.map((clip) => clip.workflowId);

    const created = await createScene(helper, getMap, workflowIds);
    if (!created?.ok || !created.id) {
      return created || { ok: false, error: "created_scene_id_not_found" };
    }

    const expectedCounts = countWorkflows(workflowIds);
    let confirmed = false;
    let sawLiveTiles = false;
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const fetched = store
        ? await refreshProjectStore(store).catch(() => null)
        : null;
      if (fetched instanceof Map) sawLiveTiles = true;
      const freshTiles = fetched ?? getMap();
      if (freshTiles instanceof Map && freshTiles.has(created.id)) {
        sawLiveTiles = true;
        if (
          sceneClipsContain(freshTiles.get(created.id), workflowIds.length, expectedCounts, {
            start: 0,
            workflows: workflowIds,
          })
        ) {
          confirmed = true;
          break;
        }
      } else if (!sawLiveTiles && attempt >= 1) {
        confirmed = true;
        break;
      }
      await delay(250);
    }
    if (!confirmed) {
      return { ok: false, error: "created_scene_clips_not_confirmed" };
    }

    if (req?.name && helper.rename) {
      try {
        await helper.rename(created.id, String(req.name));
        await delay(400);
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : String(err ?? "scene_rename_failed"),
        };
      }
    }
    return {
      ok: true,
      id: created.id,
      name: req?.name ? String(req.name) : null,
    };
  }

  if (action === "prepare_add_clips") {
    const sceneId = String(req?.scene_id || "").trim();
    const assetIds = Array.isArray(req?.asset_ids)
      ? req.asset_ids.map((id) => String(id).trim()).filter(Boolean)
      : [];
    if (!sceneId || !assetIds.length) {
      return { ok: false, error: "scene_id_and_asset_ids_required" };
    }
    if (projectMutationPending) {
      return { ok: false, error: "project_mutation_pending" };
    }
    const projectId = helper.projectId;
    const store = (projectId ? currentProjectStore(projectId) : null) ?? activeProjectStore();
    if (projectId && projectsToRefresh.has(projectId)) {
      const refreshed = store ? await refreshAfterUnknown(store) : null;
      if (!refreshed) {
        return { ok: false, error: "project_refresh_failed", project_id: projectId };
      }
      tileMap = refreshed;
    } else if (store && !findLiveSceneTile(tileMap, sceneId) && !isInvalidSceneTile(tileMap.get(sceneId))) {
      const refreshed = await fetchProjectStore(store);
      if (refreshed) tileMap = refreshed;
    }
    if (isInvalidSceneTile(tileMap.get(sceneId)) || !findLiveSceneTile(tileMap, sceneId)) {
      return { ok: false, error: "scene_not_found", scene_id: sceneId };
    }
    const resolved = resolveVerifiedVideoClips(tileMap, assetIds);
    if (!resolved.ok) return resolved;
    return { ok: true, project_id: projectId };
  }

  if (action === "add_clips") {
    const sceneId = String(req?.scene_id || "").trim();
    const assetIds = Array.isArray(req?.asset_ids)
      ? req.asset_ids.map((id) => String(id).trim()).filter(Boolean)
      : [];
    if (!sceneId || !assetIds.length) {
      return { ok: false, error: "scene_id_and_asset_ids_required" };
    }
    if (projectMutationPending) {
      return { ok: false, error: "project_mutation_pending" };
    }
    const projectId = helper.projectId;
    const store = (projectId ? currentProjectStore(projectId) : null) ?? activeProjectStore();
    const mutation = beginProjectMutation();
    let baseline: ClipIdentity[];
    let expectedClips: ExpectedClip[];
    try {
      if (projectId && projectsToRefresh.has(projectId)) {
        const refreshed = store ? await refreshAfterUnknown(store) : null;
        if (!refreshed) {
          mutation.finish();
          return { ok: false, error: "project_refresh_failed", project_id: projectId };
        }
        tileMap = refreshed;
      } else if (store && !findLiveSceneTile(tileMap, sceneId) && !isInvalidSceneTile(tileMap.get(sceneId))) {
        const refreshed = await fetchProjectStore(store);
        if (refreshed) tileMap = refreshed;
      }
      const beforeScene = findLiveSceneTile(tileMap, sceneId);
      if (isInvalidSceneTile(tileMap.get(sceneId)) || !beforeScene) {
        mutation.finish();
        return { ok: false, error: "scene_not_found", scene_id: sceneId };
      }
      const resolved = resolveVerifiedVideoClips(tileMap, assetIds);
      if (!resolved.ok) {
        mutation.finish();
        return resolved;
      }
      baseline = sceneContents(beforeScene).clips.map(readClipIdentity);
      expectedClips = resolved.clips;
    } catch (err) {
      mutation.finish();
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err ?? "project_refresh_failed"),
      };
    }
    const workflowIds = expectedClips.map((clip) => clip.workflowId);

    let callbackErr: unknown = null;
    let resolveSettled: () => void = () => {};
    let rejectSettled: (err: unknown) => void = () => {};
    const settledPromise = new Promise<void>((resolve, reject) => {
      resolveSettled = resolve;
      rejectSettled = reject;
    });
    const completion = {
      resolve: () => {
        if (callbackErr === null) {
          resolveSettled();
        }
      },
      reject: (err: unknown) => {
        callbackErr ??= err;
        rejectSettled(callbackErr);
      },
    };

    if (projectId) projectsToRefresh.add(projectId);
    let mutateSettled = false;
    let releaseOnMutateSettle = false;
    let lateError: string | null = null;
    const payload = mutation.attach({
      type: "add_workflows_to_scene",
      Lc: sceneId,
      Ic: sceneId,
      rg: workflowIds,
      YWa: workflowIds,
      position: typeof req.position === "number" ? req.position : undefined,
      Mh: undefined,
      Eh: undefined,
      Be: completion,
      De: completion,
      ve: completion,
    });
    const mutatePromise = Promise.resolve().then(() => helper.mutate(payload));
    void mutatePromise.then(
      () => {
        mutateSettled = true;
        completion.resolve();
        if (releaseOnMutateSettle) {
          mutation.finish();
        }
      },
      (err: unknown) => {
        mutateSettled = true;
        const message =
          err instanceof Error ? err.message : String(err ?? "add_workflows_failed");
        if (message === "mutation_timeout") {
          rejectSettled(new Error("mutation_timeout"));
        } else {
          lateError ??= message;
          completion.reject(err);
        }
        if (releaseOnMutateSettle) {
          mutation.finish();
        }
      },
    );
    void settledPromise.then(
      () => undefined,
      (err: unknown) => {
        const message =
          err instanceof Error ? err.message : String(err ?? "add_workflows_failed");
        if (message !== "mutation_timeout") {
          lateError ??= message;
        }
      },
    );

    try {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const outcome: AddClipsWaitOutcome = await Promise.race([
        settledPromise.then(
          (): AddClipsWaitOutcome => ({ kind: "settled" }),
          (err: unknown): AddClipsWaitOutcome => {
            const message =
              err instanceof Error ? err.message : String(err ?? "add_workflows_failed");
            if (message === "mutation_timeout") {
              return { kind: "timeout" };
            }
            return {
              kind: "rejected",
              error: message,
              preSubmit: PRE_SUBMIT_ERRORS.has(message),
            };
          },
        ),
        new Promise<AddClipsWaitOutcome>((resolve) => {
          timer = setTimeout(() => {
            resolve({ kind: "timeout" });
          }, SCENE_ADD_CLIPS_TIMEOUT_MS);
        }),
      ]).finally(() => {
        if (timer !== undefined) clearTimeout(timer);
      });

      if (outcome.kind === "rejected") {
        if (mutateSettled) {
          mutation.finish();
        } else {
          releaseOnMutateSettle = true;
        }
        if (outcome.preSubmit && projectId) {
          projectsToRefresh.delete(projectId);
        }
        return { ok: false, error: outcome.error };
      }

      if (outcome.kind === "timeout") {
        let confirmed = false;
        for (let attempt = 0; attempt < SCENE_CONFIRM_ATTEMPTS && !confirmed; attempt += 1) {
          if (attempt > 0) await delay(SCENE_CONFIRM_INTERVAL_MS);
          const freshTiles = store ? await fetchProjectStore(store) : null;
          const afterScene = findLiveSceneTile(freshTiles, sceneId);
          confirmed =
            afterScene !== null &&
            sceneClipsConfirmed(baseline, afterScene, expectedClips, req.position);
          if (lateError !== null) break;
        }
        if (confirmed) {
          mutation.finish();
          if (projectId) projectsToRefresh.delete(projectId);
          return {
            ok: true,
            scene_id: sceneId,
            added: assetIds.length,
            confirmed: true,
          };
        }
        if (lateError !== null) {
          if (mutateSettled) {
            mutation.finish();
          } else {
            releaseOnMutateSettle = true;
          }
          return { ok: false, error: lateError };
        }
        if (mutateSettled) {
          mutation.finish();
        } else {
          releaseOnMutateSettle = true;
        }
        return {
          ok: false,
          error: "outcome_unknown",
          project_id: projectId,
          stage: "add_clips",
          scene_id: sceneId,
          asset_ids: assetIds,
        };
      }

      if (store) {
        await fetchProjectStore(store);
      }
      mutation.finish();
      if (projectId) projectsToRefresh.delete(projectId);
      await delay(400);
      return { ok: true, scene_id: sceneId, added: assetIds.length };
    } catch (err) {
      if (mutateSettled) {
        mutation.finish();
      } else {
        releaseOnMutateSettle = true;
      }
      return {
        ok: false,
        error: "outcome_unknown",
        detail: err instanceof Error ? err.message : String(err),
        project_id: projectId,
        stage: "add_clips",
        scene_id: sceneId,
        asset_ids: assetIds,
      };
    }
  }

  return { ok: false, error: `unknown_scene_action:${action}` };
}
