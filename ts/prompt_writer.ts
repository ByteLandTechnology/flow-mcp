// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// ProseMirror and Angular prompt writer shared across generation, video extend, and character looks.

import { readOwn, resolveLView, withLViewMapCapture } from "./angular";
import { delay, hoverProbe, isVisibleEnabled, recordAutomationInput, setNativeValue } from "./dom";
import { promptItemsFormat } from "./frontend_builds";
import { runtimeState } from "./state";
import type {
  NgLView,
  ProseMirrorState,
  ProseMirrorTransaction,
  ProseMirrorView,
  WritePromptOptions,
  WritePromptResult,
} from "./types";

/** Marks only synchronous script input, so manual input during awaits stays visible. */
function executePromptCommand(command: string, text?: string): boolean {
  const activity = (window as Window & {
    __flowMcpInput?: { automatingInput?: boolean };
  }).__flowMcpInput;
  const previous = activity?.automatingInput;
  if (activity) activity.automatingInput = true;
  try {
    return document.execCommand(command, false, text);
  } finally {
    if (activity) activity.automatingInput = previous;
  }
}

/** Checks whether `val` exposes ProseMirror transaction `replaceWith`. */
function isPmTransaction(val: unknown): val is ProseMirrorTransaction {
  if (!val || typeof val !== "object") return false;
  const candidate = val as {
    replaceWith?: unknown;
    type?: unknown;
    content?: unknown;
  };
  return (
    typeof candidate.replaceWith === "function" &&
    !(candidate.type && candidate.content)
  );
}

/** Extracts the transaction object of an editor state, or null. */
function findPmTransaction(state: unknown): ProseMirrorTransaction | null {
  const tr = readOwn(state, "tr");
  return isPmTransaction(tr) ? tr : null;
}

/** Type guard for ProseMirror `EditorView` structures. */
function isPmViewStruct(cand: unknown): cand is ProseMirrorView {
  if (!cand || typeof cand !== "object") return false;
  const view = cand as Partial<ProseMirrorView>;
  return Boolean(
    view.state &&
      (view.state as Partial<ProseMirrorState>).schema &&
      (view.state as Partial<ProseMirrorState>).doc &&
      findPmTransaction(view.state),
  );
}

/** Extracts a ProseMirror `EditorView` from an editor object by the shape of its fields. */
function findPmViewInEditor(cand: unknown): ProseMirrorView | null {
  if (!cand || typeof cand !== "object" || cand instanceof Node) return null;
  if (isPmViewStruct(cand)) return cand;

  let fallback: ProseMirrorView | null = null;
  for (const k of Object.keys(cand)) {
    const slotVal = readOwn(cand, k);
    if (isPmViewStruct(slotVal)) {
      if (readOwn(slotVal, "dom")) return slotVal;
      fallback ??= slotVal;
    } else if (
      slotVal &&
      typeof slotVal === "object" &&
      !(slotVal instanceof Node)
    ) {
      for (const subKey of Object.keys(slotVal)) {
        const sub = readOwn(slotVal, subKey);
        if (isPmViewStruct(sub)) return sub;
      }
    }
  }
  return fallback;
}

/**
 * Removes white space and zero-width characters from `value`.
 *
 * The editor shows a line break as an element, and `textContent` does not keep it. Thus
 * the check of the written prompt compares the full text without these characters.
 */
function compactText(value: string): string {
  return value.replace(/[\s\u200b-\u200d\ufeff]/g, "");
}

/** One prompt write in progress: the box, the text, and the check that the box shows the text. */
interface PromptWrite {
  /** Prompt box element to write into. */
  tb: HTMLElement;
  /** Full prompt text. */
  text: string;
  /** Returns true when the box already shows the text. */
  hasWritten: () => boolean;
}

/** Minimum wait in milliseconds before a write is checked, and the longest wait for a slow page. */
interface SettleTime {
  /** Fixed pause that the page needs in all cases. */
  minMs: number;
  /** Longest total wait while the box does not show the text yet. */
  maxMs: number;
}

/** Interval in milliseconds between two checks while a write settles. */
const SETTLE_POLL_MS = 40;

/** Waits for the minimum time, then until the box shows the text or the longest wait ends. */
async function settleWrite(write: PromptWrite, time: SettleTime): Promise<boolean> {
  await delay(time.minMs);
  let waited = time.minMs;
  while (!write.hasWritten() && waited < time.maxMs) {
    await delay(SETTLE_POLL_MS);
    waited += SETTLE_POLL_MS;
  }
  return write.hasWritten();
}

