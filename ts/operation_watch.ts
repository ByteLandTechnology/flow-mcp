// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Watches one submitted Flow operation and tells its state to the Rust program.
//
// The Rust program calls `operationBegin` just before the submit click, then calls
// `operationStatus` until the state is `done` or `failed`, then calls `operationEnd`.
// All knowledge about the Flow page (requests, answers, notices, tiles) stays here, so a
// new runtime package can change it without a new `flow-mcp` release.
//
// Safety rule: `failed` with `confirmed: true` needs proof from Flow. A missing signal is
// never proof. Failure proof also counts only when no tile or accepted answer shows that
// Flow started the work, and only after it stays true for a short time.

import { characterMediaOp } from "./character_media";
import {
  isGenerationRequest,
  isRecaptchaReport,
  readGenerationAnswer,
  redact,
  type GenerationAnswer,
} from "./generation_rpc";
import { setNetworkListener, type NetworkRecord } from "./network_watch";
import { noticeFailure, startNoticeWatch, type NoticeWatch } from "./notice_watch";
import { readStoreSnapshot } from "./read_store_snapshot";
import type { CharacterMediaOpRequest, SnapshotAssetItem } from "./types";
import { videoOp } from "./video_ops";

/** Version of the result shape of `operationStatus`. */
export const OPERATION_SCHEMA = 1;

/** Milliseconds that failure proof must stay without progress before the watch fails. */
const CONFIRM_MS = 6000;

/** Milliseconds to wait for the rest of a batch after the first output is ready. */
const BATCH_GRACE_MS = 15000;

/** Milliseconds after which an operation that nobody ended is removed. */
const STALE_MS = 30 * 60 * 1000;

/** Operation kinds that this runtime can watch. */
const KINDS = ["generate", "edit", "extend", "character_look", "character_upload"] as const;

/** Operation kind. */
type OperationKind = (typeof KINDS)[number];

/** Request of `operationBegin`. */
export interface OperationRequest {
  /** Operation kind. */
  kind: string;
  /** Number of outputs that the operation makes (generate). */
  expected_count?: number;
  /** Project of the submit page. */
  project_id?: string | null;
  /** Asset IDs that existed before the job. The runtime adds the IDs that it sees. */
  before_ids?: string[];
  /** Existing tile that an edit replaces. */
  watch?: { id: string; primary_media_id?: string | null; url?: string | null } | null;
  /** `characterMediaOp` check request for the character kinds. */
  check?: CharacterMediaOpRequest;
}

/** Result of `operationStatus`. */
export interface OperationStatus {
  /** Result shape version. */
  schema: number;
  /** `pending`, `done`, or `failed`. */
  state: "pending" | "done" | "failed";
  /** For `failed`: true only when Flow gave proof that it did not do the work. */
  confirmed?: boolean;
  /** Stable error code for `failed`. */
  code?: string;
  /** Message for the caller for `failed`. */
  message?: string;
  /** Output tile IDs for `done`. */
  asset_ids?: string[];
  /** Kind-specific output for `done`, for example character media. */
  result?: unknown;
  /** Short progress text. */
  progress?: string;
  /** Diagnostics without tokens for a timeout message. */
  summary?: string;
  /** Next poll interval in milliseconds. */
  poll_ms?: number;
}

/** Fields of a tile before the job. */
interface TileBaseline {
  /** Primary media ID. */
  primary_media_id: string | null;
  /** Media URL. */
  url: string | null;
  /** Media status. */
  media_status: string | null;
  /** Media error. */
  media_error: string | null;
}

/** State of one watched operation. */
interface Operation {
  /** Kind. */
  kind: OperationKind;
  /** Start time from `performance.now()`. */
  started: number;
  /** Request. */
  req: OperationRequest;
  /** Tiles before the job. */
  baseline: Map<string, TileBaseline>;
  /** Notice watch. */
  notices: NoticeWatch;
  /** Answers of generation requests. */
  answers: { answer: GenerationAnswer; status: number; at_ms: number }[];
  /** True after a reCAPTCHA failure report. */
  recaptcha: boolean;
  /** Time when failure proof was first seen without progress, or null. */
  failingSince: number | null;
  /** Time when the first output was ready, or null. */
  firstReady: number | null;
  /** Last tile text for diagnostics. */
  tiles: string;
  /** Number of failure tiles in the page at the start. */
  errorTilesAtStart: number;
}

