// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Reads the generation requests of the Flow front end and their answers.
//
// The rules here use only the answer of Flow as proof. A request that Flow refused has an
// HTTP error status or an error entry in the answer. An answer that this module cannot
// read is not proof of anything: the operation watch then waits for tiles.

import type { NetworkRecord } from "./network_watch";

/** Batch RPC IDs of the Flow generation requests. */
const GENERATION_RPC_IDS = [
  "Z9cAtf",
  "ogiZ0b",
  "YhhmEf",
  "MZZa6b",
  "eb1hJf",
  "nprQif",
  "jIps6",
  "fZytfe",
  "p0UkFb",
  "IJhj9c",
  "xNyCid",
];

/** URL parts of the Flow generation APIs outside the batch endpoint. */
const GENERATION_URL_PARTS = [
  "aisandbox-pa.googleapis.com",
  "FlowCreationAgentService",
  "flowMedia",
  "batchGenerate",
  "AsyncGenerate",
  "VideoFx",
];

/** Most characters of an answer excerpt in a diagnostic. */
const EXCERPT_LIMIT = 600;

/** What the answer of one generation request tells. */
export interface GenerationAnswer {
  /** `accepted` (IDs found), `refused` (error proof), or `unread` (no proof either way). */
  verdict: "accepted" | "refused" | "unread";
  /** Workflow (tile) IDs that Flow made or changed, in answer order. */
  ids: string[];
  /** Media IDs of the new outputs, in answer order. */
  mediaIds: string[];
  /** Error status or code of a refused request. */
  error: string | null;
  /** Short text without tokens for diagnostics. */
  excerpt: string;
}

/** Returns true when `url` is the address of a Flow generation request. */
export function isGenerationRequest(url: string, method: string): boolean {
  if (method !== "POST") return false;
  if (url.includes("batchexecute")) {
    const rpcs = new URL(url, location.href).searchParams.get("rpcids") ?? "";
    return rpcs.split(",").some((id) => GENERATION_RPC_IDS.includes(id));
  }
  return GENERATION_URL_PARTS.some((part) => url.includes(part));
}

/** Returns true when `url` is a front-end error report of a reCAPTCHA failure. */
export function isRecaptchaReport(url: string): boolean {
  return url.includes("/jserror") && url.toLowerCase().includes("recaptcha");
}

/** Removes tokens, signed URL parameters, and long IDs from a text for diagnostics. */
export function redact(text: string, limit = EXCERPT_LIMIT): string {
  return text
    .replace(/https?:\/\/[^\s"'\\]+/g, (u) => u.split("?")[0] + (u.includes("?") ? "?…" : ""))
    .replace(/[A-Za-z0-9_\-+/=]{48,}/g, "<redacted>")
    .replace(/\s+/g, " ")
    .slice(0, limit);
}

/** Parses each JSON line of a batch answer and returns its entries. */
function batchEntries(body: string): unknown[][] {
  const entries: unknown[][] = [];
  for (const line of body.replace(/^\)\]\}'/, "").split("\n")) {
    const text = line.trim();
    if (!text.startsWith("[")) continue;
    try {
      const parsed: unknown = JSON.parse(text);
      if (!Array.isArray(parsed)) continue;
      for (const entry of parsed) {
        if (Array.isArray(entry)) entries.push(entry);
      }
    } catch {
      // A partial line is not an entry.
    }
  }
  return entries;
}

/** Returns the tile IDs and media IDs in a generation payload `[media[], workflows[]]`. */
function payloadIds(payload: unknown): { ids: string[]; mediaIds: string[] } {
  const ids: string[] = [];
  const mediaIds: string[] = [];
  if (!Array.isArray(payload) || !Array.isArray(payload[0])) return { ids, mediaIds };
  for (const media of payload[0]) {
    if (!Array.isArray(media) || typeof media[2] !== "string" || !media[2]) continue;
    ids.push(media[2]);
    if (typeof media[0] === "string" && media[0]) mediaIds.push(media[0]);
  }
  return { ids, mediaIds };
}

/** Reads a batch answer. */
function readBatch(body: string, rpcs: string[]): GenerationAnswer | null {
  for (const entry of batchEntries(body)) {
    if (entry[0] !== "wrb.fr" || !rpcs.includes(String(entry[1]))) continue;
    if (entry[2] == null) {
      // A batch error has no payload and a status list such as [3] or [8].
      const status = Array.isArray(entry[5]) ? entry[5][0] : null;
      if (typeof status === "number") {
        return { verdict: "refused", ids: [], mediaIds: [], error: `rpc_status ${status}`, excerpt: "" };
      }
      return null;
    }
    try {
      const found = payloadIds(JSON.parse(String(entry[2])));
      if (found.ids.length > 0) return { verdict: "accepted", ...found, error: null, excerpt: "" };
    } catch {
      return null;
    }
    return null;
  }
  return null;
}

/** Reads a JSON answer of a REST generation API. */
function readJson(body: string): GenerationAnswer | null {
  try {
    const parsed = JSON.parse(body) as { error?: { code?: unknown; status?: unknown } };
    if (parsed && typeof parsed === "object" && parsed.error && typeof parsed.error === "object") {
      const code = String(parsed.error.status ?? parsed.error.code ?? "error");
      return { verdict: "refused", ids: [], mediaIds: [], error: `api_error ${code}`, excerpt: "" };
    }
  } catch {
    // Not JSON.
  }
  return null;
}

/** Reads the answer of one generation request. */
export function readGenerationAnswer(rec: NetworkRecord): GenerationAnswer {
  const excerpt = rec.body ? redact(rec.body) : "";
  if (rec.status >= 400) {
    return { verdict: "refused", ids: [], mediaIds: [], error: `http ${rec.status}`, excerpt };
  }
  if (!rec.body) return { verdict: "unread", ids: [], mediaIds: [], error: null, excerpt };
  let answer: GenerationAnswer | null = null;
  if (rec.url.includes("batchexecute")) {
    const rpcs = (new URL(rec.url, location.href).searchParams.get("rpcids") ?? "").split(",");
    answer = readBatch(rec.body, rpcs);
  } else {
    answer = readJson(rec.body);
  }
  return answer
    ? { ...answer, excerpt }
    : { verdict: "unread", ids: [], mediaIds: [], error: null, excerpt };
}
