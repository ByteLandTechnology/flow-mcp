// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Read the ingredients that are attached to the Flow prompt box.

import { readOwn } from "./angular";
import { promptItemsFormat, type PromptItemsFormat } from "./frontend_builds";

/** Values of the item state that mean the item cannot be submitted. */
const BLOCKED_STATE = /^(?:INVALID|ERROR|FAILED|PENDING|LOADING|MISSING)(?:_|$)|_NOT_SUPPORTED$/i;

/** Returns the prompt store that the project page holds, or undefined. */
function promptStore(page: unknown, format: PromptItemsFormat): unknown {
  return readOwn(page, format.store);
}

/** Returns the attached items of the prompt box, or null when the active build is not verified or the page has no store. */
export function readPromptItems(page: unknown): Array<Record<string, unknown>> | null {
  const format = promptItemsFormat();
  if (!format) return null;
  const group = readOwn(promptStore(page, format), format.group);
  const all = readOwn(group, "all");
  const items = typeof all === "function" ? (all as () => unknown).call(group) : null;
  return Array.isArray(items) ? items : null;
}

/** Returns the generation mode of the prompt store, such as `VIDEO_FRAMES`, or an empty string. */
export function readPromptMode(page: unknown): string {
  const format = promptItemsFormat();
  if (!format) return "";
  const mode = readOwn(readOwn(promptStore(page, format), "config"), "mode");
  return typeof mode === "function" ? String((mode as () => unknown)() ?? "") : "";
}

/** Returns the frame slot of an attached item, or undefined when the item has none. */
export function itemSlot(item: unknown): string | undefined {
  const format = promptItemsFormat();
  const slot = format ? readOwn(item, format.slot) : undefined;
  return typeof slot === "string" ? slot : undefined;
}

/** Returns true while an attached item loads or when its state says that it cannot be submitted. */
export function itemNotReady(item: unknown): boolean {
  if (readOwn(item, "isLoading") === true) return true;
  const format = promptItemsFormat();
  const state = format ? readOwn(item, format.state) : undefined;
  return typeof state === "string" && BLOCKED_STATE.test(state);
}