/** Active operations by handle. */
const operations = new Map<string, Operation>();

/** Returns the milliseconds since the start of `op`. */
function elapsed(op: Operation): number {
  return Math.round(performance.now() - op.started);
}

/** Gives a network record to each active operation. */
function onRecord(rec: NetworkRecord): void {
  for (const op of operations.values()) {
    if (isRecaptchaReport(rec.url)) {
      op.recaptcha = true;
    } else if (isGenerationRequest(rec.url, rec.method)) {
      op.answers.push({ answer: readGenerationAnswer(rec), status: rec.status, at_ms: elapsed(op) });
    }
  }
}

/** Sets the network listener of this runtime. */
function listen(): void {
  setNetworkListener({
    wants: (url, method) =>
      operations.size > 0 && (isRecaptchaReport(url) || isGenerationRequest(url, method)),
    record: onRecord,
  });
}

/** Returns the baseline fields of a tile. */
function baselineOf(asset: SnapshotAssetItem): TileBaseline {
  return {
    primary_media_id: asset.primary_media_id,
    url: asset.url,
    media_status: asset.media_status,
    media_error: asset.media_error,
  };
}

/** Returns true when a tile is failed or canceled. */
function isFailed(t: { media_status: string | null; media_error: string | null }): boolean {
  return t.media_status === "failed" || t.media_status === "canceled" || Boolean(t.media_error);
}

/** Media states that mean the output is ready. */
const READY_STATUS = /^(?:success|succeeded|complete|completed)$/;

/** Returns true when an output is ready: it has a URL or a success state. */
function isReady(a: SnapshotAssetItem): boolean {
  return !isFailed(a) && (Boolean(a.url) || READY_STATUS.test(a.media_status ?? ""));
}

/** Starts to watch an operation. Call it just before the submit click. */
export function operationBegin(req: OperationRequest): unknown {
  const kind = KINDS.find((k) => k === req?.kind);
  if (!kind) return { ok: false, error: `unknown_operation_kind ${String(req?.kind)}` };
  const now = performance.now();
  for (const [handle, op] of operations) {
    if (now - op.started > STALE_MS) operationEnd(handle);
  }
  const baseline = new Map<string, TileBaseline>();
  for (const id of req.before_ids ?? []) {
    baseline.set(id, { primary_media_id: null, url: null, media_status: null, media_error: null });
  }
  if (kind === "generate" || kind === "edit" || kind === "extend") {
    // Without a store the IDs from the caller are the baseline.
    const snap = readStoreSnapshot();
    if (snap.ok) for (const asset of snap.assets) baseline.set(asset.id, baselineOf(asset));
    // An extend compares each clip with its state before the job, so it needs the store.
    else if (kind === "extend") return { ok: false, error: `store_unreadable ${snap.error}` };
  }
  listen();
  const handle = `op-${Math.round(now)}-${Math.random().toString(36).slice(2, 8)}`;
  operations.set(handle, {
    kind,
    started: now,
    req,
    baseline,
    notices: startNoticeWatch(),
    answers: [],
    recaptcha: false,
    failingSince: null,
    firstReady: null,
    tiles: "none",
    errorTilesAtStart: errorTiles().length,
  });
  return { ok: true, handle, schema: OPERATION_SCHEMA, poll_ms: pollMs(kind) };
}

/** Stops the watch of an operation. */
export function operationEnd(handle: string): boolean {
  const op = operations.get(handle);
  if (!op) return false;
  op.notices.stop();
  operations.delete(handle);
  return true;
}

/** Returns the poll interval for a kind. */
function pollMs(kind: OperationKind): number {
  if (kind === "character_upload") return 400;
  if (kind === "character_look") return 1000;
  return 1500;
}

/** Returns a one-line diagnostic text without tokens. */
function summary(op: Operation): string {
  const parts: string[] = [`kind=${op.kind}`, `elapsed_ms=${elapsed(op)}`];
  if (op.answers.length === 0) parts.push("generation_request=none");
  for (const a of op.answers.slice(-3)) {
    parts.push(
      `generation_request=http ${a.status} ${a.answer.verdict}` +
        (a.answer.ids.length ? ` ids=${a.answer.ids.length}` : "") +
        (a.answer.error ? ` error=${a.answer.error}` : "") +
        ` at_ms=${a.at_ms}`,
    );
  }
  if (op.recaptcha) parts.push("recaptcha_report=yes");
  parts.push(`tiles=${op.tiles}`);
  parts.push(`error_tiles=${errorTiles().length}/${op.errorTilesAtStart}`);
  const notices = op.notices.entries.map((n) => `"${n.text}"@${n.at_ms}`).join(" ");
  parts.push(`notices=${notices || "none"}`);
  const excerpt = op.answers.at(-1)?.answer.excerpt;
  if (excerpt) parts.push(`answer="${excerpt}"`);
  return redact(parts.join("; "), 1200);
}

