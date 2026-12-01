// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Composer host, prompt textbox, and settings overlay helpers.

import { isLiveLView, readAngularTooltip, readOwn, resolveLView, withLViewMapCapture } from "./angular";
import { delay, elText, isDisabledProp, isVisibleEnabled } from "./dom";
import { frontendBuild, promptComposerFormat, readBuildLabel } from "./frontend_builds";
import { runtimeState } from "./state";
import type {
  BasePromptBoxInstance,
  BooleanOverlaySignal,
  NgLView,
  ProjectPageInstance,
  PromptBoxHost,
} from "./types";

/** Selector matching editable prompt textboxes in Flow composer UI. */
const TEXTBOX_SELECTOR =
  '.ProseMirror[contenteditable="true"], [role="textbox"][contenteditable="true"], [contenteditable="true"], textarea';

/** Non-composer panels excluded from manual and edit prompt queries on all routes. */
export const NON_COMPOSER_PANELS =
  "flow-agent-panel, .agent-panel-wrapper, flow-creative-agent-prompt-box, flow-applet-chat-sidebar, flow-applet-prompt-box, flow-editor-side-panel, flow-editor-history-panel, flow-comments-panel, .embedded-comments-panel, flow-comment-region-overlay, flow-comment-timeline-lane";

/** Host elements for image and video edit prompt boxes. */
export const EDIT_PROMPT_BOX_SELECTOR =
  "flow-edit-image-prompt-box, flow-edit-video-prompt-box";

/** Returns true when `pathname` is an asset editor or scene builder route. */
export function isEditOrSceneRoute(
  pathname: string = location.pathname || "",
): boolean {
  return /\/(?:edit|scene)\//.test(pathname);
}

/** Detected quota or high-demand warning button inside a Flow composer. */
export interface ComposerWarning {
  /** Warning category (`"credit"` or `"high_demand"`). */
  kind: "credit" | "high_demand";
  /** Human-readable warning message extracted from DOM or Angular tooltips. */
  detail: string;
}

/** Finds a visible textbox in a composer root outside Agent, side, and comment panels. */
function composerTextbox(root: ParentNode | null): HTMLElement | null {
  return Array.from(root?.querySelectorAll(TEXTBOX_SELECTOR) ?? []).find(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      el.getClientRects().length > 0 &&
      !isDisabledProp(el) &&
      !el.closest(NON_COMPOSER_PANELS),
  ) ?? null;
}

/** Finds the active visible prompt textbox for generation or edit composers. */
export function findTextbox(editFlag: boolean): HTMLElement | null {
  const roots = editFlag
    ? [
        ...Array.from(document.querySelectorAll(EDIT_PROMPT_BOX_SELECTOR)),
        ...Array.from(
          document.querySelectorAll("flow-editor-page, flow-scene-builder"),
        ),
      ]
    : Array.from(
        document.querySelectorAll(
          "flow-prompt-box flow-base-prompt-box, flow-prompt-box",
        ),
      );
  for (const root of roots) {
    const hit = composerTextbox(root);
    if (hit) return hit;
  }
  return composerTextbox(document);
}

/** Closes the active Agent panel and waits for the manual prompt to become editable. */
export async function ensureManualComposer(): Promise<HTMLElement | null> {
  const clicked = new WeakSet<HTMLElement>();
  const hosts = new WeakSet<PromptBoxHost>();
  for (let attempt = 0; attempt < 40; attempt++) {
    const prompt = document.querySelector("flow-prompt-box");
    const textbox = composerTextbox(prompt);
    if (textbox) return textbox;

    const panel = document.querySelector("flow-agent-panel, .agent-panel-wrapper");
    const close = Array.from(panel?.querySelectorAll('button, [role="button"]') ?? []).find(
      (button): button is HTMLElement => isVisibleEnabled(button) &&
        /^(close(?: (?:agent )?panel)?|switch to manual|exit agent)$/i.test(
          (button.getAttribute("aria-label") || elText(button)).trim(),
        ),
    );
    const toggle = Array.from(prompt?.querySelectorAll(
      'flow-agent-mode-toggle-chip button[aria-pressed="true"], flow-agent-mode-switch button[aria-pressed="true"], flow-creative-agent-prompt-box flow-agent-mode-toggle-chip button',
    ) ?? []).find(isVisibleEnabled);
    const control = [close, toggle].find(
      (button): button is HTMLElement => Boolean(button && !clicked.has(button)),
    );
    if (control) {
      clicked.add(control);
      await withLViewMapCapture(async () => {
        control.click();
        await delay(100);
      });
      continue;
    }
    if (prompt) {
      const host = findPromptBoxHost(findProjectPageInstance());
      if (host && !hosts.has(host)) {
        hosts.add(host);
        try {
          const fmt = promptComposerFormat();
          const isAgentFn = readOwn(host, fmt.hostIsAgent);
          const toggleFn = readOwn(host, fmt.hostToggleAgent);
          if (typeof isAgentFn === "function" && isAgentFn.call(host) && typeof toggleFn === "function") {
            toggleFn.call(host);
          }
        } catch {
          // Wait for the prompt box if its required inputs are still loading.
        }
      }
    }
    await delay(100);
  }
  return null;
}