/** Builds the ProseMirror paragraph of `raw` with hard breaks, or null when the schema has no paragraph. */
function buildPmParagraph(schema: ProseMirrorState["schema"], raw: string): unknown {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n");
  const inlineNodes: unknown[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]) inlineNodes.push(schema.text(lines[i]));
    if (i < lines.length - 1) {
      const hb =
        typeof schema.node === "function"
          ? schema.node("hard_break")
          : schema.nodes?.hard_break?.create?.();
      if (hb) inlineNodes.push(hb);
    }
  }
  return typeof schema.node === "function"
    ? schema.node("paragraph", null, inlineNodes)
    : schema.nodes?.paragraph?.create?.(null, inlineNodes);
}

/** Replaces the document of a ProseMirror view with `raw` through the dispatch method of the build table. */
function applyToPmView(write: PromptWrite, pmView: unknown): boolean {
  if (!isPmViewStruct(pmView)) return false;
  const tr = findPmTransaction(pmView.state);
  if (!tr) return false;
  try {
    const para = buildPmParagraph(pmView.state.schema, write.text);
    if (!para) return false;
    const nextTr = tr.replaceWith(0, pmView.state.doc.content.size, para);
    const format = promptItemsFormat();
    const dispatch = format ? readOwn(pmView, format.viewDispatch) : undefined;
    if (typeof dispatch !== "function") return false;
    const prevState = pmView.state;
    dispatch.call(pmView, nextTr);
    return pmView.state !== prevState || write.hasWritten();
  } catch {
    // A page that rejects the transaction leaves the next tier to write the text.
    return false;
  }
}

/** Reads the Angular view list of every element up the tree and returns the first ProseMirror view in it. */
function scanResolvedTree(rootEl: HTMLElement, opts: WritePromptOptions): ProseMirrorView | null {
  const defaultSeeds = [
    document.querySelector("flow-rich-text-editor"),
    document.querySelector("flow-edit-video-prompt-box"),
    document.querySelector("flow-base-prompt-box"),
  ];
  const extraSeeds = Array.isArray(opts.seeds) ? opts.seeds : defaultSeeds;
  const startSeeds = [
    rootEl,
    rootEl.closest("flow-rich-text-editor"),
    rootEl.closest("flow-base-prompt-box"),
    rootEl.closest("flow-edit-video-prompt-box"),
    rootEl.closest("flow-creative-agent-prompt-box"),
    rootEl.closest("flow-applet-prompt-box"),
    rootEl.closest("flow-prompt-box"),
    rootEl.closest("flow-character-prompt-box"),
    rootEl.closest("flow-edit-character-footer"),
    ...extraSeeds,
  ].filter((el): el is Element => Boolean(el));
  for (const seed of startSeeds) {
    let cur: Element | null = seed;
    for (let depth = 0; depth < 8 && cur; depth++) {
      let p: NgLView | null = resolveLView(cur);
      for (let pDepth = 0; pDepth < 6 && Array.isArray(p); pDepth++) {
        const found = findViewInLView(p);
        if (found) return found;
        p = Array.isArray(p[3]) ? p[3] : Array.isArray(p[15]) ? p[15] : null;
      }
      cur = cur.parentElement;
    }
  }
  return null;
}

/** Returns the first ProseMirror view that an Angular view list holds, or null. */
function findViewInLView(lv: NgLView): ProseMirrorView | null {
  if (!Array.isArray(lv)) return null;
  for (let i = 0; i < lv.length; i++) {
    let cand: unknown;
    try {
      cand = lv[i];
    } catch {
      // A getter that throws holds no editor.
      continue;
    }
    if (!cand || typeof cand !== "object" || cand instanceof Node) continue;
    try {
      const view = isPmViewStruct(cand) ? cand : findPmViewInEditor(cand);
      if (view) return view;
    } catch {
      // Ignore opaque getters.
    }
  }
  return null;
}