/** Selector of the failure tiles that Flow draws in the grid for a job that it did not run. */
const ERROR_TILE_SELECTOR = "flow-error-tile";

/** Returns the visible failure tiles of the page outside the character editor. */
function errorTiles(): Element[] {
  return Array.from(document.querySelectorAll(ERROR_TILE_SELECTOR)).filter(
    (el) => el.getClientRects().length > 0 && !el.closest("flow-character-image-preview"),
  );
}

/** Returns the text of a failure tile that appeared after the start, or null. */
function newErrorTile(op: Operation): string | null {
  // Flow draws the tile only in the page, and a new render keeps the count. So only a
  // higher count than at the start is proof.
  const tiles = errorTiles();
  if (tiles.length <= op.errorTilesAtStart) return null;
  // Icon names (ligature text) and buttons are not part of the message.
  const copy = tiles[0].cloneNode(true) as Element;
  copy
    .querySelectorAll('mat-icon, .material-icons, [class*="material-symbols"], button, [aria-hidden="true"]')
    .forEach((el) => el.remove());
  const text = (copy.textContent ?? "").replace(/\s+/g, " ").trim();
  return text ? text.slice(0, 400) : "Flow shows a failed tile";
}

/** Returns the failure proof of an operation, or null. */
function failureProof(op: Operation): { code: string; message: string } | null {
  const notice = noticeFailure(op.notices.entries);
  if (notice?.code === "account_flagged") {
    return {
      code: "account_flagged",
      message:
        `Flow shows "${notice.text}" and did not start the job. Flow limits this account ` +
        "for unusual activity. Stop all jobs on this account for some time, for example " +
        "30 minutes, before you try again. Do not submit the same request again now.",
    };
  }
  if (op.recaptcha) {
    return {
      code: "recaptcha_blocked",
      message:
        "Google Flow blocked the request because of a reCAPTCHA Enterprise error. Do not " +
        "submit again now. Open Flow in Chrome and check the page.",
    };
  }
  if (notice) {
    return {
      code: notice.code,
      message:
        `Flow did not make the media and shows: "${notice.text}". ` +
        (notice.code === "generation_refused"
          ? "Flow charges no credits for a refused generation. Change the prompt or the reference images. "
          : "") +
        "Do not submit the same request again.",
    };
  }
  const refused = op.answers.find((a) => a.answer.verdict === "refused");
  if (refused && !op.answers.some((a) => a.answer.verdict === "accepted")) {
    return {
      code: "request_refused",
      message:
        `Flow refused the generation request (${refused.answer.error ?? "error"}). ` +
        (refused.answer.excerpt ? `Answer: ${refused.answer.excerpt}. ` : "") +
        "Do not submit the same request again before you check the cause.",
    };
  }
  const tileText = op.kind === "generate" || op.kind === "edit" ? newErrorTile(op) : null;
  if (tileText) {
    return {
      code: "generation_failed",
      message:
        `Flow did not make the media and shows a failed tile: "${tileText}". Do not submit ` +
        "the same request again before you check the cause.",
    };
  }
  return null;
}

/** Returns a `failed` result when failure proof stayed without progress for `CONFIRM_MS`. */
function confirmFailure(op: Operation, progress: boolean): OperationStatus | null {
  const proof = progress ? null : failureProof(op);
  if (!proof) {
    op.failingSince = null;
    return null;
  }
  op.failingSince ??= performance.now();
  if (performance.now() - op.failingSince < CONFIRM_MS) return null;
  return {
    schema: OPERATION_SCHEMA,
    state: "failed",
    confirmed: true,
    ...proof,
    summary: summary(op),
  };
}

/** Returns a `pending` result. */
function pending(op: Operation, progress: string): OperationStatus {
  return {
    schema: OPERATION_SCHEMA,
    state: "pending",
    progress,
    summary: summary(op),
    poll_ms: pollMs(op.kind),
  };
}