/** Finds the live `flow-project-page` Angular component instance. */
export function findProjectPageInstance(): ProjectPageInstance | null {
  const fmt = promptComposerFormat();
  const pageName = frontendBuild(readBuildLabel())?.operations.project_upload?.page.page ?? "uu";
  const pageCtor = readOwn(readOwn(window, "default_AiSandboxAngularFrontend"), pageName);
  const isProjPage = (cand: unknown): cand is ProjectPageInstance => {
    if (!cand || typeof cand !== "object" || cand instanceof Node) return false;
    if (typeof pageCtor === "function" && cand instanceof pageCtor) return true;
    const obj = cand as Partial<ProjectPageInstance>;
    return (
      (Boolean(readOwn(cand, fmt.promptState)) &&
        (typeof obj.he?.mutate === "function" || typeof obj.ub?.mutate === "function")) ||
      typeof readOwn(cand, fmt.pagePromptHost) === "function"
    );
  };
  const scanLv = (lv: unknown): ProjectPageInstance | null =>
    Array.isArray(lv) ? lv.find((c): c is ProjectPageInstance => isProjPage(c)) || null : null;

  const pgEl = document.querySelector("flow-project-page");
  if (pgEl) {
    let p: NgLView | null = resolveLView(pgEl);
    for (let d = 0; d < 6 && Array.isArray(p); d += 1) {
      const hit = scanLv(p);
      if (hit) return hit;
      p = Array.isArray(p[3]) ? p[3] : Array.isArray(p[15]) ? p[15] : null;
    }
  }
  if (runtimeState.ngLViewMap instanceof Map) {
    for (const lv of runtimeState.ngLViewMap.values()) {
      if (!isLiveLView(lv)) continue;
      const hit = scanLv(lv);
      if (hit) return hit;
    }
  }
  return null;
}

/** Type guard for the Angular prompt box host managing manual/agent toggle state. */
function isPromptBoxHost(cand: unknown): cand is PromptBoxHost {
  if (!cand || typeof cand !== "object" || cand instanceof Node) return false;
  const fmt = promptComposerFormat();
  return (
    typeof readOwn(cand, fmt.hostToggleAgent) === "function" &&
    typeof readOwn(cand, fmt.hostIsAgent) === "function"
  );
}

/** Finds the live `flow-prompt-box` host component instance. */
export function findPromptBoxHost(projPage: ProjectPageInstance | null): PromptBoxHost | null {
  if (projPage) {
    const getHost = readOwn(projPage, promptComposerFormat().pagePromptHost);
    if (typeof getHost === "function") {
      try {
        const host = getHost.call(projPage);
        if (isPromptBoxHost(host)) return host;
      } catch {
        // Fall through to LView scanning.
      }
    }
  }
  const scanLvForHost = (lv: unknown): PromptBoxHost | null => {
    if (!Array.isArray(lv)) return null;
    for (const cand of lv) {
      if (isPromptBoxHost(cand)) return cand;
      if (Array.isArray(cand) && typeof cand[1] === "object") {
        for (const sub of cand) {
          if (isPromptBoxHost(sub)) return sub;
        }
      }
    }
    return null;
  };
  const pbEl = document.querySelector("flow-prompt-box");
  if (pbEl) {
    const pbNodes = [
      pbEl,
      pbEl.firstElementChild,
      pbEl.querySelector("flow-prompt-box-drop-zone"),
      pbEl.querySelector("flow-prompt-box-instruction-card-wrapper"),
      pbEl.querySelector("flow-base-prompt-box"),
      pbEl.querySelector("flow-creative-agent-prompt-box"),
    ].filter((n): n is Element => Boolean(n));
    for (const node of pbNodes) {
      let p: NgLView | null = resolveLView(node);
      for (let d = 0; d < 6 && Array.isArray(p); d += 1) {
        const hit = scanLvForHost(p);
        if (hit) return hit;
        p = Array.isArray(p[3]) ? p[3] : Array.isArray(p[15]) ? p[15] : null;
      }
    }
  }
  if (runtimeState.ngLViewMap instanceof Map) {
    for (const lv of runtimeState.ngLViewMap.values()) {
      if (!isLiveLView(lv)) continue;
      const hit = scanLvForHost(lv);
      if (hit) return hit;
    }
  }
  return null;
}

