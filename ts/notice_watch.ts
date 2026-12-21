// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Records the notices that appear on the page after an operation starts.
//
// A notice that the page showed before the start does not count, but the same text in a
// new element counts. Thus a second refusal with the same text is not lost. A notice that
// shows for a short time is recorded too, because a mutation observer sees it.

import { elText } from "./dom";
import {
  FAILURE_PATTERN,
  FLAGGED_PATTERN,
  NOTICE_LIMIT,
  NOTICE_SELECTOR,
  REFUSED_PATTERN,
} from "./generation_notice";

/** Surfaces that hold notices: the notice elements and the overlay container. */
const SURFACE_SELECTOR = `${NOTICE_SELECTOR}, .cdk-overlay-pane`;

/** Elements whose text is never a notice: tooltips, menus, and lists. */
const IGNORED_SELECTOR =
  '[role="tooltip"], mat-tooltip-component, .mat-mdc-tooltip, .mdc-tooltip, [role="menu"], [role="listbox"]';

/** Text of controls that the page shows in the overlay before each submit. */
const IGNORED_TEXT = /^(?:prompt must be provided|generating will use \d+ credits?)\b/i;

/** Most notices that one watch keeps. */
const ENTRY_LIMIT = 30;

/** One notice that appeared after the start. */
export interface NoticeEntry {
  /** Notice text. */
  text: string;
  /** Milliseconds from the start of the watch. */
  at_ms: number;
}

/** Classification of a notice that tells of a failure. */
export interface NoticeFailure {
  /** Stable error code for the caller. */
  code: string;
  /** Notice text. */
  text: string;
}

/** A running notice watch. */
export interface NoticeWatch {
  /** Notices in order of appearance. */
  entries: NoticeEntry[];
  /** Stops the watch. */
  stop: () => void;
}

/** Returns the notice surface that holds `node`, or null. */
function surfaceOf(node: Node): Element | null {
  const el = node instanceof Element ? node : node.parentElement;
  if (!el) return null;
  if (el.closest(IGNORED_SELECTOR)) return null;
  return el.closest(SURFACE_SELECTOR);
}

/** Starts to record new notices. */
export function startNoticeWatch(): NoticeWatch {
  const started = performance.now();
  const seen = new WeakMap<Element, string>();
  for (const el of document.querySelectorAll(SURFACE_SELECTOR)) seen.set(el, elText(el));
  const entries: NoticeEntry[] = [];
  const dirty = new Set<Element>();
  let scheduled = false;

  const flush = () => {
    scheduled = false;
    for (const el of dirty) {
      const text = elText(el).slice(0, NOTICE_LIMIT);
      if (!text || seen.get(el) === text || IGNORED_TEXT.test(text)) continue;
      seen.set(el, text);
      if (entries.some((e) => e.text === text && performance.now() - started - e.at_ms < 1000)) {
        continue;
      }
      if (entries.length < ENTRY_LIMIT) {
        entries.push({ text, at_ms: Math.round(performance.now() - started) });
      }
    }
    dirty.clear();
  };
  const mark = (node: Node) => {
    const surface = surfaceOf(node);
    if (surface) dirty.add(surface);
    if (node instanceof Element) {
      for (const inner of node.querySelectorAll(SURFACE_SELECTOR)) {
        if (!inner.closest(IGNORED_SELECTOR)) dirty.add(inner);
      }
    }
  };
  const observer = new MutationObserver((records) => {
    for (const rec of records) {
      if (rec.type === "childList") rec.addedNodes.forEach(mark);
      else mark(rec.target);
    }
    if (dirty.size > 0 && !scheduled) {
      scheduled = true;
      setTimeout(flush, 60);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  return {
    entries,
    stop: () => {
      flush();
      observer.disconnect();
    },
  };
}

/** Returns the first notice that tells of a failure, with its error code. */
export function noticeFailure(entries: NoticeEntry[]): NoticeFailure | null {
  for (const entry of entries) {
    if (FLAGGED_PATTERN.test(entry.text)) return { code: "account_flagged", text: entry.text };
  }
  for (const entry of entries) {
    if (REFUSED_PATTERN.test(entry.text)) return { code: "generation_refused", text: entry.text };
    if (FAILURE_PATTERN.test(entry.text)) return { code: "generation_failed", text: entry.text };
  }
  return null;
}
