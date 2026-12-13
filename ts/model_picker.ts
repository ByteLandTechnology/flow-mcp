// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Match a requested model name to one option of the Google Flow model picker.

import { elText, isVisibleEnabled } from "./dom";

/** Selector of the elements that can hold one model option. */
const OPTION_SELECTOR =
  'button, [role="tab"], [role="option"], [role="menuitem"], [role="radio"], .model-select-option';

/** Controls that open menus. They are not model options. */
const EXCLUDED_ARIA = new Set(["Select model family", "Settings trigger"]);

/** One visible option in the picker. */
interface ModelOption {
  /** Element to click. */
  element: HTMLElement;
  /** Display name for messages, without emoji and icon words. */
  name: string;
  /** Normalized text lines of the option. */
  keys: string[];
}

/** Result of a model match. Either `click` is set, or `error` explains the failure. */
export interface ModelMatch {
  /** Clicks the matched option. */
  click?: () => void;
  /** Error code with the available names, for example `model_not_found:A|B`. */
  error?: string;
}

/** Keeps only lower case letters and digits so that `nano-banana-3` equals `Nano Banana 3`. */
export function normalizeModelName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/** Reads the visible options of a picker or settings pane. */
function readOptions(root: ParentNode): ModelOption[] {
  const found = new Map<string, ModelOption>();
  for (const element of Array.from(root.querySelectorAll(OPTION_SELECTOR))) {
    if (!(element instanceof HTMLElement) || !isVisibleEnabled(element)) continue;
    if (EXCLUDED_ARIA.has((element.getAttribute("aria-label") || "").trim())) continue;
    const lines = [
      (element.getAttribute("aria-label") || "").trim(),
      ...elText(element).split(/\r?\n/).map((line) => line.trim()),
    ].filter(Boolean);
    const keys = lines.map(normalizeModelName).filter(Boolean);
    if (keys.length === 0) continue;
    const name = (lines.find((line) => normalizeModelName(line).length > 2) ?? lines[0])
      .replace(/[^\p{L}\p{N}.\-_ ]+/gu, "")
      .trim();
    if (!found.has(name.toLowerCase())) found.set(name.toLowerCase(), { element, name, keys });
  }
  return [...found.values()];
}

/** Matches `requested` by exact name first, then by one prefix, then by one fragment. */
export function matchModelOption(root: ParentNode, requested: string): ModelMatch {
  const target = normalizeModelName(requested);
  const options = readOptions(root);
  const names = options.map((option) => option.name).join("|");
  if (!target) return { error: `model_not_found:${names}` };
  const exact = options.filter((option) => option.keys.includes(target));
  if (exact.length > 0) return { click: () => exact[0].element.click() };
  for (const test of [
    (key: string) => key.startsWith(target),
    (key: string) => key.includes(target),
  ]) {
    const hits = options.filter((option) => option.keys.some(test));
    if (hits.length === 1) return { click: () => hits[0].element.click() };
    if (hits.length > 1) {
      return { error: `model_ambiguous:${hits.map((option) => option.name).join("|")}` };
    }
  }
  return { error: `model_not_found:${names}` };
}