/** Type guard for `flow-base-prompt-box` controller instances. */
function isBasePromptBoxInst(cand: unknown): cand is BasePromptBoxInstance {
  if (!cand || typeof cand !== "object" || cand instanceof Node) return false;
  const fmt = promptComposerFormat();
  const hasSubmit = typeof readOwn(cand, fmt.submit) === "function";
  const hasCanSubmit = typeof readOwn(cand, fmt.canSubmit) === "function";
  const hasEditor = typeof readOwn(cand, fmt.richEditor) === "function";
  const overlay = readOwn(cand, fmt.settingsOverlay) as BooleanOverlaySignal | undefined;
  const hasOverlay = typeof overlay?.set === "function";
  return Boolean(
    readOwn(cand, fmt.promptState) &&
      ((hasSubmit && hasCanSubmit) ||
        (hasCanSubmit && (hasEditor || hasOverlay)) ||
        (hasEditor && hasSubmit)),
  );
}

/** Walks up parent elements and LViews from `startEl` to find a `BasePromptBoxInstance`. */
function scanElementForBasePromptBox(startEl: Element | null): BasePromptBoxInstance | null {
  if (!startEl || startEl.closest(NON_COMPOSER_PANELS)) return null;
  let cur: Element | null = startEl;
  for (let depth = 0; depth < 6 && cur; depth += 1) {
    if (cur.closest(NON_COMPOSER_PANELS)) break;
    let lv: NgLView | null = resolveLView(cur);
    for (let pDepth = 0; pDepth < 6 && Array.isArray(lv); pDepth += 1) {
      for (const cand of lv) {
        if (isBasePromptBoxInst(cand)) return cand;
      }
      lv = Array.isArray(lv[3]) ? lv[3] : Array.isArray(lv[15]) ? lv[15] : null;
    }
    cur = cur.parentElement;
  }
  return null;
}

/** Resolves the active manual or edit `BasePromptBoxInstance`. */
export function findLiveBasePromptBox(
  editFlag: boolean,
  promptBoxHost: PromptBoxHost | null,
): BasePromptBoxInstance | null {
  if (!editFlag) {
    if (promptBoxHost) {
      const getManualBox = readOwn(promptBoxHost, promptComposerFormat().hostManualBox);
      if (typeof getManualBox === "function") {
        try {
          const direct = getManualBox.call(promptBoxHost);
          if (isBasePromptBoxInst(direct)) return direct;
        } catch {
          // Fall through to DOM scan.
        }
      }
    }
    const manualCandidates = Array.from(
      document.querySelectorAll("flow-prompt-box flow-base-prompt-box"),
    ).filter((el) => !el.closest(NON_COMPOSER_PANELS));
    for (const el of manualCandidates) {
      const hit = scanElementForBasePromptBox(el);
      if (hit) return hit;
    }
    return null;
  }
  const editCandidates = Array.from(
    document.querySelectorAll(
      "flow-edit-image-prompt-box flow-base-prompt-box, flow-edit-video-prompt-box flow-base-prompt-box, flow-edit-image-prompt-box, flow-edit-video-prompt-box, flow-editor-page flow-base-prompt-box, flow-scene-builder flow-base-prompt-box",
    ),
  ).filter((el) => !el.closest(NON_COMPOSER_PANELS));
  const ordered = [
    ...editCandidates.filter((el) => el.getClientRects().length > 0),
    ...editCandidates.filter((el) => el.getClientRects().length === 0),
  ];
  for (const el of ordered) {
    const hit = scanElementForBasePromptBox(el);
    if (hit) return hit;
  }
  return null;
}

