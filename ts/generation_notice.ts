// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Reads the failure notices that Flow shows when it refuses or cannot run a generation.
//
// A refused generation makes no tile, so a job that only watches tiles waits until its
// time limit. The notice text tells the job at once that Flow will not make the media.
// Flow shows such text in snackbars, banners, alerts, and dialogs.

import { elText } from "./dom";

/** Elements that can hold a notice for the user. */
export const NOTICE_SELECTOR = [
  "flow-snackbar",
  "simple-snack-bar",
  "mat-snack-bar-container",
  "[matsnackbarlabel]",
  '[role="alert"]',
  '[role="alertdialog"]',
  '[role="dialog"]',
  '[role="status"]',
  "[aria-live]",
].join(", ");

/** Notice text that tells that a generation failed or that Flow refused it. */
export const FAILURE_PATTERN =
  /violate our policies|was blocked because|can't generate|couldn't generate|failed to generate|unusual activity|try a different prompt/i;

/** Notice text that tells that Flow stopped the account for unusual activity. */
export const FLAGGED_PATTERN = /unusual activity|suspicious activity|automated (?:queries|traffic)/i;

/** Notice text that tells that Flow refused the content of the request. */
export const REFUSED_PATTERN = /violate our policies|was blocked because|try a different prompt/i;

/** Most characters of one notice in a result. */
export const NOTICE_LIMIT = 400;

/** Returns the visible notice texts that tell of a failed or refused generation. */
export function generationNotices(): string[] {
  const texts = new Set<string>();
  for (const el of document.querySelectorAll(NOTICE_SELECTOR)) {
    if (el.getClientRects().length === 0) continue;
    const text = elText(el);
    if (text && FAILURE_PATTERN.test(text)) texts.add(text.slice(0, NOTICE_LIMIT));
  }
  return [...texts];
}
