// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Stream authenticated media through small CDP replies with bounded reader state.

import { fifeEnv } from "./dom";

/** Maximum bytes in one decoded CDP reply. */
const MEDIA_CHUNK_BYTES = 262_144;
/** Maximum number of open or opening browser transfers. */
const MAX_MEDIA_READERS = 2;
/** Maximum time between successful reads, including a stalled network read. */
const MEDIA_IDLE_MS = 30_000;
/** Maximum lifetime of one browser transfer. */
const MEDIA_TOTAL_MS = 120_000;
/** Maximum bytes for one inline media fetch. */
const MAX_INLINE_MEDIA_BYTES = 33_554_432;

/** Decoded Base64 media payload and content type. */
export interface InlineMediaData {
  /** Base64 media bytes. */
  b64: string;
  /** Response media type, when supplied. */
  contentType: string | null;
}

/** Metadata for a media stream that stays inside the page. */
export interface MediaReadInfo {
  /** Opaque transfer identifier. */
  id: string;
  /** Response media type, when supplied. */
  contentType: string | null;
  /** Response file name header, when supplied. */
  disposition: string | null;
}

/** One bounded media chunk. */
export interface MediaReadChunk {
  /** Base64 bytes for this chunk only. */
  b64: string;
  /** True when the stream has no more bytes. */
  eof: boolean;
  /** Total decoded bytes returned for this transfer. */
  size: number;
}

/** One owned fetch reader and its deadlines. */
interface MediaReader {
  /** Cancels the network request. */
  controller: AbortController;
  /** Byte reader with a fixed caller-supplied buffer. */
  reader: ReadableStreamBYOBReader;
  /** Transfer byte limit. */
  limit: number;
  /** Bytes returned to the host. */
  size: number;
  /** Absolute lifetime deadline. */
  deadline: number;
  /** Timer for idle and total expiry. */
  timer: ReturnType<typeof setTimeout>;
  /** Prevents two calls from consuming the same stream concurrently. */
  reading: boolean;
}

/** Transfers with response headers already available. */
const readers = new Map<string, MediaReader>();
/** Fetches that wait for response headers. */
let openingReaders = 0;

/** Returns the number of active or opening media transfers. */
export function mediaReadCount(): number {
  return readers.size + openingReaders;
}

/** Cancels a transfer and releases its reader without retaining media bytes. */
export async function closeMediaRead(id: string): Promise<void> {
  const state = readers.get(id);
  if (!state) return;
  readers.delete(id);
  clearTimeout(state.timer);
  state.controller.abort();
  try {
    await state.reader.cancel();
  } catch {
    // A failed or cancelled stream can already be closed.
  } finally {
    state.reader.releaseLock();
  }
}

/** Sets a timer that also releases transfers abandoned by a cancelled MCP call. */
function touchMediaRead(id: string, state: MediaReader): void {
  clearTimeout(state.timer);
  const remaining = Math.max(0, state.deadline - Date.now());
  state.timer = setTimeout(() => { void closeMediaRead(id); }, Math.min(MEDIA_IDLE_MS, remaining));
}