/** Returns true when a custom warning element or one of its children is visible on screen. */
function isWarningElementVisible(el: Element, excludeNonComposer: boolean): boolean {
  if (!(el instanceof HTMLElement) || !el.isConnected) return false;
  if (el.closest('[hidden], [aria-hidden="true"]')) return false;
  if (excludeNonComposer && el.closest(NON_COMPOSER_PANELS)) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  if (el.getClientRects().length > 0) return true;
  for (const child of el.querySelectorAll("*")) {
    if (!(child instanceof HTMLElement)) continue;
    const childStyle = window.getComputedStyle(child);
    if (
      childStyle.display !== "none" &&
      childStyle.visibility !== "hidden" &&
      child.getClientRects().length > 0
    ) {
      return true;
    }
  }
  return false;
}

/** Finds a visible quota or high-demand warning button in `roots`, ignoring hidden Agent panels. */
export function findComposerWarning(
  roots: ParentNode[],
  excludeAgent = true,
): ComposerWarning | null {
  for (const root of roots) {
    const warnings = Array.from(
      root.querySelectorAll(
        "flow-credit-warning-button, flow-high-demand-warning-button",
      ),
    );
    const hit = warnings.find((el) => isWarningElementVisible(el, excludeAgent));
    if (!hit) continue;
    const tag = hit.tagName.toLowerCase();
    const kind: "credit" | "high_demand" =
      tag === "flow-credit-warning-button" ? "credit" : "high_demand";
    const innerBtn = hit.querySelector('button, [role="button"]');
    const tooltip = readAngularTooltip(hit) || readAngularTooltip(innerBtn);
    const aria = (
      hit.getAttribute("aria-label") ||
      innerBtn?.getAttribute("aria-label") ||
      ""
    ).trim();
    const text = elText(hit)
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s && !/^(?:warning|error|bolt|info|spark|upgrade)$/i.test(s))
      .join(" ");
    const detail =
      tooltip ||
      aria ||
      text ||
      (kind === "credit"
        ? "Insufficient Flow AI credits"
        : "Google Flow model is under high demand");
    return { kind, detail };
  }
  return null;
}

/** Returns true while the generation settings overlay or controls are visible. */
export function settingsOpen(): boolean {
  return Boolean(
    document.querySelector(
      '.settings-content-overlay, flow-prompt-box-settings, [aria-label="Mode"], [aria-label="Aspect ratio"], [aria-label="Output count"], button[aria-label="Select model family"]',
    ),
  );
}

/** Closes the open model family dropdown panel if visible. */
export async function closeModelMenu(): Promise<void> {
  for (let step = 0; step < 3; step += 1) {
    if (
      !document.querySelector(
        ".flow-model-picker-panel, .settings-menu-backdrop",
      )
    ) {
      break;
    }
    const menuBackdrop = document.querySelector(".settings-menu-backdrop");
    if (menuBackdrop instanceof HTMLElement) {
      menuBackdrop.click();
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
    }
    for (let i = 0; i < 8; i += 1) {
      if (
        !document.querySelector(
          ".flow-model-picker-panel, .settings-menu-backdrop",
        )
      ) {
        break;
      }
      await delay(50);
    }
  }
}