/** Returns a `failed` result from a tile or page state. */
function failed(op: Operation, code: string, message: string, confirmed: boolean): OperationStatus {
  return { schema: OPERATION_SCHEMA, state: "failed", confirmed, code, message, summary: summary(op) };
}

/** Returns a `done` result. */
function done(op: Operation, ids: string[], result?: unknown): OperationStatus {
  return { schema: OPERATION_SCHEMA, state: "done", asset_ids: ids, result, summary: summary(op) };
}

/** Evaluates a job that makes or changes tiles (generate, edit). */
function tileStatus(op: Operation): OperationStatus {
  const snap = readStoreSnapshot();
  if (!snap.ok) return pending(op, `waiting for Flow (store: ${snap.error})`);
  const want = op.req.project_id;
  if (want && snap.projectId && want !== snap.projectId) {
    return failed(
      op,
      "project_changed",
      `The page left project ${want} and now shows project ${snap.projectId}. Flow continues ` +
        `the submitted job in project ${want}. Open that project and list its assets to get ` +
        "the outputs. Do not submit the job again.",
      false,
    );
  }
  const accepted = op.answers.flatMap((a) => (a.answer.verdict === "accepted" ? a.answer.ids : []));
  const byId = new Map(snap.assets.map((a) => [a.id, a]));
  // The IDs in the answer are exact. If the page does not show them (for example after a
  // format change), the new tiles since the start are the outputs.
  // An answer can name a tile that existed before (an edit changes its tile in place).
  // Such a tile is an output only after its media changed, and the watched tile of an edit
  // has its own check below.
  const watch = op.req.watch;
  const isOutput = (a: SnapshotAssetItem): boolean => {
    if (watch && a.id === watch.id) return false;
    const prior = op.baseline.get(a.id);
    if (!prior) return true;
    return Boolean(
      a.primary_media_id && prior.primary_media_id && a.primary_media_id !== prior.primary_media_id,
    );
  };
  const known = accepted.flatMap((id) => {
    const a = byId.get(id);
    return a && isOutput(a) ? [a] : [];
  });
  const targets = known.length ? known : snap.assets.filter((a) => !op.baseline.has(a.id) && isOutput(a));
  const watched = watch ? byId.get(watch.id) : undefined;
  op.tiles =
    [...targets, ...(watched ? [watched] : [])]
      .map((a) => `${a.id}:${a.media_status ?? "none"}`)
      .join(",") || "none";

  if (watch && watched) {
    // A change counts only against a known earlier value, so a missing value never
    // makes the old media look new.
    const prior = op.baseline.get(watch.id);
    const priorPmid = watch.primary_media_id || prior?.primary_media_id || null;
    const priorUrl = watch.url || prior?.url || null;
    const newMedia = op.answers.flatMap((a) => a.answer.mediaIds);
    const pmid = watched.primary_media_id;
    const pmidChanged = Boolean(
      pmid && ((priorPmid && pmid !== priorPmid) || newMedia.includes(pmid)),
    );
    // A signed URL can change without new media, so the URL counts only without media IDs.
    const urlChanged = Boolean(
      !pmid && !priorPmid && watched.url && priorUrl && watched.url !== priorUrl,
    );
    if (isReady(watched) && (pmidChanged || urlChanged)) {
      return done(op, [watched.id]);
    }
    if (isFailed(watched) && (pmidChanged || watched.media_error)) {
      return failed(
        op,
        "edit_failed",
        `Flow edit failed on ${watched.id}: ${watched.media_error ?? watched.media_status ?? "failed"}`,
        true,
      );
    }
  }
  const ready = targets.filter(isReady);
  const expected = Math.max(1, op.req.expected_count ?? 1);
  if (ready.length >= expected) return done(op, ready.map((a) => a.id));
  if (ready.length > 0) {
    op.firstReady ??= performance.now();
    if (performance.now() - op.firstReady >= BATCH_GRACE_MS) return done(op, ready.map((a) => a.id));
    return pending(op, `created ${ready.length}/${expected} asset(s), waiting for batch`);
  }
  if (targets.length > 0 && targets.every(isFailed)) {
    const first = targets[0];
    return failed(
      op,
      "generation_failed",
      `Flow generation failed on tile ${first.id}: ${first.media_error ?? first.media_status ?? "failed"}`,
      true,
    );
  }
  // An accepted answer or a tile of the job shows that Flow started the work.
  const progress = targets.length > 0 || accepted.length > 0;
  const failure = confirmFailure(op, progress);
  if (failure) return failure;
  const last = op.answers.at(-1);
  const api = last ? `API HTTP ${last.status}, ` : "";
  return pending(op, `waiting for Flow generation (${api}tiles=${op.tiles})`);
}