/** Opens the settings panel once, so that the page binds its Angular view map, and closes it again. */
async function bindViewMapThroughSettings(
  sBtn: HTMLElement,
  opts: WritePromptOptions,
): Promise<void> {
  await withLViewMapCapture(async () => {
    sBtn.click();
    await delay(80);
  });
  if (typeof opts.onCloseSettings === "function") {
    await opts.onCloseSettings();
    return;
  }
  document.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Escape",
      code: "Escape",
      keyCode: 27,
      which: 27,
      bubbles: true,
      cancelable: true,
    }),
  );
  await delay(60);
  if (
    document.querySelector(
      '.settings-content-overlay, [aria-label="Aspect ratio"], button[aria-label="Select model family"]',
    ) &&
    isVisibleEnabled(sBtn)
  ) {
    sBtn.click();
    await delay(60);
  }
}

/** Finds the ProseMirror view that belongs to the prompt box `rootEl`, or null. */
async function capturePromptView(
  rootEl: HTMLElement,
  opts: WritePromptOptions,
): Promise<ProseMirrorView | null> {
  let found = scanResolvedTree(rootEl, opts);
  if (found) return found;

  if (!(runtimeState.ngLViewMap instanceof Map)) {
    const sBtn =
      opts.trySettingsClick !== false
        ? document.querySelector('button[aria-label="Settings trigger"]')
        : null;
    if (isVisibleEnabled(sBtn)) {
      await bindViewMapThroughSettings(sBtn, opts);
    } else {
      const scope =
        (opts.hoverScopeSelector ? document.querySelector(opts.hoverScopeSelector) : null) ||
        document;
      const tipEls = Array.from(
        scope.querySelectorAll("[mattooltip], button[aria-label]"),
      ).slice(0, 6);
      await withLViewMapCapture(async () => {
        await hoverProbe(tipEls, 80);
      });
    }
    found = scanResolvedTree(rootEl, opts);
    if (found) return found;
  }

  if (runtimeState.ngLViewMap instanceof Map) {
    for (const lv of runtimeState.ngLViewMap.values()) {
      if (lv[0] instanceof Node && !lv[0].isConnected) continue;
      if (
        opts.excludeSelector &&
        lv[0] instanceof Element &&
        lv[0].closest(opts.excludeSelector)
      ) {
        continue;
      }
      found = findViewInLView(lv);
      if (found) return found;
    }
  }
  return null;
}

/** Finds a ProseMirror view in the own fields of the prompt box or its neighbors. */
function findEditorView(tb: HTMLElement): ProseMirrorView | null {
  const roots: unknown[] = [tb, tb.firstChild, tb.parentElement].filter(Boolean);
  for (const root of roots) {
    if (isPmViewStruct(root)) return root;
    let keys: string[] = [];
    try {
      keys = Object.getOwnPropertyNames(root);
    } catch {
      // An object that hides its fields has no view.
      continue;
    }
    for (const k of keys) {
      if (k.startsWith("__ng") || k.startsWith("__zone")) continue;
      const val = readOwn(root, k);
      if (isPmViewStruct(val)) return val;
      if (val && typeof val === "object" && !(val instanceof Node) && val !== window) {
        let subKeys: string[] = [];
        try {
          subKeys = Object.getOwnPropertyNames(val);
        } catch {
          // An object that hides its fields has no view.
          continue;
        }
        for (const sk of subKeys) {
          if (sk.startsWith("__ng") || sk.startsWith("__zone")) continue;
          const sub = readOwn(val, sk);
          if (isPmViewStruct(sub)) return sub;
        }
      }
    }
  }
  return null;
}

/** Selects all content of the prompt box. */
function selectBoxContent(tb: HTMLElement): Selection | null {
  const sel = window.getSelection();
  if (sel) {
    const range = document.createRange();
    range.selectNodeContents(tb);
    sel.removeAllRanges();
    sel.addRange(range);
  }
  return sel;
}

/** Tier "closure_pm": writes through the ProseMirror view that the Angular view list holds. */
async function writeThroughCapturedView(
  write: PromptWrite,
  opts: WritePromptOptions,
): Promise<boolean> {
  const view = await capturePromptView(write.tb, opts);
  if (!view) return false;
  applyToPmView(write, view);
  return settleWrite(write, { minMs: 120, maxMs: 600 });
}

/** Tier "editor_view": writes through a ProseMirror view that the box holds in its own fields. */
async function writeThroughEditorView(write: PromptWrite): Promise<boolean> {
  const view = findEditorView(write.tb);
  if (!view || !applyToPmView(write, view)) return false;
  return settleWrite(write, { minMs: 120, maxMs: 600 });
}

