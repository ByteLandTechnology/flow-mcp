// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Custom voices, full voice lists, voice previews, and portrait removal on the open character editor page.

import { isLiveLView, readOwn, resolveLView, withLViewMapCapture } from "./angular";
import { characterVoice } from "./character_bio";
import { clickButtonByRegex, delay, dismissOverlay, elText, findSnackbarMatch, hoverProbe, isVisibleEnabled, normalizeFlowMediaUrl, setNativeValue } from "./dom";
import { fetchMedia } from "./fetch_media";
import { characterPreviewFormat, characterVoiceFormat, frontendBuild, readBuildLabel, type CharacterVoiceFormat, type VoiceConfirmationFormat } from "./frontend_builds";
import { resolveVideoUrl } from "./resolve_video_url";
import { runtimeState } from "./state";
import type { CharacterExtraOpRequest } from "./types";
import { bindCustomVoiceReceipt, bindVoiceConfirmation, findComponent } from "./voice_confirmation";

/** Voice metadata bound from the picker list or character form voice map. */
interface VoiceMeta {
  /** Canonical Flow voice identifier. */
  id: string;
  /** Display name of the voice. */
  name: string;
  /** Optional voice description text. */
  description: string | null;
  /** True when this entry represents a custom voice. */
  custom: boolean;
  /** Direct sample audio URL when Flow binds one on the entry. */
  sampleUrl: string | null;
  /** Optional media identifier for custom audio resolution. */
  mediaId: string | null;
  /** Optional workflow identifier for a custom voice. */
  workflowId: string | null;
}

/** One voice row in the "Select a voice" dialog. */
interface VoiceRow extends VoiceMeta {
  /** Row button element. */
  el: HTMLElement;
}

/** Icon ligature words that the dialog renders as text inside voice rows. */
export const VOICE_ICON_WORDS: ReadonlySet<string> = new Set(["voice_selection", "settings_2", "play_arrow", "favorite", "Favorited"]);