/** Closes any open model picker menu and the prompt box settings overlay. */
export async function closeSettingsAndMenus(): Promise<void> {
  await closeModelMenu();
  if (!settingsOpen()) return;
  const onEdit = isEditOrSceneRoute();
  const baseEl = Array.from(
    document.querySelectorAll(
      "flow-prompt-box flow-base-prompt-box, flow-edit-image-prompt-box flow-base-prompt-box, flow-edit-video-prompt-box flow-base-prompt-box, flow-base-prompt-box",
    ),
  ).find((el) => !el.closest(NON_COMPOSER_PANELS)) ?? null;
  const fmt = promptComposerFormat();
  const readOverlay = (cand: unknown): BooleanOverlaySignal | null => {
    const sig = readOwn(cand, fmt.settingsOverlay) as BooleanOverlaySignal | undefined;
    return typeof sig?.set === "function" ? sig : null;
  };
  const findBaseInst = (lv: NgLView): BasePromptBoxInstance | null => {
    for (const cand of lv) {
      if (cand && typeof cand === "object" && !(cand instanceof Node) && readOverlay(cand)) {
        return cand as BasePromptBoxInstance;
      }
    }
    return null;
  };
  let baseInst: BasePromptBoxInstance | null = findLiveBasePromptBox(
    onEdit,
    onEdit ? null : findPromptBoxHost(findProjectPageInstance()),
  );
  if (baseInst && !readOverlay(baseInst)) {
    baseInst = null;
  }
  if (!baseInst && baseEl) {
    let p: NgLView | null = resolveLView(baseEl);
    for (let d = 0; d < 6 && Array.isArray(p); d += 1) {
      baseInst = findBaseInst(p);
      if (baseInst) break;
      p = Array.isArray(p[3]) ? p[3] : Array.isArray(p[15]) ? p[15] : null;
    }
  }
  if (!baseInst && runtimeState.ngLViewMap instanceof Map) {
    for (const lv of runtimeState.ngLViewMap.values()) {
      if (!isLiveLView(lv)) continue;
      if (lv[0] instanceof Element && lv[0].closest(NON_COMPOSER_PANELS)) {
        continue;
      }
      baseInst = findBaseInst(lv);
      if (baseInst) break;
    }
  }
  const overlaySignal = readOverlay(baseInst);
  if (overlaySignal?.set) {
    try {
      overlaySignal.set(false);
    } catch {
      // Ignore disposed signal writes and fall back to DOM toggle.
    }
    await delay(80);
  }
  if (settingsOpen()) {
    const sBtn = Array.from(
      document.querySelectorAll(
        'flow-prompt-box button[aria-label="Settings trigger"], button[aria-label="Settings trigger"]',
      ),
    ).find((el) => !el.closest(NON_COMPOSER_PANELS)) ?? null;
    if (isVisibleEnabled(sBtn)) {
      sBtn.click();
      await delay(80);
    }
  }
  if (settingsOpen()) {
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
  }
  for (let i = 0; i < 10; i += 1) {
    if (
      !settingsOpen() &&
      !document.querySelector(".cdk-overlay-backdrop, .settings-content-overlay")
    ) {
      break;
    }
    await delay(50);
  }
}

/** Returns true when `el` is connected, visible on screen, and outside non-composer panels. */
export function isVisibleOutsideNonComposer(
  el: Element | null | undefined,
): el is HTMLElement {
  if (!(el instanceof HTMLElement) || !el.isConnected) return false;
  if (el.closest('[hidden], [aria-hidden="true"]')) return false;
  if (el.closest(NON_COMPOSER_PANELS)) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  return el.getClientRects().length > 0;
}

/** Reads a blocking `.too-long-overlay` or composer alert message from the active editor view. */
export function readComposerAlert(includePageAlerts: boolean): string | null {
  const primaryAlerts = Array.from(
    document.querySelectorAll(
      `.too-long-overlay, flow-edit-video-prompt-box [role="alert"], flow-edit-image-prompt-box [role="alert"]`,
    ),
  );
  for (const el of primaryAlerts) {
    if (!isVisibleOutsideNonComposer(el)) continue;
    const msg = elText(el).replace(/\s+/g, " ").trim();
    if (msg) return msg;
  }
  if (!includePageAlerts) return null;
  const pageAlerts = Array.from(
    document.querySelectorAll(
      'flow-editor-page [role="alert"], flow-scene-builder [role="alert"], flow-alert-dialog [role="dialog"], flow-alert-dialog',
    ),
  );
  for (const el of pageAlerts) {
    if (!isVisibleOutsideNonComposer(el)) continue;
    const msg = elText(el).replace(/\s+/g, " ").trim();
    if (msg) return msg;
  }
  return null;
}

/** Reads the disabled submit reason string from a `PromptState` instance. */
export function readPromptStateReason(state: unknown): string {
  if (!state || typeof state !== "object") return "";
  const fmt = promptComposerFormat();
  const validator = readOwn(state, fmt.validator);
  const reasonFn = readOwn(validator, fmt.validatorReason);
  return typeof reasonFn === "function"
    ? String(reasonFn.call(validator) || "").trim()
    : "";
}