/** Tier "paste": clears the box and sends a paste event that carries the text. */
async function writeThroughPaste(write: PromptWrite): Promise<boolean> {
  const { tb, text } = write;
  try {
    tb.focus();
    const p = tb.querySelector("p");
    if (p) p.textContent = "";
    else {
      const paragraph = document.createElement("p");
      paragraph.append(document.createElement("br"));
      tb.replaceChildren(paragraph);
    }
    await delay(40);
    const pasteEv = new ClipboardEvent("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(pasteEv, "clipboardData", {
      value: {
        getData: (t: string) => (t === "text/plain" ? text : ""),
        types: ["text/plain"],
        files: [],
        items: [],
      },
    });
    tb.dispatchEvent(pasteEv);
    return await settleWrite(write, { minMs: 120, maxMs: 600 });
  } catch {
    // Fall through to the execCommand tier.
    return false;
  }
}

/** Tier "exec_command": selects the content and inserts the text with `execCommand`. */
async function writeThroughExecCommand(write: PromptWrite): Promise<boolean> {
  try {
    const sel = selectBoxContent(write.tb);
    if (sel) executePromptCommand("delete");
    else executePromptCommand("selectAll");
    if (!executePromptCommand("insertText", write.text)) return false;
    return await settleWrite(write, { minMs: 100, maxMs: 600 });
  } catch {
    // Fall through to the beforeinput tier.
    return false;
  }
}

/** Tier "beforeinput": sends a delete and an insert `beforeinput` event. */
async function writeThroughBeforeInput(write: PromptWrite): Promise<boolean> {
  const { tb, text } = write;
  try {
    tb.focus();
    selectBoxContent(tb);
    tb.dispatchEvent(
      new InputEvent("beforeinput", {
        bubbles: true,
        cancelable: true,
        inputType: "deleteContentBackward",
      }),
    );
    tb.dispatchEvent(
      new InputEvent("beforeinput", {
        bubbles: true,
        cancelable: true,
        inputType: "insertText",
        data: text,
      }),
    );
    return await settleWrite(write, { minMs: 120, maxMs: 600 });
  } catch {
    // Fall through to the direct DOM tier.
    return false;
  }
}

/** Tier "dom_p": sets the text of the paragraph and sends an `input` event. */
async function writeThroughDomParagraph(write: PromptWrite): Promise<boolean> {
  const { tb, text } = write;
  const p = tb.querySelector("p") ?? document.createElement("p");
  p.textContent = text;
  if (!p.parentElement) tb.replaceChildren(p);
  tb.dispatchEvent(
    new InputEvent("input", {
      bubbles: true,
      composed: true,
      inputType: "insertText",
      data: text,
    }),
  );
  return settleWrite(write, { minMs: 220, maxMs: 700 });
}

/** Writes `rawText` into a ProseMirror or plain input textbox. It tries each tier in order and reports the first tier that shows the text. */
export async function writePromptBox(
  tb: HTMLElement,
  rawText: unknown,
  opts: WritePromptOptions = {},
): Promise<WritePromptResult> {
  const result = await writePromptBoxContent(tb, rawText, opts);
  if (result.ok) recordAutomationInput(tb);
  return result;
}

/** Applies one automation prompt through the first tier that shows the text. */
async function writePromptBoxContent(
  tb: HTMLElement,
  rawText: unknown,
  opts: WritePromptOptions,
): Promise<WritePromptResult> {
  const text = String(rawText ?? "");
  if (tb instanceof HTMLTextAreaElement || tb instanceof HTMLInputElement) {
    setNativeValue(tb, text);
    return { ok: tb.value === text, tier: "textarea" };
  }

  const expected = compactText(text);
  const write: PromptWrite = {
    tb,
    text,
    hasWritten: () => !expected || compactText(tb.textContent || "").includes(expected),
  };
  const tiers: Array<[string, () => Promise<boolean>]> = [
    ["closure_pm", () => writeThroughCapturedView(write, opts)],
    ["editor_view", () => writeThroughEditorView(write)],
    ["paste", () => writeThroughPaste(write)],
    ["exec_command", () => writeThroughExecCommand(write)],
    ["beforeinput", () => writeThroughBeforeInput(write)],
  ];
  for (const [tier, run] of tiers) {
    if (await run()) return { ok: true, tier };
  }
  return { ok: await writeThroughDomParagraph(write), tier: "dom_p" };
}