/** Pattern that matches a standard UUID string. */
const UUID_VOICE_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Pattern that matches Flow placeholder sample paths built from a custom voice UUID. */
const PLACEHOLDER_SAMPLE_RE = /\/(?:voices\/)?samples\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.wav(?:[?#]|$)/i;

/** Pattern that matches static preset sample WAV URLs. */
const STATIC_SAMPLE_RE = /\/(?:voices\/)?samples\/([^/?#]+)\.wav(?:[?#]|$)/i;

/** Performance text for a custom voice request that supplies only a sample. */
const DEFAULT_VOICE_PERFORMANCE = "Read naturally in the selected voice.";

/** Maximum wait for a save, with time left to attach and confirm the voice. */
const VOICE_SAVE_TIMEOUT_MS = 100_000;

/** Maximum wait for a preview slot overlay to clear before deletion. */
const SLOT_CLEAR_TIMEOUT_MS = 20_000;

/** Values for the custom voice editor and its save deadline. */
interface CustomVoiceInput {
  /** Sample text to read. */
  sample: string;
  /** Performance instructions for the selected voice. */
  performance: string;
  /** Name for the saved voice. */
  name: string;
  /** Latest time to wait for Flow to save the voice. */
  deadline: number;
}

/** Saved voice name or the stage that Flow cannot confirm. */
type CustomVoiceSaveResult =
  | { /** Name of the saved voice. */ name: string; /** ID of the saved voice. */ id?: string }
  | { /** Tool error code. */ error: string; /** Stage in progress. */ stage?: "generate_voice_preview" | "save_custom_voice"; /** Detail message. */ detail?: string };

/** Reads a trimmed string or numeric property from `obj`. */
function readStr(obj: unknown, key: string): string {
  const val = readOwn(obj, key);
  return typeof val === "string" ? val.trim() : typeof val === "number" ? String(val) : "";
}

/** Parses one voice entry from `pickerAssets` or `voiceMap` into `VoiceMeta`. */
function parseVoiceMeta(raw: unknown, format: CharacterVoiceFormat, mapKey?: unknown): VoiceMeta | null {
  if (!raw || typeof raw !== "object") return null;
  const kind = readStr(raw, "type");
  if (kind && !/^(?:voice|audio)$/i.test(kind)) return null;
  const keyStr = typeof mapKey === "string" ? mapKey.trim() : "";
  const objId = readStr(raw, "id");
  const rawId = /^voices\//i.test(keyStr) && !/^voices\//i.test(objId) ? keyStr : objId || keyStr;
  const bareId = rawId.replace(/^voices\//i, "");
  const rawMedia = readStr(raw, "mediaId") || readStr(raw, "primaryMediaId");
  const mediaId = rawMedia && !/^voices\//i.test(rawMedia) ? rawMedia : null;
  const name = readStr(raw, "title") || readStr(raw, "displayName") || readStr(raw, "name") || bareId;
  if (!name && !rawId) return null;
  const presetVal = format.presetFlag ? readOwn(raw, format.presetFlag) : undefined;
  const customVal = format.customFlag ? readOwn(raw, format.customFlag) : undefined;
  const custom = presetVal === true ? false : typeof customVal === "boolean" ? customVal : presetVal === false ? true :
    /^voices\//i.test(rawId) ? false : readOwn(raw, "isCustom") === true || readOwn(raw, "custom") === true ||
      UUID_VOICE_RE.test(bareId) || Boolean(mediaId && UUID_VOICE_RE.test(mediaId));
  const workflowId = custom ? readStr(raw, "workflowId") || null : null;
  const rawSample = (format.sampleUrl ? readStr(raw, format.sampleUrl) : "") ||
    readStr(raw, "sampleUrl") || readStr(raw, "audioUrl") || readStr(raw, "url");
  const sampleUrl = /^(?:https?:|blob:)/i.test(rawSample) && !PLACEHOLDER_SAMPLE_RE.test(rawSample) ? rawSample : null;
  const id = custom ? bareId || (mediaId ?? workflowId ?? name).replace(/^voices\//i, "")
    : /^voices\//i.test(rawId) ? rawId : `voices/${bareId || name}`;
  return { id, name: name || id, description: readStr(raw, "description") || null, custom, sampleUrl, mediaId: custom ? mediaId : null, workflowId };
}

/** Binds `voiceMap` on `flow-character-form` and `pickerAssets` on `flow-add-menu-popover-content`. */
function readVoiceCatalog(pane: Element, format: CharacterVoiceFormat): { entries: VoiceMeta[]; byObject: Map<object, VoiceMeta> } {
  const entries: VoiceMeta[] = [];
  const byObject = new Map<object, VoiceMeta>();
  const merge = (meta: VoiceMeta, raw?: unknown): void => {
    const bare = meta.id.replace(/^voices\//i, "").toLowerCase();
    const existing = entries.find((e) => e.custom === meta.custom && (
      e.id.replace(/^voices\//i, "").toLowerCase() === bare || (!e.custom && e.name.toLowerCase() === meta.name.toLowerCase())
    ));
    if (existing) {
      if (!existing.custom && /^voices\//i.test(meta.id)) existing.id = meta.id;
      existing.description ??= meta.description;
      existing.sampleUrl ??= meta.sampleUrl;
      existing.mediaId ??= meta.mediaId;
      existing.workflowId ??= meta.workflowId;
      if (raw && typeof raw === "object") byObject.set(raw, existing);
      return;
    }
    entries.push(meta);
    if (raw && typeof raw === "object") byObject.set(raw, meta);
  };

  const formHost = document.querySelector("flow-character-form");
  const form = formHost ? findComponent(formHost, (v) => typeof readOwn(v, format.voiceMap) === "function") : undefined;
  const mapFn = readOwn(form, format.voiceMap);
  const rawMap: unknown = typeof mapFn === "function" ? mapFn.call(form) : null;
  if (rawMap instanceof Map) {
    for (const [k, v] of rawMap.entries()) {
      if (v && typeof v === "object" && byObject.has(v)) continue;
      const meta = parseVoiceMeta(v, format, k);
      if (meta) merge(meta, v);
    }
  }

  const pickerHost = pane.querySelector("flow-add-menu-popover-content") ?? pane;
  const { pickerAssets } = characterPreviewFormat();
  const menu = findComponent(pickerHost, (v) => typeof readOwn(v, pickerAssets) === "function");
  const listFn = readOwn(menu, pickerAssets);
  const rawList: unknown = typeof listFn === "function" ? listFn.call(menu) : null;
  if (Array.isArray(rawList)) {
    for (const item of rawList) {
      if (item && typeof item === "object" && byObject.has(item)) continue;
      const meta = parseVoiceMeta(item, format);
      if (meta) merge(meta, item);
    }
  }
  return { entries, byObject };
}

/** Looks up `VoiceMeta` from the Angular view bound to a rendered row element. */
function rowObjectMeta(el: HTMLElement, byObject: Map<object, VoiceMeta>, format: CharacterVoiceFormat): VoiceMeta | undefined {
  const itemEl = el.closest("flow-add-menu-asset-item") ?? el.querySelector("flow-add-menu-asset-item") ?? el;
  const views: unknown[][] = [];
  for (const host of [itemEl, el]) {
    const direct = resolveLView(host);
    if (direct && !views.includes(direct)) views.push(direct);
    for (const cand of runtimeState.ngLViewMap?.values() ?? []) {
      if (isLiveLView(cand) && cand[0] === host && !views.includes(cand)) views.push(cand);
    }
  }
  const assetKey = format.itemAsset || "asset";
  for (const lv of views) {
    for (const slot of lv) {
      if (!slot || typeof slot !== "object" || slot instanceof Node) continue;
      const directHit = byObject.get(slot);
      if (directHit) return directHit;
      const assetProp = readOwn(slot, assetKey) ?? (assetKey !== "asset" ? readOwn(slot, "asset") : undefined);
      const inner: unknown = typeof assetProp === "function" ? assetProp.call(slot) : assetProp;
      if (inner && typeof inner === "object") {
        const innerHit = byObject.get(inner) ?? parseVoiceMeta(inner, format) ?? undefined;
        if (innerHit) return innerHit;
      }
    }
  }
  return undefined;
}

/** Returns true when Flow marks `el` or its asset item row as active. */
function isRowActive(el: HTMLElement): boolean {
  const item = el.closest("flow-add-menu-asset-item, [role='option']");
  return el.classList.contains("asset-item-active") || el.getAttribute("aria-selected") === "true" ||
    Boolean(item?.classList.contains("asset-item-active")) || item?.getAttribute("aria-selected") === "true" ||
    Boolean((item ?? el).querySelector('.asset-item-active, [aria-selected="true"]'));
}

/** Returns true when `row` matches a lowercase voice name, `voices/<Name>`, ID, media ID, or workflow ID. */
function rowMatchesQuery(row: VoiceRow, want: string): boolean {
  const bareId = row.id.replace(/^voices\//i, "");
  return [row.name, `voices/${row.name}`, row.id, bareId, `voices/${bareId}`, row.mediaId, row.workflowId]
    .some((v) => typeof v === "string" && v.trim().toLowerCase() === want);
}

/** Returns the open voice dialog pane, or null. */
export function voicePane(): Element | null {
  return Array.from(document.querySelectorAll(".cdk-overlay-pane, [role='dialog']")).find((p) => {
    if (p.querySelector("mat-tooltip-component, .mdc-tooltip, flow-media-picker-dialog")) return false;
    if (/select a voice/i.test(elText(p))) {
      return p.matches("[role='dialog']") || Boolean(p.querySelector(
        "[role='dialog'], button, [role='option'], [role='menuitem'], flow-voice-preview-pane, flow-add-menu-popover-content, flow-add-menu-asset-item, .asset-title, .voice-card-name",
      ));
    }
    return Boolean(
      p.querySelector("flow-voice-preview-pane, .voice-card-name") ||
        (!/add from project/i.test(elText(p)) && p.querySelector("flow-add-menu-asset-item")),
    );
  }) || null;
}

/** Parses the voice rows that the dialog has rendered now. */
function renderedRows(pane: Element): VoiceRow[] {
  const format = characterVoiceFormat();
  const { entries, byObject } = readVoiceCatalog(pane, format);
  const used = new Set<VoiceMeta>();
  const rows: VoiceRow[] = [];
  for (const b of Array.from(pane.querySelectorAll("button"))) {
    const title = elText(b.querySelector(".asset-title"));
    const desc = elText(b.querySelector(".asset-description"));
    const text = b.innerText || "";
    if (!title && !/voice_selection/.test(text)) continue;
    const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const words = lines.filter((l) => !VOICE_ICON_WORDS.has(l));
    const name = title || words[0] || "";
    if (!name) continue;
    const domDesc = title ? desc || null : words.slice(1).join(" ") || null;
    const domCustom = lines.includes("settings_2") || Boolean(b.querySelector(".custom-voice-badge"));
    const hasAssetItem = Boolean(b.querySelector("flow-add-menu-asset-item") || b.closest("flow-add-menu-asset-item"));
    const low = name.toLowerCase();
    const directMeta = rowObjectMeta(b, byObject, format);
    const meta =
      directMeta ??
      entries.find((m) => !used.has(m) && m.name.toLowerCase() === low && m.custom === domCustom) ??
      (!hasAssetItem ? entries.find((m) => !used.has(m) && m.name.toLowerCase() === low) : undefined) ??
      entries.find((m) => m.name.toLowerCase() === low && m.custom === domCustom);
    if (meta) used.add(meta);
    const custom = directMeta ? directMeta.custom : hasAssetItem ? domCustom : Boolean(meta?.custom || domCustom);
    const rawMetaId = meta?.id || "";
    const id = custom
      ? (rawMetaId || name).replace(/^voices\//i, "")
      : /^voices\//i.test(rawMetaId) ? rawMetaId : `voices/${rawMetaId || name}`;
    rows.push({
      id, name: title || meta?.name || name, description: domDesc ?? meta?.description ?? null,
      custom, sampleUrl: meta?.sampleUrl ?? null,
      mediaId: custom ? meta?.mediaId ?? null : null, workflowId: custom ? meta?.workflowId ?? null : null, el: b,
    });
  }
  return rows;
}

/** Returns the scroll container of the voice list. */
function listScroller(pane: Element): HTMLElement | null {
  return Array.from(pane.querySelectorAll<HTMLElement>("*")).find(
    (e) => e.scrollHeight > e.clientHeight + 50 &&
      (/voice_selection/.test(e.innerText || "") || Boolean(e.querySelector(".asset-title, flow-add-menu-asset-item"))),
  ) || null;
}

/** Opens the voice dialog from the character voice button and waits until it renders. */
async function openDialog(): Promise<Element | null> {
  const existing = voicePane();
  if (existing) {
    if (!(runtimeState.ngLViewMap instanceof Map)) {
      await withLViewMapCapture(() => hoverProbe([existing, ...Array.from(existing.querySelectorAll("button")).slice(0, 3)]));
    }
    return existing;
  }
  const sel = 'flow-character-voice-button .voice-selector-empty-btn, flow-character-voice-button .voice-card-start-btn, flow-character-voice-button button:not([aria-label="Play preview"])';
  let btn: HTMLElement | null = null;
  for (let i = 0; i < 40 && !btn; i++) {
    btn = document.querySelector<HTMLElement>(sel) ?? document.querySelector<HTMLElement>("flow-character-voice-button button");
    if (!btn) await delay(100);
  }
  if (!btn) return null;
  const trigger = btn;
  return withLViewMapCapture(async () => {
    trigger.click();
    for (let i = 0; i < 50; i++) {
      await delay(100);
      const pane = voicePane();
      if (pane && renderedRows(pane).length > 0) return pane;
    }
    return voicePane();
  });
}

/** Scrolls the whole virtual list once and returns every voice row in list order. */
async function collectAllRows(pane: Element): Promise<VoiceRow[]> {
  for (let i = 0; i < 25 && renderedRows(pane).length === 0; i++) await delay(300);
  const sc = listScroller(pane);
  const byKey = new Map<string, VoiceRow>();
  const take = (): void => {
    for (const r of renderedRows(pane)) {
      const key = (r.id || r.name).toLowerCase();
      if (!byKey.has(key)) byKey.set(key, r);
    }
  };
  if (sc) sc.scrollTop = 0;
  await delay(250);
  take();
  for (let i = 0; sc && i < 60; i++) {
    const before = sc.scrollTop;
    sc.scrollTop = before + Math.max(120, sc.clientHeight - 60);
    await delay(200);
    take();
    if (sc.scrollTop === before) break;
  }
  return Array.from(byKey.values());
}

/** Scrolls until a matching voice row renders, selects inactive rows only, and returns the matched `VoiceRow`. */
async function selectRow(pane: Element, query: string): Promise<VoiceRow | null> {
  const want = query.trim().toLowerCase();
  if (!want) return null;
  let sc = listScroller(pane);
  if (sc) sc.scrollTop = 0;
  await delay(200);
  for (let i = 0; i < 60; i++) {
    const curPane = voicePane() ?? pane;
    const rows = renderedRows(curPane);
    const row = rows.find((r) => rowMatchesQuery(r, want));
    if (row) {
      row.el.scrollIntoView({ block: "center" });
      if (!isRowActive(row.el)) { row.el.click(); await delay(700); }
      return row;
    }
    // Flow renders the list after the dialog opens, so wait while no row exists.
    if (!rows.length && i < 25) { await delay(300); continue; }
    sc ??= listScroller(curPane);
    if (!sc) break;
    const before = sc.scrollTop;
    sc.scrollTop = before + Math.max(120, sc.clientHeight - 60);
    await delay(200);
    if (sc.scrollTop === before) break;
  }
  return null;
}

/** Returns the dialog field that matches `test` on its placeholder. */
function field(pane: Element, test: RegExp): HTMLInputElement | HTMLTextAreaElement | null {
  return Array.from(pane.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("textarea, input"))
    .find((f) => test.test(f.getAttribute("placeholder") || "")) || null;
}

/** Returns the visible dialog button whose text matches `re`. */
function paneButton(pane: Element, re: RegExp): HTMLElement | null {
  return Array.from(pane.querySelectorAll<HTMLElement>("button"))
    .find((b) => isVisibleEnabled(b) && !/voice_selection/.test(b.innerText || "") && re.test(b.innerText || "")) || null;
}

/** Saves the custom voice and waits for Flow to show its saved entry. */
async function saveCustomVoice(
  pane: Element,
  { sample, performance, name, deadline }: CustomVoiceInput,
  format?: VoiceConfirmationFormat,
): Promise<CustomVoiceSaveResult> {
  const sampleEl = field(pane, /hi there/i);
  const perfEl = field(pane, /performance style/i);
  if (!sampleEl || !perfEl) return { error: "voice_custom_fields_not_found" };
  if (sample) setNativeValue(sampleEl, sample);
  setNativeValue(perfEl, performance || DEFAULT_VOICE_PERFORMANCE);

  // Flow shows the name field after the performance text changes.
  let nameEl: HTMLInputElement | HTMLTextAreaElement | null = null;
  for (let i = 0; i < 30 && !nameEl; i++) {
    nameEl = field(voicePane() ?? pane, /voice name/i);
    if (!nameEl) await delay(100);
  }
  if (!nameEl) return { error: "voice_name_field_not_found" };
  if (name) setNativeValue(nameEl, name);
  const savedName = nameEl.value.trim();
  if (!savedName) return { error: "voice_name_required" };

  let save: HTMLElement | null = null;
  for (let i = 0; i < 30 && !save; i++) {
    save = paneButton(voicePane() ?? pane, /save new voice/i);
    if (!save) await delay(100);
  }
  if (!save) return { error: "save_new_voice_button_not_found" };
  const saveError = /failed to save voice|preview generation failed|failed to load audio preview/i;
  const priorError = findSnackbarMatch(saveError);
  const oldRows = new Set(
    renderedRows(voicePane() ?? pane).filter((row) => row.custom && row.name === savedName).map((row) => row.el),
  );
  const receipt = format && bindCustomVoiceReceipt(voicePane() ?? pane, format);
  try {
    save.click();
    // Flow can keep Add to character active for the base voice during the save.
    while (globalThis.performance.now() < deadline) {
      await delay(500);
      const error = findSnackbarMatch(saveError);
      if (error && (error.bar !== priorError?.bar || error.text !== priorError.text)) {
        const detail = error.text.match(saveError)?.[0];
        if (/^failed to save voice$/i.test(detail ?? "")) {
          return { error: "outcome_unknown", stage: "save_custom_voice", detail };
        }
        return { error: "custom_voice_preview_failed", stage: "generate_voice_preview", detail };
      }
      const current = voicePane();
      if (!current) {
        return { error: "outcome_unknown", stage: "save_custom_voice", detail: "Flow closes the voice dialog before it confirms the save" };
      }
      if (receipt) {
        const id = receipt.selected();
        if (id) return { name: savedName, id };
      } else {
        const saved = renderedRows(current).find((row) => row.custom && row.name === savedName && !oldRows.has(row.el));
        if (saved && !/\bsaving\b/i.test(elText(current.querySelector("button.voice-save-button")))) {
          if (!isRowActive(saved.el)) saved.el.click();
          return { name: savedName, id: saved.id };
        }
      }
    }
  } finally {
    receipt?.close();
  }
  return { error: "outcome_unknown", stage: "save_custom_voice", detail: "Flow does not confirm the custom voice before the time limit" };
}

/** Returns the text of the character voice button. */
function voiceButtonText(): string {
  const button = document.querySelector("flow-character-voice-button");
  const name = elText(button?.querySelector(".voice-card-name")).trim();
  return (name || elText(button)).replace(/\s+/g, " ").trim();
}

/** Selects a base voice, optionally saves a custom voice with sample dialogue and performance text, and adds it to the character. */
async function applyVoice(req: CharacterExtraOpRequest): Promise<Record<string, unknown>> {
  const deadline = globalThis.performance.now() + VOICE_SAVE_TIMEOUT_MS;
  const base = String(req.voice || "").trim();
  const sample = String(req.sample || "").trim();
  const performance = String(req.performance || "").trim();
  const name = String(req.voice_name || "").trim();
  const custom = Boolean(sample || performance);
  if (custom && sample.length > 120) return { ok: false, error: "voice_sample_over_120_characters" };
  const format = frontendBuild(readBuildLabel())?.voiceConfirmation;
  let pane = await openDialog();
  if (!pane) return { ok: false, error: "voice_dialog_not_available" };
  const confirm = format && bindVoiceConfirmation(format);
  if (format && !confirm) { await dismissOverlay(); return { ok: false, error: "voice_confirmation_unavailable" }; }
  let row: VoiceRow | null = null;
  if (base) {
    row = await selectRow(pane, base);
    if (!row) {
      const available = (await collectAllRows(voicePane() ?? pane)).map((r) => r.name);
      await dismissOverlay();
      return { ok: false, error: `voice_not_found:${base}`, available_voices: available };
    }
  }
  let expected = row?.name ?? base;
  let expectedId: string | undefined = row?.id;
  if (custom) {
    const result = await saveCustomVoice(voicePane() ?? pane, { sample, performance, name, deadline }, format);
    if ("error" in result) { await dismissOverlay(); return { ok: false, ...result }; }
    expected = result.name;
    expectedId = result.id;
    await delay(250);
  }
  pane = voicePane() ?? pane;
  const add = paneButton(pane, /add to character/i);
  if (add) add.click();
  else clickButtonByRegex(/^(?:add to character|done|apply|select)$/i, pane);
  await delay(1500);
  if (voicePane()) await dismissOverlay();
  const shown = voiceButtonText();
  if (expected && !shown.toLowerCase().includes(expected.toLowerCase())) return { ok: false, error: "voice_not_applied", shown };
  if (confirm && !await confirm(expectedId)) return { ok: false, error: "outcome_unknown", stage: "set_character_voice" };
  return { ok: true, applied: [custom ? "custom_voice" : "voice"], shown };
}

/** Fetches the first reachable audio URL in `[src, ...fallbacks]` and returns a base64 audio result. */
async function audioResult(src: string, fallbacks: readonly string[] = [], errPrefix = "voice_preview_fetch_failed"): Promise<Record<string, unknown>> {
  for (const a of Array.from(document.querySelectorAll("audio"))) a.pause();
  const candidates = new Set<string>();
  for (const raw of [src, ...fallbacks]) {
    if (!raw) continue;
    candidates.add(normalizeFlowMediaUrl(raw, "audio"));
    candidates.add(raw);
  }
  let lastErr = "0";
  for (const url of candidates) {
    try {
      const res = await fetchMedia(url, "audio");
      return { ok: true, mime: res.contentType || "audio/wav", data: res.b64, voice: voiceButtonText() };
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
    }
  }
  return { ok: false, error: `${errPrefix}:${lastErr}` };
}

/** Reads a non-placeholder audio URL from `a`, ignoring empty `src=""` reflections. */
function audioElementUrl(a: HTMLAudioElement): string {
  const rawAttr = a.getAttribute("src")?.trim() || "";
  const url = (a.currentSrc || (rawAttr ? a.src : "")).trim();
  if (!/^(?:https?:|blob:)/i.test(url) || url === location.href || url === document.baseURI) return "";
  return PLACEHOLDER_SAMPLE_RE.test(url) ? "" : url;
}

/** Returns every non-placeholder audio URL that the page has played or loaded. */
function knownAudioUrls(): string[] {
  const fromEls = Array.from(document.querySelectorAll("audio")).map(audioElementUrl).filter(Boolean);
  const fromNet = performance.getEntriesByType("resource")
    .filter((e) => (e as PerformanceResourceTiming).initiatorType === "audio" ||
      /flow-content\.google\/audio\/|\/(?:voices\/)?samples\/[^/?#]+\.wav/i.test(e.name))
    .map((e) => e.name);
  return [...fromEls, ...fromNet].filter((s) => /^(?:https?:|blob:)/i.test(s) && s !== location.href && !PLACEHOLDER_SAMPLE_RE.test(s));
}

/** Reads the `<audio>` or component preview URL inside `flow-voice-preview-pane` when valid. */
function previewPaneAudioUrl(pane: Element): string {
  const activePane = voicePane() ?? pane;
  const scope = activePane.querySelector("flow-voice-preview-pane") ?? activePane;
  const domUrl = Array.from(scope.querySelectorAll("audio")).map(audioElementUrl).find(Boolean);
  if (domUrl) return domUrl;
  const { previewAudio } = characterVoiceFormat();
  if (!previewAudio) return "";
  const comp = findComponent(scope, (v) => typeof readOwn(v, previewAudio) === "function");
  const fn = readOwn(comp, previewAudio);
  const val: unknown = typeof fn === "function" ? fn.call(comp) : "";
  return typeof val === "string" && /^(?:https?:|blob:)/i.test(val) && !PLACEHOLDER_SAMPLE_RE.test(val) ? val : "";
}

/** Resolves candidate custom voice media or entity IDs through `resolveVideoUrl`. */
async function resolveCustomAudioCandidates(ids: ReadonlyArray<string | null | undefined>): Promise<string[]> {
  const seen = new Set<string>();
  for (const raw of ids) {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (!trimmed || /^voices\//i.test(trimmed) || seen.has(trimmed)) continue;
    seen.add(trimmed);
    const r = await resolveVideoUrl(trimmed, 10_000);
    if (r.ok) return Array.from(new Set([r.download_url, r.url, ...r.candidates].filter(Boolean)));
  }
  return [];
}

/** Collects custom voice media and reference IDs for the open character editor. */
async function resolveCharacterCustomVoiceUrls(): Promise<string[]> {
  const formHost = document.querySelector("flow-character-form");
  if (formHost && !(runtimeState.ngLViewMap instanceof Map)) {
    await withLViewMapCapture(() => hoverProbe([formHost, ...Array.from(formHost.querySelectorAll("button")).slice(0, 3)]));
  }
  const fmt = characterVoiceFormat();
  const urlKeys = [fmt.sampleUrl, "audioUrl", "sampleUrl", "previewUrl", "fifeUrl", "url"].filter((k): k is string => Boolean(k));
  const directUrls: string[] = [];
  const candidates: Array<string | null | undefined> = [];
  const pushUrl = (u: unknown): void => {
    if (typeof u === "string" && /^(?:https?:|blob:)/i.test(u) && !PLACEHOLDER_SAMPLE_RE.test(u)) directUrls.push(u);
  };
  const pushRecord = (obj: unknown): void => {
    if (!obj || typeof obj !== "object") return;
    for (const k of urlKeys) pushUrl(readStr(obj, k));
    candidates.push(readStr(obj, "mediaId"), readStr(obj, "primaryMediaId"), readStr(obj, "id"), readStr(obj, "workflowId"));
  };
  for (const a of Array.from(document.querySelectorAll("audio"))) {
    const m = PLACEHOLDER_SAMPLE_RE.exec(a.getAttribute("src") || a.currentSrc || "");
    if (m?.[1]) candidates.push(m[1]);
  }
  const form = formHost ? findComponent(formHost, (v) =>
    typeof readOwn(v, fmt.selectedVoice) === "function" || typeof readOwn(v, fmt.voiceMap) === "function",
  ) : undefined;
  if (fmt.audioSrc) {
    const srcFn = readOwn(form, fmt.audioSrc);
    pushUrl(typeof srcFn === "function" ? srcFn.call(form) : undefined);
  }
  const recFn = readOwn(form, fmt.selectedRecord);
  pushRecord(typeof recFn === "function" ? recFn.call(form) : undefined);
  const selFn = readOwn(form, fmt.selectedVoice);
  const selVal: unknown = typeof selFn === "function" ? selFn.call(form) : undefined;
  const selId = typeof selVal === "string" ? selVal.trim() : "";
  const mapFn = readOwn(form, fmt.voiceMap);
  const vMap: unknown = typeof mapFn === "function" ? mapFn.call(form) : null;
  if (selId && vMap instanceof Map) pushRecord(vMap.get(selId) ?? vMap.get(selId.replace(/^voices\//i, "")));
  if (selId && !/^voices\//i.test(selId)) candidates.push(selId);
  if (directUrls.length > 0) return directUrls;

  const routeChar = /\/character\/([^/?#]+)/.exec(location.pathname || "")?.[1];
  const tile = routeChar ? runtimeState.store?.getTileMap?.()?.get(routeChar) : undefined;
  const tileVoice = tile ? characterVoice(tile) : null;
  if (tileVoice && !/^voices\//i.test(tileVoice)) candidates.push(tileVoice);

  const direct = await resolveCustomAudioCandidates(candidates);
  if (direct.length > 0) return direct;
  if (!candidates.some((c) => typeof c === "string" && UUID_VOICE_RE.test(c.trim()))) return [];

  const pane = await openDialog();
  if (!pane) return [];
  const shown = voiceButtonText().toLowerCase();
  const rows = renderedRows(pane);
  const matched =
    rows.find((r) => isRowActive(r.el) && r.custom) ??
    rows.find((r) => candidates.some((c) => Boolean(c && rowMatchesQuery(r, c.toLowerCase())))) ??
    (shown ? rows.find((r) => r.name.toLowerCase() === shown) : undefined);
  const paneSrc = previewPaneAudioUrl(pane);
  await dismissOverlay();
  if (paneSrc && !STATIC_SAMPLE_RE.test(paneSrc)) return [paneSrc];
  if (matched?.sampleUrl && !STATIC_SAMPLE_RE.test(matched.sampleUrl)) return [matched.sampleUrl];
  return matched ? resolveCustomAudioCandidates([matched.mediaId, matched.id, matched.workflowId]) : [];
}

/** Plays the character voice preview and returns the audio as base64. */
async function previewVoice(): Promise<Record<string, unknown>> {
  // The character page renders the voice button some time after the route changes.
  let play: HTMLElement | null = null;
  for (let i = 0; i < 40 && !play; i++) {
    play = document.querySelector("flow-character-voice-button")
      ?.querySelector<HTMLElement>('button[aria-label="Play preview"]') ?? null;
    if (!play) await delay(500);
  }
  if (!play) return { ok: false, error: "voice_preview_button_not_found" };
  const before = new Set(knownAudioUrls());
  const readPageAudio = (): string =>
    Array.from(document.querySelectorAll<HTMLAudioElement>("flow-character-voice-button audio, audio"))
      .map(audioElementUrl).find(Boolean) ||
    knownAudioUrls().find((u) => !before.has(u)) || "";

  play.click();
  let src = "";
  let fallbacks: string[] = [];
  for (let i = 0; i < 120 && !src; i++) {
    await delay(500);
    src = readPageAudio();
    if (!src && (i === 5 || i === 15)) {
      if (isVisibleEnabled(play)) play.click();
      const resolved = await resolveCharacterCustomVoiceUrls();
      if (resolved.length > 0) [src, ...fallbacks] = resolved;
    }
  }
  if (!src) return { ok: false, error: "voice_preview_audio_not_found" };
  const first = await audioResult(src, fallbacks);
  if (first.ok || fallbacks.length > 0) return first;
  const extra = await resolveCharacterCustomVoiceUrls();
  return extra.length > 0 ? audioResult(extra[0], extra.slice(1)) : first;
}

/** Returns true when `url` is a valid plain-audition sample URL for `row`. */
function matchesPlainAuditionUrl(url: string, row: VoiceRow, priorPaneSrc: string, switched: boolean): boolean {
  if (!/^(?:https?:|blob:)/i.test(url) || PLACEHOLDER_SAMPLE_RE.test(url)) return false;
  if (switched && priorPaneSrc && url === priorPaneSrc) return false;
  const staticMatch = STATIC_SAMPLE_RE.exec(url);
  if (!staticMatch) return true;
  const norm = (s: string): string => s.toLowerCase().replace(/[-_\s]+/g, "_");
  return !row.custom && norm(staticMatch[1]) === norm(row.name);
}

/** Generates a preview of a voice in the voice dialog without saving or applying a voice. */
async function auditionVoice(req: CharacterExtraOpRequest): Promise<Record<string, unknown>> {
  const base = String(req.voice || "").trim();
  const sample = String(req.sample || "").trim();
  const performance = String(req.performance || "").trim();
  if (!base) return { ok: false, error: "audition_needs_voice" };
  if (sample.length > 120) return { ok: false, error: "voice_sample_over_120_characters" };
  const pane = await openDialog();
  if (!pane) return { ok: false, error: "voice_dialog_not_available" };
  const activeBefore = renderedRows(pane).find((r) => isRowActive(r.el));
  const priorPaneSrc = previewPaneAudioUrl(pane);
  const row = await selectRow(pane, base);
  if (!row) { await dismissOverlay(); return { ok: false, error: `voice_not_found:${base}` }; }
  const switched = Boolean(activeBefore && activeBefore.id !== row.id);
  const generated = Boolean(sample || performance);
  let src = "";
  let fallbacks: string[] = [];

  if (!generated) {
    const sampleSuffix = `/samples/${row.name.toLowerCase()}.wav`;
    const gstaticSample = `https://www.gstatic.com/aitestkitchen/voices/samples/${encodeURIComponent(row.name)}.wav`;
    const staticFallbacks = (): string[] => !row.custom ? [...knownAudioUrls().filter((u) => u.toLowerCase().includes(sampleSuffix)), gstaticSample] : [];
    const presetSample = !row.custom && row.sampleUrl && matchesPlainAuditionUrl(row.sampleUrl, row, priorPaneSrc, switched) ? row.sampleUrl : "";
    const initialPane = previewPaneAudioUrl(pane);
    if (presetSample) {
      src = presetSample;
      fallbacks = [initialPane, ...staticFallbacks()].filter((u) => matchesPlainAuditionUrl(u, row, priorPaneSrc, switched));
    } else if (matchesPlainAuditionUrl(initialPane, row, priorPaneSrc, switched)) {
      src = initialPane;
      fallbacks = [row.sampleUrl || "", ...staticFallbacks()].filter(Boolean);
    } else {
      const before = new Set(knownAudioUrls());
      const curPane = voicePane() ?? pane;
      const play = curPane.querySelector<HTMLElement>('flow-voice-preview-pane button[aria-label*="Play" i]') ?? paneButton(curPane, /preview/i);
      if (isVisibleEnabled(play)) play.click();
      for (let i = 0; i < 16 && !src; i++) {
        await delay(250);
        const paneUrl = previewPaneAudioUrl(pane);
        if (matchesPlainAuditionUrl(paneUrl, row, priorPaneSrc, switched)) { src = paneUrl; break; }
        src = knownAudioUrls().find((u) => !before.has(u) && matchesPlainAuditionUrl(u, row, priorPaneSrc, switched)) || "";
        if (!src && i >= 2) {
          if (row.sampleUrl && matchesPlainAuditionUrl(row.sampleUrl, row, priorPaneSrc, switched)) src = row.sampleUrl;
          else if (!row.custom) src = staticFallbacks()[0] || "";
        }
        if (!src && i === 6 && row.custom) {
          const resolved = await resolveCustomAudioCandidates([row.mediaId, row.id, row.workflowId]);
          if (resolved.length > 0) [src, ...fallbacks] = resolved;
        }
      }
      fallbacks = [row.sampleUrl || "", ...fallbacks, ...staticFallbacks()].filter((u) => Boolean(u && u !== src));
    }
  } else {
    const curPane = voicePane() ?? pane;
    const sampleEl = field(curPane, /hi there/i);
    const perfEl = field(curPane, /performance style/i);
    if (sample && sampleEl) setNativeValue(sampleEl, sample);
    if (performance && perfEl) setNativeValue(perfEl, performance);
    await delay(300);
    let play: HTMLElement | null = null;
    for (let i = 0; i < 30 && !play; i++) {
      play = paneButton(voicePane() ?? pane, /preview/i);
      if (!play) await delay(100);
    }
    if (!play) { await dismissOverlay(); return { ok: false, error: "voice_preview_button_not_found" }; }
    const genErrRe = /preview generation failed|failed to load audio preview/i;
    const priorErr = findSnackbarMatch(genErrRe);
    const beforePane = previewPaneAudioUrl(pane);
    const before = new Set(knownAudioUrls());
    play.click();
    for (let i = 0; i < 180 && !src; i++) {
      await delay(500);
      const err = findSnackbarMatch(genErrRe);
      if (err && (err.bar !== priorErr?.bar || err.text !== priorErr.text)) {
        await dismissOverlay();
        return { ok: false, error: "custom_voice_preview_failed", detail: err.text, voice: row.name };
      }
      const paneUrl = previewPaneAudioUrl(pane);
      if (paneUrl && paneUrl !== beforePane && !before.has(paneUrl) && !STATIC_SAMPLE_RE.test(paneUrl)) { src = paneUrl; break; }
      const netUrl = knownAudioUrls().find((u) => !before.has(u) && !STATIC_SAMPLE_RE.test(u)) || "";
      if (netUrl) {
        await delay(250);
        const freshPane = previewPaneAudioUrl(pane);
        src = freshPane && freshPane !== beforePane && !before.has(freshPane) && !STATIC_SAMPLE_RE.test(freshPane) ? freshPane : netUrl;
        if (src !== netUrl) fallbacks = [netUrl];
      }
    }
  }

  let result = src ? await audioResult(src, fallbacks, "voice_audition_fetch_failed") : { ok: false, error: "voice_audition_audio_not_found" };
  if (!result.ok && !generated && row.custom) {
    const extra = await resolveCustomAudioCandidates([row.mediaId, row.id, row.workflowId]);
    if (extra.length > 0) result = await audioResult(extra[0], extra.slice(1), "voice_audition_fetch_failed");
  }
  await dismissOverlay();
  return { ...result, voice: row.name };
}

/** Returns true when `root` renders a visible `flow-soupy-overlay` loading mask. */
function hasVisibleSoupyOverlay(root: Element): boolean {
  for (const ov of Array.from(root.querySelectorAll("flow-soupy-overlay"))) {
    const style = getComputedStyle(ov);
    if (style.display === "none" || style.visibility === "hidden") continue;
    if (ov.getClientRects().length > 0 || Array.from(ov.querySelectorAll("*")).some((c) => c.getClientRects().length > 0)) {
      return true;
    }
  }
  return false;
}

/** Returns true when the character preview container is still loading or covered by an overlay. */
function isPreviewOverlayBusy(preview: Element): boolean {
  const root = preview.closest("flow-character-preview-panel") ?? preview;
  return root.matches('[aria-busy="true"]') || Boolean(root.querySelector('[aria-busy="true"]')) || hasVisibleSoupyOverlay(root);
}

/** Dispatches hover enter events onto `el` without leaving so hover action buttons stay visible. */
function dispatchHoverEnter(el: Element): void {
  const r = el.getBoundingClientRect();
  const init = { clientX: r.left + Math.max(2, r.width / 2), clientY: r.top + Math.max(2, r.height / 2) };
  el.dispatchEvent(new PointerEvent("pointerenter", { ...init, bubbles: false }));
  el.dispatchEvent(new PointerEvent("pointermove", { ...init, bubbles: true }));
  el.dispatchEvent(new MouseEvent("mouseenter", { ...init, bubbles: false }));
  el.dispatchEvent(new MouseEvent("mouseover", { ...init, bubbles: true }));
}

/** Selects `slot`, waits for overlays to clear, and deletes the slot image when occupied. */
export async function clearPreviewSlot(slot: "portrait" | "body" = "portrait"): Promise<Record<string, unknown>> {
  const deadline = globalThis.performance.now() + SLOT_CLEAR_TIMEOUT_MS;
  const labelRe = slot === "body" ? /\bbody\b/i : /\bportrait\b/i;
  let clickedChip: HTMLButtonElement | undefined;
  let missingBodyTicks = 0;
  let settledTicks = 0;

  while (globalThis.performance.now() < deadline) {
    const chipBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>("flow-character-preview-panel flow-slot-chip-button button"),
    ).filter((b) => b.getClientRects().length > 0);
    const slotBtn = chipBtns.find((b) => labelRe.test(elText(b)));
    if (slot === "body" && !slotBtn) {
      missingBodyTicks += 1;
      if (missingBodyTicks >= 20) return { ok: false, error: "character_body_slot_unavailable" };
      await delay(100);
      continue;
    }
    if (slotBtn && !slotBtn.classList.contains("chip-button-active")) {
      if (!isVisibleEnabled(slotBtn)) return { ok: false, error: `character_${slot}_slot_unavailable` };
      if (slotBtn !== clickedChip) {
        clickedChip = slotBtn;
        slotBtn.click();
      }
      await delay(200);
      continue;
    }
    const preview = document.querySelector("flow-character-image-preview");
    if (!preview || isPreviewOverlayBusy(preview)) {
      settledTicks = 0;
      await delay(100);
      continue;
    }
    if (/add from project/i.test(elText(preview))) return { ok: true, deleted: false, empty: true };
    const hasMediaDom = Boolean(
      preview.querySelector('img.preview-image[src], .image-frame img[src], button[aria-label="Delete image"]'),
    );
    settledTicks += 1;
    if (hasMediaDom || settledTicks >= 8) break;
    await delay(100);
  }

  const preview = document.querySelector("flow-character-image-preview");
  if (!preview) return { ok: false, error: `character_${slot}_slot_unavailable` };
  if (slot === "body") {
    const bodyActive = Array.from(
      document.querySelectorAll<HTMLButtonElement>("flow-character-preview-panel flow-slot-chip-button button.chip-button-active"),
    ).some((b) => /\bbody\b/i.test(elText(b)));
    if (!bodyActive) return { ok: false, error: "character_body_slot_unavailable" };
  }
  if (isPreviewOverlayBusy(preview)) return { ok: false, error: "character_preview_busy" };
  if (/add from project/i.test(elText(preview))) return { ok: true, deleted: false, empty: true };

  let del: HTMLElement | null = null;
  for (let i = 0; i < 12; i++) {
    dispatchHoverEnter(preview.querySelector(".image-frame") ?? preview);
    await delay(120);
    const cand = preview.querySelector<HTMLElement>('button[aria-label="Delete image"]');
    if (isVisibleEnabled(cand)) {
      del = cand;
      break;
    }
    if (/add from project/i.test(elText(preview))) return { ok: true, deleted: false, empty: true };
  }
  if (!del) return { ok: false, error: "character_slot_not_deletable" };

  const isSlotCleared = (): boolean => {
    const cur = document.querySelector("flow-character-image-preview");
    return Boolean(cur && !isPreviewOverlayBusy(cur) && /add from project/i.test(elText(cur)));
  };
  del.click();
  for (let i = 0; i < 30; i++) {
    await delay(100);
    if (isSlotCleared()) return { ok: true, deleted: true, empty: true };
    const confirm = Array.from(document.querySelectorAll<HTMLElement>(".cdk-overlay-pane button, [role='dialog'] button"))
      .find((b) => isVisibleEnabled(b) && /^delete$/i.test(elText(b).trim()));
    if (confirm) { confirm.click(); break; }
  }
  for (let i = 0; i < 80; i++) {
    await delay(100);
    if (isSlotCleared()) return { ok: true, deleted: true, empty: true };
  }
  return { ok: false, error: "portrait_delete_not_confirmed" };
}

/** Deletes the portrait image of the open character and waits until the slot is empty. */
async function deletePortrait(): Promise<Record<string, unknown>> {
  return clearPreviewSlot("portrait");
}

/** Runs one character editor action that `characterVoiceOp` and `characterMediaOp` do not cover. */
export async function characterExtraOp(req: CharacterExtraOpRequest): Promise<unknown> {
  const action = String(req?.action || "").toLowerCase();
  if (action === "apply_voice") return applyVoice(req);
  if (action === "preview_voice") return previewVoice();
  if (action === "audition_voice") return auditionVoice(req);
  if (action === "delete_portrait") return deletePortrait();
  if (action === "list_all_voices") {
    const pane = await openDialog();
    if (!pane) return { ok: false, error: "voice_dialog_not_available" };
    const rows = await collectAllRows(pane);
    await dismissOverlay();
    return {
      ok: true,
      voices: rows.map((r) => ({ id: r.id, name: r.name, description: r.description, custom: r.custom })),
    };
  }
  return { ok: false, error: `unknown_character_extra_op:${action}` };
}
