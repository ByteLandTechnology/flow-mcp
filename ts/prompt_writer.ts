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

/** Writes `rawText` into a ProseMirror or plain input textbox using multi-tier dispatch. */
export async function writePromptBox(
  tb: HTMLElement,
  rawText: unknown,
  opts: WritePromptOptions = {},
): Promise<WritePromptResult> {
  const result = await writePromptBoxContent(tb, rawText, opts);
  if (result.ok) recordAutomationInput(tb);
  return result;
}

/** Applies one automation prompt through the available editor dispatch paths. */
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
  const shownText = (): string => compactText(tb.textContent || "");
  const hasWritten = (): boolean => !expected || shownText().includes(expected);

  const applyToPmView = (pmView: unknown, raw: string): boolean => {
    if (!isPmViewStruct(pmView)) return false;
    const tr = findPmTransaction(pmView.state);
    if (!tr) return false;
    try {
      const schema = pmView.state.schema;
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
      const para =
        typeof schema.node === "function"
          ? schema.node("paragraph", null, inlineNodes)
          : schema.nodes?.paragraph?.create?.(null, inlineNodes);
      if (!para) return false;
      const nextTr = tr.replaceWith(0, pmView.state.doc.content.size, para);
      const format = promptItemsFormat();
      const dispatch = format ? readOwn(pmView, format.viewDispatch) : undefined;
      if (typeof dispatch !== "function") return false;
      const prevState = pmView.state;
      try {
        dispatch.call(pmView, nextTr);
        return pmView.state !== prevState || hasWritten();
      } catch {
        return false;
      }
    } catch {
      return false;
    }
    return false;
  };

  async function capturePromptView(rootEl: HTMLElement): Promise<ProseMirrorView | null> {
    let pmViewFound: ProseMirrorView | null = null;

    const extractFromLView = (lv: NgLView): void => {
      if (!Array.isArray(lv)) return;
      for (let i = 0; i < lv.length; i++) {
        let cand: unknown;
        try {
          cand = lv[i];
        } catch {
          continue;
        }
        if (!cand || typeof cand !== "object" || cand instanceof Node) {
          continue;
        }
        try {
          if (isPmViewStruct(cand)) {
            pmViewFound = cand;
          } else {
            const view = findPmViewInEditor(cand);
            if (view) pmViewFound = view;
          }
        } catch {
          // Ignore opaque getters.
        }
        if (pmViewFound) return;
      }
    };

    const scanResolvedTree = (): void => {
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
            extractFromLView(p);
            if (pmViewFound) return;
            p = Array.isArray(p[3])
              ? p[3]
              : Array.isArray(p[15])
                ? p[15]
                : null;
          }
          cur = cur.parentElement;
        }
      }
    };

    scanResolvedTree();

    if (
      !pmViewFound &&
      !(runtimeState.ngLViewMap instanceof Map)
    ) {
      const sBtn =
        opts.trySettingsClick !== false
          ? document.querySelector('button[aria-label="Settings trigger"]')
          : null;
      if (isVisibleEnabled(sBtn)) {
        await withLViewMapCapture(async () => {
          sBtn.click();
          await delay(80);
        });
        if (typeof opts.onCloseSettings === "function") {
          await opts.onCloseSettings();
        } else {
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
      } else {
        const scope =
          (opts.hoverScopeSelector
            ? document.querySelector(opts.hoverScopeSelector)
            : null) || document;
        const tipEls = Array.from(
          scope.querySelectorAll("[mattooltip], button[aria-label]"),
        ).slice(0, 6);
        await withLViewMapCapture(async () => {
          await hoverProbe(tipEls, 80);
        });
      }
      scanResolvedTree();
    }

    if (
      !pmViewFound &&
      runtimeState.ngLViewMap instanceof Map
    ) {
      for (const lv of runtimeState.ngLViewMap.values()) {
        if (lv[0] instanceof Node && !lv[0].isConnected) continue;
        if (
          opts.excludeSelector &&
          lv[0] instanceof Element &&
          lv[0].closest(opts.excludeSelector)
        ) {
          continue;
        }
        extractFromLView(lv);
        if (pmViewFound) break;
      }
    }
    return pmViewFound;
  }

  const activePmTarget = await capturePromptView(tb);
  if (activePmTarget) {
    applyToPmView(activePmTarget, text);
    await delay(120);
    if (hasWritten()) return { ok: true, tier: "closure_pm" };
  }

  function findEditorView(): ProseMirrorView | null {
    const roots: unknown[] = [tb, tb.firstChild, tb.parentElement].filter(Boolean);
    for (const root of roots) {
      if (isPmViewStruct(root)) return root;
      let keys: string[] = [];
      try {
        keys = Object.getOwnPropertyNames(root);
      } catch {
        continue;
      }
      for (const k of keys) {
        if (k.startsWith("__ng") || k.startsWith("__zone")) continue;
        const val = readOwn(root, k);
        if (isPmViewStruct(val)) return val;
        if (
          val &&
          typeof val === "object" &&
          !(val instanceof Node) &&
          val !== window
        ) {
          let subKeys: string[] = [];
          try {
            subKeys = Object.getOwnPropertyNames(val);
          } catch {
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

  const view = findEditorView();
  if (view && applyToPmView(view, text)) {
    await delay(120);
    if (hasWritten()) return { ok: true, tier: "editor_view" };
  }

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
    const pasteEv = new ClipboardEvent("paste", {
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(pasteEv, "clipboardData", {
      value: {
        getData: (t: string) => (t === "text/plain" ? text : ""),
        types: ["text/plain"],
        files: [],
        items: [],
      },
    });
    tb.dispatchEvent(pasteEv);
    await delay(120);
    if (hasWritten()) return { ok: true, tier: "paste" };
  } catch {
    // Fall through to execCommand tier.
  }

  try {
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.selectNodeContents(tb);
      sel.removeAllRanges();
      sel.addRange(range);
      executePromptCommand("delete");
    } else {
      executePromptCommand("selectAll");
    }
    if (executePromptCommand("insertText", text)) {
      await delay(100);
      if (hasWritten()) {
        return { ok: true, tier: "exec_command" };
      }
    }
  } catch {
    // Fall through to the beforeinput tier.
  }

  try {
    tb.focus();
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.selectNodeContents(tb);
      sel.removeAllRanges();
      sel.addRange(range);
    }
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
    await delay(120);
    if (hasWritten()) return { ok: true, tier: "beforeinput" };
  } catch {
    // Fall through to direct DOM paragraph update.
  }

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
  await delay(220);
  return { ok: hasWritten(), tier: "dom_p" };
}