/** Evaluates a video extend job in the scene editor. */
async function extendStatus(op: Operation): Promise<OperationStatus> {
  const poll = (await videoOp({ action: "poll_extend" })) as { extending?: boolean } | null;
  const extending = Boolean(poll?.extending);
  const snap = readStoreSnapshot();
  if (!snap.ok) return pending(op, `extending video (store: ${snap.error})`);
  for (const asset of snap.assets) {
    const prior = op.baseline.get(asset.id);
    if (asset.kind === "video" && !isFailed(asset) && prior && isFailed(prior)) {
      prior.media_status = asset.media_status;
      prior.media_error = null;
    }
  }
  const entered = snap.assets.find((a) => {
    if (a.kind !== "video" || !isFailed(a)) return false;
    const prior = op.baseline.get(a.id);
    return (
      !prior ||
      !isFailed(prior) ||
      a.primary_media_id !== prior.primary_media_id ||
      a.media_error !== prior.media_error
    );
  });
  if (entered) {
    return failed(
      op,
      "extend_failed",
      `Flow video extend failed on tile ${entered.id}: ${entered.media_error ?? entered.media_status ?? "failed"}`,
      true,
    );
  }
  const fresh = snap.assets.filter((a) => {
    if (a.kind !== "video" || !isReady(a)) return false;
    const prior = op.baseline.get(a.id);
    if (!prior) return true;
    return a.primary_media_id ? prior.primary_media_id !== a.primary_media_id : a.url !== prior.url;
  });
  op.tiles = fresh.map((a) => `${a.id}:${a.media_status ?? "none"}`).join(",") || "none";
  if (!extending && fresh.length > 0) return done(op, fresh.map((a) => a.id));
  const failure = confirmFailure(op, extending || fresh.length > 0);
  if (failure) return failure;
  return pending(op, extending ? "extending video..." : "waiting for video extend");
}

/** Evaluates a character upload or look job. */
async function characterStatus(op: Operation): Promise<OperationStatus> {
  const res = (await characterMediaOp({
    ...(op.req.check ?? {}),
    action: op.kind === "character_upload" ? "check_upload" : "check_look",
  })) as { ok?: boolean; done?: boolean; error?: string; detail?: string; busy?: boolean } | null;
  if (res?.ok === false) {
    const code = op.kind === "character_upload" ? "character_upload_failed" : "character_look_failed";
    // Give the caller the words of Flow, not only the code.
    const parts = [res.error && res.error !== code ? res.error : null, res.detail ?? null];
    for (const n of op.notices.entries) parts.push(`Flow shows "${n.text}"`);
    const last = op.answers.at(-1);
    if (last?.answer.verdict === "refused") parts.push(`answer ${last.answer.error ?? ""}`.trim());
    const text = parts.filter(Boolean).join("; ") || "Flow did not finish the character media";
    return failed(op, code, text, true);
  }
  if (res?.done) return done(op, [], res);
  const failure = confirmFailure(op, Boolean(res?.busy));
  if (failure) return failure;
  return pending(op, op.kind === "character_upload" ? "uploading" : "generating character look");
}

/** Values that a caller can add after `operationBegin`. */
export interface OperationUpdate {
  /** `characterMediaOp` check request, known only after the submit for some jobs. */
  check?: CharacterMediaOpRequest;
}

/** Returns the state of an operation. `update` adds values that the caller knows now. */
export async function operationStatus(
  handle: string,
  update?: OperationUpdate | null,
): Promise<OperationStatus> {
  const op = operations.get(handle);
  if (op && update?.check) op.req.check = update.check;
  if (!op) {
    return {
      schema: OPERATION_SCHEMA,
      state: "failed",
      confirmed: false,
      code: "operation_lost",
      message:
        "The page lost the operation watch, for example after a reload. Flow can still " +
        "finish the job. List the project assets before you submit the job again.",
    };
  }
  if (op.kind === "extend") return extendStatus(op);
  if (op.kind === "character_look" || op.kind === "character_upload") return characterStatus(op);
  return tileStatus(op);
}
