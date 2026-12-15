// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Locate the enabled Flow generation submit button and compute its viewport click point.

import { readAngularTooltip } from "./angular";
import { findComposerWarning, findTextbox } from "./composer";
import { delay, elText, isVisibleEnabled } from "./dom";

/** Keep the first target without retaining a removed composer. */
let submitButton: WeakRef<HTMLElement> | undefined;

/** Compare the manual prompt without sending its text to progress logs. */
export function generationSubmitState(prompt: string, point?: { x: number; y: number } | null) {
  const box = findTextbox(false);
  const button = submitButton?.deref();
  const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
  const text = box && normalize(box instanceof HTMLTextAreaElement ? box.value : elText(box));
  const composer = text == null ? "unknown" : !text ? "empty" :
    text === normalize(prompt) ? "matching" : "changed";
  const hit = point && document.elementFromPoint(point.x, point.y);
  const enabled = Boolean((!point || (hit && button?.contains(hit))) && button?.isConnected && isVisibleEnabled(button) &&
    button.getAttribute("aria-busy") !== "true" && !/\/edit\//.test(location.pathname));
  return { composer, enabled };
}

/** Cover replacement loading nodes until CDP finishes the click. */
const LOADING_OVERLAY = "flow-loading-page, .projects-loading-container";

/** Holds the temporary rule and the original ARIA state until the CDP click ends. */
let pendingOverlay: { restore: () => void; timer: number } | null = null;

/** Restores the submit overlay once, even if the page removed it during the click. */
export function restoreSubmitOverlay(): boolean {
  const capture = pendingOverlay;
  if (!capture) return false;
  pendingOverlay = null;
  window.clearTimeout(capture.timer);
  capture.restore();
  return true;
}

/** Finds the enabled Start generation button, uncovers it if needed, and returns its viewport point. */
export async function submitGeneration(reclick = false): Promise<unknown> {
  const isVisible = (b: Element | null | undefined): b is HTMLElement =>
    Boolean(b instanceof HTMLElement && b.getClientRects().length > 0);

  const obscured = (detail: string) => ({
    ok: false,
    error: "submit_button_obscured",
    detail,
  });

  async function prepareTarget(
    btn: HTMLElement,
    method: string,
  ): Promise<unknown> {
    const inside = (el: Element | null) => el === btn || btn.contains(el);
    let dismissed = false;
    let blocker: HTMLElement | null = null;
    let blockedSince = 0;
    let hit: Element | null = null;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      if (attempt > 0) await delay(120);
      if (btn.isConnected) {
        btn.scrollIntoView({ block: "center", inline: "nearest" });
        await delay(40);
      }
      if (!btn.isConnected) {
        const current = reclick ? null : findStartButton();
        if (!current?.isConnected) {
          return { ok: false, error: "submit_button_detached", detail: method };
        }
        btn = current;
        blocker = null;
        continue;
      }
      const r = btn.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) {
        return { ok: false, error: "submit_button_zero_rect", detail: method };
      }
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      hit = document.elementFromPoint(cx, cy);
      const overlay = hit?.closest<HTMLElement>(LOADING_OVERLAY) ?? null;
      const fading = overlay?.className.includes("fade-out") ? overlay : null;
      if (fading !== blocker) {
        blocker = fading;
        blockedSince = performance.now();
      }
      let overlayClass: string | null = null;
      // A hidden tab can stop the fade animation before the overlay releases the button.
      if (
        fading &&
        !inside(hit) &&
        !fading.contains(btn) &&
        isVisibleEnabled(btn) &&
        performance.now() - blockedSince >= 2000
      ) {
        overlayClass = fading.className;
        const rule = document.createElement("style");
        rule.textContent = `${LOADING_OVERLAY} { pointer-events: none !important; }`;
        const ariaHidden = fading.getAttribute("aria-hidden");
        const restore = () => {
          rule.remove();
          if (ariaHidden === null) fading.removeAttribute("aria-hidden");
          else fading.setAttribute("aria-hidden", ariaHidden);
        };
        let scheduled = false;
        try {
          document.head.append(rule);
          fading.setAttribute("aria-hidden", "true");
          hit = document.elementFromPoint(cx, cy);
          if (!hit || !inside(hit) || !btn.isConnected || !isVisibleEnabled(btn)) {
            return obscured(
              `${method}: overlay=${overlayClass}, hit_tag=${hit?.tagName.toLowerCase() ?? "none"}`,
            );
          }
          // Allow 45 seconds for fallback cleanup. One CDP command can take 30 seconds.
          const timer = window.setTimeout(() => {
            if (pendingOverlay?.restore === restore) restoreSubmitOverlay();
          }, 45000);
          pendingOverlay = { restore, timer };
          scheduled = true;
        } finally {
          if (!scheduled) restore();
        }
      }
      if (hit && inside(hit) && isVisibleEnabled(btn)) {
        submitButton = new WeakRef(btn);
        return {
          ok: true,
          method,
          x: cx,
          y: cy,
          hit_tag: hit.tagName.toLowerCase(),
          hit_inside_btn: true,
          overlay_neutralized: overlayClass !== null,
          overlay_class: overlayClass,
        };
      }
      if (hit && !overlay && !inside(hit) && !dismissed) {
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
        dismissed = true;
      }
    }
    return obscured(`${method}: hit_tag=${hit?.tagName.toLowerCase() ?? "none"}`);
  }

  const onEditPage = /\/edit\//.test(location.pathname || "");
  const agentSelector =
    "flow-agent-panel, .agent-panel-wrapper, flow-creative-agent-prompt-box";
  const scopedSelectors = onEditPage
    ? [
        'flow-edit-video-prompt-box button[aria-label="Start generation"]',
        'flow-editor-page button[aria-label="Start generation"]',
        'flow-scene-builder button[aria-label="Start generation"]',
        'button[aria-label="Start generation"]',
      ]
    : [
        'flow-prompt-box flow-base-prompt-box button[aria-label="Start generation"]',
        'flow-prompt-box button[aria-label="Start generation"]',
      ];
  const warningRoots = (): ParentNode[] => {
    const roots: ParentNode[] = (
      onEditPage
        ? [
            document.querySelector("flow-edit-video-prompt-box"),
            document.querySelector("flow-editor-page"),
            document.querySelector("flow-scene-builder"),
          ]
        : [
            document.querySelector("flow-prompt-box flow-base-prompt-box"),
            document.querySelector("flow-prompt-box"),
          ]
    ).filter((el): el is Element => Boolean(el));
    roots.push(document);
    return roots;
  };
  const checkWarning = (): { ok: false; error: string; detail: string } | null => {
    const w = findComposerWarning(warningRoots(), !onEditPage);
    if (!w) return null;
    return {
      ok: false,
      error: w.kind === "credit" ? "credit_quota_exceeded" : "high_demand_warning",
      detail: w.detail,
    };
  };
  const findStartButton = (): HTMLElement | null => {
    for (const sel of scopedSelectors) {
      const match = Array.from(document.querySelectorAll(sel)).find(
        (b): b is HTMLElement => {
          if (!isVisible(b)) return false;
          if (!onEditPage && b.closest(agentSelector)) {
            return false;
          }
          return true;
        },
      );
      if (match) return match;
    }
    const fallback = Array.from(
      document.querySelectorAll('button[aria-label="Start generation"]'),
    ).find((b): b is HTMLElement => {
      if (!isVisible(b)) return false;
      if (!onEditPage && b.closest(agentSelector)) {
        return false;
      }
      return true;
    });
    return fallback ?? null;
  };

  if (reclick) {
    const button = submitButton?.deref();
    if (!button?.isConnected || !isVisibleEnabled(button) || checkWarning()) {
      return { ok: false, error: "submit_button_unavailable" };
    }
    return prepareTarget(button, "reclick");
  }

  for (let i = 0; i < 120; i += 1) {
    const exact = findStartButton();
    if (isVisibleEnabled(exact)) {
      return await prepareTarget(exact, "aria_start_generation");
    }
    const warning = checkWarning();
    if (warning) return warning;
    if (exact && isVisible(exact)) {
      await delay(100);
    } else {
      break;
    }
  }

  const warningAfter = checkWarning();
  if (warningAfter) return warningAfter;

  const exactAfter = findStartButton();
  if (exactAfter && isVisible(exactAfter) && !isVisibleEnabled(exactAfter)) {
    const reason = readAngularTooltip(exactAfter);
    const visiblePm = Array.from(document.querySelectorAll(".ProseMirror")).find(
      (el) => el.getClientRects().length > 0 && (!onEditPage ? !el.closest(agentSelector) : true),
    );
    const detail = [
      reason,
      ((visiblePm || document.querySelector(".ProseMirror"))?.textContent || "").slice(
        0,
        40,
      ),
    ]
      .filter(Boolean)
      .join(" | ");
    return { ok: false, error: "start_generation_disabled", detail };
  }

  const btns = Array.from(document.querySelectorAll('button, [role="button"]'));
  const createBtn = btns.find((b): b is HTMLElement => {
    if (b.tagName === "A" || !isVisibleEnabled(b)) return false;
    if (!onEditPage && b.closest(agentSelector)) {
      return false;
    }
    if (
      b.closest(
        'flow-credit-warning-button, flow-high-demand-warning-button, .cdk-overlay-pane, [role="menu"], [role="listbox"], nav, aside',
      )
    ) {
      return false;
    }
    const label = (
      b.getAttribute("aria-label") ||
      elText(b) ||
      b.getAttribute("title") ||
      ""
    ).trim();
    if (
      /create with google flow|new project|create tool|create collection|create project|redo extend|done editing|create\s+(?:image|video|character|scene)/i.test(
        label,
      )
    ) {
      return false;
    }
    if (/\b(?:start generation|generate|extend|create)\b/i.test(label)) {
      return true;
    }
    return b.tagName === "BUTTON" && /\barrow_forward\b/i.test(label);
  });
  if (!createBtn) return { ok: false, error: "submit_button_not_found" };
  return await prepareTarget(createBtn, "fallback_button");
}