/** Rejects a media response with a different content type. */
function checkMediaType(contentType: string | null, expectedKind: string): void {
  if (!contentType) return;
  if (/^\s*(?:text\/|application\/(?:json|xml|dash\+xml|xhtml\+xml|vnd\.apple\.mpegurl|x-mpegurl)|audio\/mpegurl)\b/i.test(contentType)) {
    throw new Error(`[media_kind_mismatch] Media URL returned non-media content-type: ${contentType}`);
  }
  const kind = String(expectedKind).toLowerCase();
  if ((kind === "video" && /^\s*(?:image|audio)\//i.test(contentType)) ||
      (kind === "audio" && /^\s*(?:image|video)\//i.test(contentType)) ||
      ((kind === "image" || kind === "character") && /^\s*(?:video|audio)\//i.test(contentType))) {
    throw new Error(`[media_kind_mismatch] Media URL returned the wrong content-type: ${contentType}`);
  }
}

/** Opens a credential-aware fetch without reading the complete response into memory. */
async function openMediaResponse(u: string, signal: AbortSignal): Promise<Response> {
  const parsed = new URL(u, location.href);
  const isDirectScheme = parsed.protocol === "data:" || parsed.protocol === "blob:";
  const isSignedCdn = fifeEnv().isSignedCdnHost(parsed);
  const modes: RequestCredentials[] = isSignedCdn || isDirectScheme
    ? ["omit"]
    : parsed.origin === location.origin ? ["same-origin", "include"] : ["include", "omit"];
  let lastError: unknown = new Error("Media fetch failed");
  for (const credentials of modes) {
    signal.throwIfAborted();
    try {
      const response = await fetch(u, {
        credentials, signal,
        ...(isSignedCdn ? { referrerPolicy: "no-referrer" as ReferrerPolicy } : {}),
      });
      if (response.ok) return response;
      await response.body?.cancel();
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

/** Opens a bounded media stream and returns only its headers and transfer ID. */
export async function beginMediaRead(u: string, expectedKind: string, limit: number): Promise<MediaReadInfo> {
  if (!Number.isSafeInteger(limit) || limit <= 0) throw new Error("Invalid media byte limit");
  if (mediaReadCount() >= MAX_MEDIA_READERS) throw new Error("Browser media transfer limit reached");
  openingReaders++;
  const controller = new AbortController();
  const deadline = Date.now() + MEDIA_TOTAL_MS;
  const timer = setTimeout(() => controller.abort(), MEDIA_IDLE_MS);
  try {
    const response = await openMediaResponse(u, controller.signal);
    const contentType = response.headers.get("content-type");
    checkMediaType(contentType, expectedKind);
    const length = Number(response.headers.get("content-length"));
    if (Number.isFinite(length) && length > limit) throw new Error("[download_limit] Media exceeds the byte limit");
    if (!response.body) throw new Error("Media response has no body");
    const id = crypto.randomUUID();
    const state: MediaReader = {
      controller, reader: response.body.getReader({ mode: "byob" }),
      limit, size: 0, deadline, timer, reading: false,
    };
    readers.set(id, state);
    touchMediaRead(id, state);
    return { id, contentType, disposition: response.headers.get("content-disposition") };
  } catch (error) {
    clearTimeout(timer);
    controller.abort();
    throw error;
  } finally {
    openingReaders--;
  }
}

/** Reads at most 256 KiB and discards the temporary byte buffer after the reply. */
export async function readMediaChunk(id: string): Promise<MediaReadChunk> {
  const state = readers.get(id);
  if (!state) throw new Error("Media transfer is closed or expired");
  if (state.reading) throw new Error("Media transfer already has an active read");
  state.reading = true;
  touchMediaRead(id, state);
  try {
    state.controller.signal.throwIfAborted();
    if (Date.now() >= state.deadline) throw new Error("Media transfer exceeded its time limit");
    const { value, done } = await state.reader.read(new Uint8Array(MEDIA_CHUNK_BYTES));
    state.controller.signal.throwIfAborted();
    const bytes = value ?? new Uint8Array();
    state.size += bytes.byteLength;
    if (state.size > state.limit) throw new Error("[download_limit] Media exceeds the byte limit");
    const parts: string[] = [];
    for (let offset = 0; offset < bytes.byteLength; offset += 0x4000) {
      parts.push(String.fromCharCode(...bytes.subarray(offset, offset + 0x4000)));
    }
    const result = { b64: btoa(parts.join("")), eof: done, size: state.size };
    if (done) await closeMediaRead(id);
    else touchMediaRead(id, state);
    return result;
  } catch (error) {
    await closeMediaRead(id);
    throw error;
  } finally {
    state.reading = false;
  }
}

/** Fetches a small media resource into Base64 with byte and time limits. */
export async function fetchMediaBase64(
  u: string,
  expectedKind: string,
  limit = MAX_INLINE_MEDIA_BYTES,
): Promise<InlineMediaData> {
  if (!Number.isSafeInteger(limit) || limit <= 0) throw new Error("Invalid media byte limit");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MEDIA_IDLE_MS);
  try {
    const response = await openMediaResponse(u, controller.signal);
    const contentType = response.headers.get("content-type");
    checkMediaType(contentType, expectedKind);
    const length = Number(response.headers.get("content-length"));
    if (Number.isFinite(length) && length > limit) throw new Error("[download_limit] Media exceeds the byte limit");
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength === 0) throw new Error("Media URL returned empty body");
    if (bytes.byteLength > limit) throw new Error("[download_limit] Media exceeds the byte limit");
    const parts: string[] = [];
    for (let offset = 0; offset < bytes.byteLength; offset += 0x4000) {
      parts.push(String.fromCharCode(...bytes.subarray(offset, offset + 0x4000)));
    }
    return { b64: btoa(parts.join("")), contentType };
  } finally {
    clearTimeout(timer);
    controller.abort();
  }
}
