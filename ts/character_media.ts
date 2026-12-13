// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Attach project assets, upload references, and generate character looks.

import {
  pickerAssetMatches, pickerElementMatches, readOwn, resolveLView,
  withLViewMapCapture, type PickerMatchTarget,
} from "./angular";
import { clearPreviewSlot } from "./character_extra";
import {
  clickButtonByRegex, delay, dismissOverlay, elText, findSnackbarMatch,
  fifeBase, hoverProbe, isVisibleEnabled, legacyMedia, pickTileUrl, setNativeValue,
} from "./dom";
import { characterPreviewFormat, frontendBuild, readBuildLabel } from "./frontend_builds";
import { writePromptBox } from "./prompt_writer";
import { runtimeState } from "./state";
import type { CharacterMediaOpRequest, FlowMediaPayload, NgLView } from "./types";

/** Image slot in the character editor. */
type CharacterSlot = "portrait" | "body";

/** Maximum wait for the editor to select and load an upload slot. */
const UPLOAD_SLOT_TIMEOUT_MS = 30_000;

/** Selector for editor controls that are outside the character preview slot action area. */
const NON_SLOT_CONTROL_SELECTOR =
  "flow-slot-chip-button, flow-character-form, flow-edit-character-footer, flow-character-prompt-box";

/** Finds a visible enabled button inside the character preview panel matching `re`. */
function findPreviewSlotActionButton(re: RegExp): HTMLElement | null {
  for (const root of document.querySelectorAll("flow-character-preview-panel, flow-character-image-preview")) {
    const hit = Array.from(root.querySelectorAll('button, flow-button, [role="button"]')).find(
      (el): el is HTMLElement => {
        if (el.closest(NON_SLOT_CONTROL_SELECTOR) || !isVisibleEnabled(el)) return false;
        const aria = (el.getAttribute("aria-label") || el.getAttribute("title") || "").trim();
        const raw = elText(el);
        const tail = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).pop() || "";
        return re.test(aria) || re.test(raw) || re.test(tail);
      },
    );
    if (hit) {
      const inner = hit.tagName === "FLOW-BUTTON" ? hit.querySelector("button") : null;
      return inner instanceof HTMLElement ? inner : hit;
    }
  }
  return null;
}

/** Character preview panel used to open the native picker and read slot state. */
interface CharacterPreview {
  /** Opens the picker for the active slot. */
  upload: () => unknown;
  /** Reads one slot's media record. */
  media: (slot: CharacterSlot) => FlowMediaPayload | null | undefined;
  /** Reads the source URL of the active slot. */
  source: () => unknown;
  /** Reads the loading state of the active slot. */
  busy: () => unknown;
}

/** Snapshot of character preview slot state read from component signals and DOM. */
interface PreviewSlotState {
  /** Resolved preview component instance when mounted. */
  previewComp: CharacterPreview | null;
  /** Media record for the selected slot (`portrait` or `body`). */
  slotMedia: FlowMediaPayload | null | undefined;
  /** Trimmed slot media identifier string. */
  slotMediaId: string;
  /** Preview source URL reported by component signal. */
  compSrc: string;
  /** Preview `<img>` source attribute rendered in DOM. */
  imgSrc: string;
  /** True while image preview container is busy. */
  isAreaBusy: boolean;
}

/** Runs `fn` inside LView map capture when the registry map has not yet been discovered. */
async function captureLViewAndClick(fn: () => void): Promise<void> {
  if (runtimeState.ngLViewMap instanceof Map) {
    fn();
    return;
  }
  await withLViewMapCapture(async () => {
    fn();
    await delay(250);
  });
}

/** Reads a signal or calls a method on the native preview panel. */
function callPanel(panel: object, name: string): unknown {
  const method = readOwn(panel, name);
  return typeof method === "function" ? method.call(panel) : undefined;
}

/** Finds the preview panel in a live Angular view and binds its methods. */
function getCharacterPreviewInstance(): CharacterPreview | null {
  const format = characterPreviewFormat();
  const roots = document.querySelectorAll(
    "flow-character-preview-panel, flow-character-image-preview",
  );
  const seen = new Set<unknown>();
  for (const root of roots) {
    const startLv = resolveLView(root);
    if (!Array.isArray(startLv)) continue;
    const queue: Array<[NgLView, number]> = [[startLv, 0]];
    while (queue.length > 0) {
      const next = queue.shift();
      if (!next) break;
      const [lv, depth] = next;
      if (!Array.isArray(lv) || seen.has(lv)) continue;
      seen.add(lv);
      for (const slot of lv) {
        const lc = readOwn(slot, format.lifecycle);
        if (
          slot &&
          typeof slot === "object" &&
          !(slot instanceof Node) &&
          !Array.isArray(slot) &&
          !(slot instanceof Map) &&
          !(lc && typeof lc === "object" && readOwn(lc, format.destroyed)) &&
          typeof readOwn(slot, format.upload) === "function" &&
          typeof readOwn(slot, format.marker) === "function"
        ) {
          return {
            upload: () => callPanel(slot, format.upload),
            media: (which) =>
              legacyMedia(callPanel(slot, format[which]) as FlowMediaPayload | null | undefined),
            source: () => callPanel(slot, format.source),
            busy: () => callPanel(slot, format.busy),
          };
        }
      }
      if (depth < 4) {
        if (Array.isArray(lv[3])) queue.push([lv[3], depth + 1]);
        if (Array.isArray(lv[15])) queue.push([lv[15], depth + 1]);
      }
    }
  }
  return null;
}

/** Normalizes character slot selector into `"portrait"` or `"body"`. */
function normSlot(raw: unknown): CharacterSlot {
  return String(raw || "portrait").toLowerCase() === "body"
    ? "body"
    : "portrait";
}

/** Reads current slot media, preview URLs, and busy indicators for `slot`. */
function readPreviewSlotState(slot: CharacterSlot): PreviewSlotState {
  const previewComp = getCharacterPreviewInstance();
  const slotMedia = previewComp?.media(slot);
  const slotMediaId = String(slotMedia?.id || "").trim();
  const compSrc = String(previewComp?.source() || "").trim();
  const imgSrc = (
    document
      .querySelector("flow-character-image-preview img.preview-image[src]")
      ?.getAttribute("src") || ""
  ).trim();
  const soupyBusy = Array.from(
    document.querySelectorAll("flow-character-preview-panel flow-soupy-overlay, flow-character-image-preview flow-soupy-overlay"),
  ).some((ov) => {
    const st = getComputedStyle(ov);
    return st.display !== "none" && st.visibility !== "hidden" && ov.getClientRects().length > 0;
  });
  const isAreaBusy =
    soupyBusy ||
    Boolean(
      document.querySelector(
        'flow-character-preview-panel [aria-busy="true"], flow-character-image-preview [aria-busy="true"]',
      ),
    ) || Boolean(previewComp?.busy());
  return { previewComp, slotMedia, slotMediaId, compSrc, imgSrc, isAreaBusy };
}

/** Dismisses active Flow snackbars so stale notifications do not mask results. */
function dismissAllSnackbars(): boolean {
  let dismissed = false;
  for (const snack of document.querySelectorAll(
    "flow-snackbar, simple-snack-bar, mat-snack-bar-container",
  )) {
    if (clickButtonByRegex(/^dismiss$/i, snack)) dismissed = true;
  }
  return dismissed;
}

/** Finds a visible slot button, including the Create portrait and Create body states. */
function findPreviewSlotButton(slot: CharacterSlot): HTMLButtonElement | undefined {
  const label = slot === "portrait" ? /\bportrait\b/i : /\bbody\b/i;
  return [...document.querySelectorAll<HTMLButtonElement>(
    "flow-character-preview-panel flow-slot-chip-button button",
  )].find((button) => button.getClientRects().length > 0 && label.test(elText(button)));
}

/** Reports whether the requested slot controls the visible preview. */
function isPreviewSlotSelected(slot: CharacterSlot): boolean {
  const button = findPreviewSlotButton(slot);
  if (button) return button.classList.contains("chip-button-active");
  return slot === "portrait" && !findPreviewSlotButton("body") &&
    Boolean(document.querySelector("flow-character-image-preview"));
}

/** Probes preview controls inside LView capture so Angular reveals its view registry. */
async function probePreviewControls(): Promise<void> {
  const controls = [
    ...document.querySelectorAll(
      "flow-character-preview-panel [mattooltip], flow-character-preview-panel button",
    ),
  ];
  await withLViewMapCapture(() => hoverProbe(controls.slice(0, 6)));
}

/** Infers whether `slot` holds media from preview slot chips and rendered image state. */
function isPreviewSlotOccupiedDom(slot: CharacterSlot): boolean {
  const button = findPreviewSlotButton(slot);
  if (button) {
    const chip = button.closest("flow-slot-chip-button");
    if (chip?.querySelector("img[src]")) return true;
    const label = `${elText(button)} ${button.getAttribute("aria-label") || ""}`;
    if (/\bcreate\b/i.test(label)) return false;
    if (!button.classList.contains("chip-button-active")) return true;
    const previewImg = document
      .querySelector("flow-character-image-preview img.preview-image[src]")
      ?.getAttribute("src")
      ?.trim();
    if (previewImg) return true;
    const previewEl = document.querySelector("flow-character-image-preview");
    return !previewEl || !/\badd from project\b/i.test(elText(previewEl));
  }
  return (
    slot === "portrait" &&
    Boolean(
      document
        .querySelector("flow-character-image-preview img.preview-image[src]")
        ?.getAttribute("src")
        ?.trim(),
    )
  );
}

/** Selects the requested slot and waits for the preview controls. */
async function selectPreviewSlot(slot: CharacterSlot, deadline: number): Promise<boolean> {
  let clicked: HTMLButtonElement | undefined;
  while (performance.now() < deadline) {
    if (isPreviewSlotSelected(slot)) return true;
    const button = findPreviewSlotButton(slot);
    if (isVisibleEnabled(button) && button !== clicked) {
      clicked = button;
      await captureLViewAndClick(() => button.click());
    }
    await delay(100);
  }
  return false;
}

/** Handles character uploads, project reference attachments, and look generation prompts. */
export async function characterMediaOp(
  req: CharacterMediaOpRequest,
): Promise<unknown> {
  const helper = runtimeState.store;
  const getMap = () => helper?.getTileMap?.();
  const action = String(req?.action || "").toLowerCase();

  if (action === "open_upload") {
    const wantSlot = normSlot(req?.slot);
    const deadline = performance.now() + UPLOAD_SLOT_TIMEOUT_MS;
    for (const prev of document.querySelectorAll("[data-flow-mcp-upload]")) {
      prev.removeAttribute("data-flow-mcp-upload");
    }
    if (dismissAllSnackbars()) await delay(100);
    if (!await selectPreviewSlot(wantSlot, deadline)) {
      return { ok: false, error: `character_${wantSlot}_slot_unavailable` };
    }

    const findPreviewUploadButton = (): HTMLElement | null =>
      findPreviewSlotActionButton(/^upload$|\bupload\b/i);

    let state = readPreviewSlotState(wantSlot);
    if (!state.previewComp) {
      await probePreviewControls();
      state = readPreviewSlotState(wantSlot);
      if (!state.previewComp && frontendBuild(readBuildLabel())?.characterPreview) {
        return { ok: false, error: "character_preview_not_bound" };
      }
    }
    while (performance.now() < deadline) {
      if (!state.isAreaBusy &&
          (findPreviewUploadButton() || state.slotMediaId || state.imgSrc || state.compSrc)) break;
      await delay(100);
      state = readPreviewSlotState(wantSlot);
    }
    if (!isPreviewSlotSelected(wantSlot)) return { ok: false, error: "character_upload_slot_changed" };
    if (state.isAreaBusy) return { ok: false, error: "character_preview_busy" };
    const { previewComp, slotMediaId, compSrc, imgSrc } = state;
    const prevSrc = imgSrc || compSrc;
    const prevMediaId = slotMediaId;

    let capturedFileInput: HTMLInputElement | null = null;
    const origInputClick = HTMLInputElement.prototype.click;
    const origShowPicker =
      typeof HTMLInputElement.prototype.showPicker === "function"
        ? HTMLInputElement.prototype.showPicker
        : null;
    HTMLInputElement.prototype.click = function (this: HTMLInputElement): void {
      if (this.type === "file") { capturedFileInput = this; return; }
      origInputClick.call(this);
    };
    if (origShowPicker) {
      HTMLInputElement.prototype.showPicker = function (this: HTMLInputElement): void {
        if (this.type === "file") { capturedFileInput = this; return; }
        origShowPicker.call(this);
      };
    }
    try {
      const uploadBtn = findPreviewUploadButton();
      if (uploadBtn) {
        const inner = uploadBtn.tagName === "FLOW-BUTTON" ? uploadBtn.querySelector("button") : null;
        (inner instanceof HTMLElement ? inner : uploadBtn).click();
      } else if (previewComp && (prevMediaId || prevSrc)) {
        void previewComp.upload();
      } else {
        const error = prevSrc && !previewComp ? "character_preview_not_bound" : "upload_button_not_found";
        return { ok: false, error };
      }
      await delay(250);
    } finally {
      HTMLInputElement.prototype.click = origInputClick;
      if (origShowPicker) HTMLInputElement.prototype.showPicker = origShowPicker;
    }

    if (!capturedFileInput) return { ok: false, error: "character_file_input_not_captured" };
    const fileInput: HTMLInputElement = capturedFileInput;
    if (!document.contains(fileInput)) {
      fileInput.style.display = "none";
      document.body.appendChild(fileInput);
    }
    fileInput.setAttribute("data-flow-mcp-upload", "character");
    return {
      ok: true,
      selector: 'input[type="file"][data-flow-mcp-upload="character"]',
      prev_src: prevSrc,
      prev_media_id: prevMediaId,
      slot: wantSlot,
    };
  }

  if (action === "check_upload") {
    const slot = normSlot(req?.slot);
    if (!isPreviewSlotSelected(slot)) return { ok: false, error: "character_upload_slot_changed" };
    const consentDialog = document.querySelector("flow-upload-consent-dialog");
    if (consentDialog && clickButtonByRegex(/^(?:i agree,\s*do not show again|i agree)$/i, consentDialog)) {
      await delay(150);
      return { ok: true, done: false, accepted_consent: true };
    }
    const prevSrc = String(req?.prev_src || "").trim();
    const prevMediaId = String(req?.prev_media_id || "").trim();
    const { slotMedia, slotMediaId, compSrc, imgSrc, isAreaBusy } = readPreviewSlotState(slot);
    const newMedia = Boolean(slotMediaId && slotMediaId !== prevMediaId);
    const failedMedia = slotMedia?.nf === "UPLOAD_FAILED" || slotMedia?.Zc === "failed";
    const failSnack = findSnackbarMatch(/failed to upload image(?: to character)?/i);
    const uploadedSnack = findSnackbarMatch(/image uploaded to character/i);
    if ((newMedia && failedMedia) || (failSnack && !uploadedSnack)) {
      const detail = failSnack?.text.match(/failed to upload image(?: to character)?/i)?.[0];
      return { ok: false, error: "character_upload_failed", slot, detail };
    }
    if (
      !isAreaBusy &&
      ((imgSrc && imgSrc !== prevSrc) ||
        (newMedia && slotMedia?.Zc === "success" && compSrc) ||
        Boolean(uploadedSnack))
    ) {
      if (uploadedSnack) clickButtonByRegex(/^dismiss$/i, uploadedSnack.bar);
      return { ok: true, done: true, src: imgSrc || compSrc, media_id: slotMediaId };
    }
    return { ok: true, done: false };
  }

  if (action === "check_look") {
    const errSnack = findSnackbarMatch(/failed to generate|couldn't generate|unable to generate|policy|violat/i);
    if (errSnack) return { ok: false, error: errSnack.text };
    const errTile = document.querySelector("flow-character-image-preview flow-error-tile");
    if (errTile) {
      return { ok: false, error: elText(errTile) || "character_look_generation_failed" };
    }

    const prevSrc = String(req?.prev_src || "").trim();
    const prevMediaId = String(req?.prev_media_id || "").trim();
    const { slotMedia, slotMediaId, compSrc, imgSrc, isAreaBusy } = readPreviewSlotState(normSlot(req?.slot));

    if (slotMedia?.Zc === "failed" || slotMedia?.Zc === "canceled" || Boolean(slotMedia?.nf)) {
      return { ok: false, error: String(slotMedia?.nf || slotMedia?.Zc || "character_look_generation_failed") };
    }

    let footerBusy = false;
    const footerEl = document.querySelector("flow-edit-character-footer");
    const footerLv = footerEl ? resolveLView(footerEl) : null;
    if (Array.isArray(footerLv)) {
      const { footerBusy: footerBusyKey } = characterPreviewFormat();
      for (const cand of footerLv) {
        try {
          const busyFn = readOwn(cand, footerBusyKey);
          if (typeof busyFn === "function" && Boolean(busyFn.call(cand))) {
            footerBusy = true;
            break;
          }
        } catch {
          // Ignore disposed footer getters.
        }
      }
    }

    const isBusy = footerBusy || isAreaBusy;
    if (!isBusy && ((slotMediaId && slotMediaId !== prevMediaId) || (imgSrc && imgSrc !== prevSrc))) {
      return { ok: true, done: true, media_id: slotMediaId, src: imgSrc || compSrc };
    }
    return { ok: true, done: false, busy: isBusy };
  }

  if (action !== "attach_and_look") {
    return { ok: false, error: `unknown_character_media_op:${action}` };
  }

  const charId = req?.character_id ? String(req.character_id).trim() : null;
  const applied: string[] = [];
  let completedAssets = 0;
  const previewSelector =
    "flow-character-preview-panel, flow-character-image-preview";
  if (
    !document.querySelector(previewSelector) &&
    document.querySelector("flow-character-edit-page")
  ) {
    for (let i = 0; i < 20 && !document.querySelector(previewSelector); i++) {
      await delay(100);
    }
  }
  const requiresBoundPreview = (): boolean =>
    Boolean(
      frontendBuild(readBuildLabel())?.characterPreview &&
        document.querySelector(previewSelector),
    );
  const ensurePreviewBound = async (): Promise<CharacterPreview | null> => {
    let comp = getCharacterPreviewInstance();
    if (!comp) {
      await probePreviewControls();
      comp = getCharacterPreviewInstance();
    }
    return comp;
  };
  let previewCompBefore = await ensurePreviewBound();
  if (!previewCompBefore && requiresBoundPreview()) {
    return {
      ok: false,
      error: "character_preview_not_bound",
      completed_assets: 0,
    };
  }

  if (Array.isArray(req?.asset_ids) && req.asset_ids.length > 0) {
    for (const [idx, aid] of req.asset_ids.entries()) {
      const targetTile = getMap()?.get(String(aid));
      const hasDisplayName = Boolean(targetTile?.displayName && String(targetTile.displayName).trim());
      const targetName = hasDisplayName && targetTile?.displayName ? String(targetTile.displayName).trim() : "";
      const targetPrimaryMediaId = targetTile?.primaryMediaId || targetTile?.Fb?.id || targetTile?.Fb?.mediaId || null;
      const targetUrl = pickTileUrl(targetTile);
      const targetFife = fifeBase(targetUrl);

      if (idx > 0) {
        previewCompBefore = await ensurePreviewBound();
        if (!previewCompBefore && requiresBoundPreview()) {
          return {
            ok: false,
            error: "character_preview_not_bound",
            applied,
            completed_assets: completedAssets,
          };
        }
      }
      for (let w = 0; w < 30 && readPreviewSlotState("portrait").isAreaBusy; w++) await delay(100);
      previewCompBefore = getCharacterPreviewInstance() ?? previewCompBefore;
      const hasSlotMedia = (slot: CharacterSlot): boolean => {
        if (previewCompBefore) {
          const media = previewCompBefore.media(slot);
          return Boolean(media?.id || media?.mediaId);
        }
        return isPreviewSlotOccupiedDom(slot);
      };
      const portraitOccupied = hasSlotMedia("portrait");
      const bodyOccupied = hasSlotMedia("body");
      const bodyBtn = findPreviewSlotButton("body");
      const canUseBody = isVisibleEnabled(bodyBtn);
      let wantBodySlot = false;
      if (portraitOccupied && !bodyOccupied && canUseBody) {
        wantBodySlot = true;
        if (!bodyBtn.classList.contains("chip-button-active")) {
          await captureLViewAndClick(() => bodyBtn.click());
          await delay(250);
        }
      } else if (portraitOccupied && (bodyOccupied || !canUseBody)) {
        const clearSlot: CharacterSlot =
          canUseBody && (idx > 0 || req.asset_ids.length === 1) ? "body" : "portrait";
        wantBodySlot = clearSlot === "body";
        const cleared = await clearPreviewSlot(clearSlot);
        if (cleared.ok !== true || (cleared.deleted !== true && cleared.empty !== true)) {
          return { ok: false, error: "character_slot_occupied", id: charId, applied, completed_assets: completedAssets };
        }
        previewCompBefore = getCharacterPreviewInstance();
      } else if (!isPreviewSlotSelected("portrait")) {
        await selectPreviewSlot("portrait", performance.now() + 5_000);
      }
      previewCompBefore ??= getCharacterPreviewInstance();
      const prevSlotMedia = wantBodySlot ? previewCompBefore?.media("body") : previewCompBefore?.media("portrait");
      const prevSlotMediaId = String(prevSlotMedia?.id || "").trim();
      const prevPreviewSrc = String(
        document.querySelector("flow-character-image-preview img.preview-image[src]")?.getAttribute("src") ||
          previewCompBefore?.source() || "",
      ).trim();

      dismissAllSnackbars();

      const imageFrame = document.querySelector("flow-character-image-preview .image-frame");
      if (imageFrame) {
        const fr = imageFrame.getBoundingClientRect();
        imageFrame.dispatchEvent(
          new MouseEvent("mouseenter", {
            bubbles: false,
            clientX: fr.left + Math.max(2, fr.width / 2),
            clientY: fr.top + Math.max(2, fr.height / 2),
          }),
        );
        await delay(120);
      }

      let clickedFromProject = false;
      await captureLViewAndClick(() => {
        const btn = findPreviewSlotActionButton(/\badd from project\b/i);
        if (btn) {
          btn.click();
          clickedFromProject = true;
        }
      });
      if (!clickedFromProject) {
        let openedAdd = false;
        await captureLViewAndClick(() => {
          const btn =
            findPreviewSlotActionButton(/\badd to character\b/i) ??
            Array.from(
              document.querySelectorAll(
                "flow-character-preview-panel flow-add-menu button, flow-character-image-preview flow-add-menu button",
              ),
            ).find((el): el is HTMLElement => !el.closest(NON_SLOT_CONTROL_SELECTOR) && isVisibleEnabled(el)) ??
            null;
          if (btn) {
            btn.click();
            openedAdd = true;
          }
        });
        if (!openedAdd) {
          const err = hasSlotMedia(wantBodySlot ? "body" : "portrait")
            ? "character_slot_occupied"
            : "add_to_character_button_not_found";
          return { ok: false, error: err, id: charId, applied, completed_assets: completedAssets };
        }
        await delay(220);
        const directBtn = findPreviewSlotActionButton(/\badd from project\b/i);
        const clickedMenu = directBtn
          ? (directBtn.click(), true)
          : Array.from(document.querySelectorAll('.cdk-overlay-pane, [role="menu"], [role="dialog"]'))
              .filter((p) => !p.closest(NON_SLOT_CONTROL_SELECTOR))
              .some((p) => clickButtonByRegex(/\badd from project\b/i, p));
        if (!clickedMenu) {
          await dismissOverlay();
          return { ok: false, error: "add_from_project_menu_not_found", id: charId, applied, completed_assets: completedAssets };
        }
      }

      let overlay: Element | null = null;
      for (let i = 0; i < 20; i++) {
        overlay =
          Array.from(
            document.querySelectorAll(
              'flow-media-picker-dialog, [role="dialog"], .cdk-overlay-pane, [role="listbox"]',
            ),
          ).find(
            (el) =>
              !el.querySelector(".loading-container, flow-voice-preview-pane") &&
              Boolean(
                el.querySelector(
                  'flow-add-menu-asset-item, flow-grid-tile-container, [role="option"], img[src]',
                ),
              ),
          ) || null;
        if (overlay) break;
        await delay(150);
      }
      const overlayRoot: ParentNode = overlay || document;

      const search = document.querySelector(
        'input[aria-label="Search assets"], input[placeholder*="Search" i]',
      );
      if (
        hasDisplayName &&
        (search instanceof HTMLInputElement ||
          search instanceof HTMLTextAreaElement) &&
        isVisibleEnabled(search)
      ) {
        search.focus();
        setNativeValue(search, targetName);
        await delay(300);
      }

      const lowName = hasDisplayName ? targetName.toLowerCase() : "";
      const matchTarget: PickerMatchTarget = {
        id: String(aid),
        primaryMediaId: targetPrimaryMediaId,
        lowName,
        url: targetUrl,
        fife: targetFife,
      };
      const matchesTarget = (el: Element): boolean =>
        pickerElementMatches(el, matchTarget, "img[src]");

      const assetMenuItems = Array.from(
        overlayRoot.querySelectorAll("flow-add-menu-asset-item"),
      );
      let hit: Element | null = assetMenuItems.find(matchesTarget) || null;
      if (hit) {
        hit = hit.closest("button") || hit;
      } else {
        const items = Array.from(
          overlayRoot.querySelectorAll(
            'flow-grid-tile-container, [role="option"], [data-testid*="asset"], [class*="tile"], button, [role="button"]',
          ),
        );
        hit = items.find(matchesTarget) || null;
      }

      let picked = false;
      if (hit instanceof HTMLElement) {
        hit.click();
        picked = true;
      } else {
        const popEl =
          overlayRoot.querySelector("flow-add-menu-popover-content") ||
          document.querySelector("flow-add-menu-popover-content");
        const popLv = popEl ? resolveLView(popEl) : null;
        if (Array.isArray(popLv)) {
          const { pickerAssets, pickerSelect } = characterPreviewFormat();
          for (const cand of popLv) {
            const listFn = readOwn(cand, pickerAssets);
            const pickFn = readOwn(cand, pickerSelect);
            if (typeof listFn !== "function" || typeof pickFn !== "function") {
              continue;
            }
            const list = listFn.call(cand) as unknown[];
            const m = Array.isArray(list)
              ? list.find((a) => pickerAssetMatches(a, matchTarget)) ||
                (lowName
                  ? list.find((a) =>
                      String(
                        readOwn(a, "title") || readOwn(a, "displayName") || "",
                      )
                        .toLowerCase()
                        .includes(lowName),
                    )
                  : null)
              : null;
            if (m) {
              pickFn.call(cand, m, new MouseEvent("click"));
              picked = true;
              break;
            }
          }
        }
      }

      if (!picked) {
        await dismissOverlay();
        return { ok: false, error: `reference_asset_not_found:${aid}` };
      }
      await delay(250);
      clickButtonByRegex(
        /^(?:add media|add to character|add|done|confirm|select)$/i,
        overlayRoot,
      );

      let refAdded = false;
      for (let i = 0; i < 40; i++) {
        await delay(250);
        const failAttach = findSnackbarMatch(
          /failed to add image|failed to update character/i,
        );
        if (failAttach) {
          await dismissOverlay();
          return { ok: false, error: failAttach.text, id: charId };
        }
        const okAttach = findSnackbarMatch(
          /image added to character|added to character/i,
        );
        if (okAttach) {
          clickButtonByRegex(/^dismiss$/i, okAttach.bar);
          refAdded = true;
          break;
        }

        const stNow = readPreviewSlotState(wantBodySlot ? "body" : "portrait");
        if (!stNow.isAreaBusy) {
          if (
            (stNow.slotMediaId && stNow.slotMediaId !== prevSlotMediaId) ||
            ((stNow.imgSrc || stNow.compSrc) &&
              (stNow.imgSrc || stNow.compSrc) !== prevPreviewSrc)
          ) {
            refAdded = true;
            break;
          }
        }
      }
      await dismissOverlay();
      applied.push(refAdded ? `ref:${aid}` : `ref_clicked:${aid}`);
      completedAssets = idx + 1;
    }
  }

  let lookSubmitPoint: { x: number; y: number } | null = null;
  let lookMeta: Record<string, string> = {};
  if (req?.look_prompt) {
    const footerRoot = document.querySelector(
      "flow-edit-character-footer, flow-character-prompt-box",
    );
    const tb =
      footerRoot?.querySelector(
        '.ProseMirror[contenteditable="true"], [role="textbox"][contenteditable="true"], textarea',
      ) ||
      Array.from(
        document.querySelectorAll(
          '.ProseMirror[contenteditable="true"], [role="textbox"][contenteditable="true"], textarea',
        ),
      ).find((el) => !el.closest("flow-character-form")) ||
      null;
    if (!(tb instanceof HTMLElement)) {
      return { ok: false, error: "character_prompt_box_not_found", id: charId };
    }
    const activeBodyChip = Array.from(
      document.querySelectorAll(
        "flow-character-preview-panel flow-slot-chip-button button.chip-button.chip-button-active",
      ),
    ).some((b) => /\bbody\b/i.test(elText(b)));
    const lookSlot: "portrait" | "body" = activeBodyChip ? "body" : "portrait";
    let beforeLook = readPreviewSlotState(lookSlot);
    if (!beforeLook.previewComp) {
      await probePreviewControls();
      beforeLook = readPreviewSlotState(lookSlot);
      if (!beforeLook.previewComp && requiresBoundPreview()) {
        return {
          ok: false,
          error: "character_preview_not_bound",
          applied,
          completed_assets: completedAssets,
        };
      }
    }
    const prevLookMediaId = beforeLook.slotMediaId;
    const prevLookSrc = beforeLook.imgSrc || beforeLook.compSrc;

    const written = await writePromptBox(tb, req.look_prompt, {
      seeds: [
        document.querySelector("flow-character-prompt-box"),
        document.querySelector("flow-edit-character-footer"),
      ],
      excludeSelector: "flow-prompt-box",
      hoverScopeSelector: "flow-character-prompt-box",
      trySettingsClick: false,
    });
    if (!written.ok) {
      return {
        ok: false,
        error: "character_look_prompt_not_written",
        applied,
        completed_assets: completedAssets,
      };
    }
    const btnRoot: ParentNode = footerRoot || document;
    let startBtn: HTMLElement | null = null;
    for (let i = 0; i < 40; i++) {
      const exact = btnRoot.querySelector('button[aria-label="Start generation"]');
      if (isVisibleEnabled(exact)) {
        startBtn = exact;
        break;
      }
      const cand = Array.from(
        btnRoot.querySelectorAll("button, [role='button']"),
      ).find((b): b is HTMLElement => {
        if (!isVisibleEnabled(b)) return false;
        if (
          b.closest(
            "flow-character-form, .cdk-overlay-pane, [role='menu'], [role='listbox']",
          )
        ) {
          return false;
        }
        const lbl = (b.getAttribute("aria-label") || elText(b)).trim();
        if (/select model|format|personal_recommendations/i.test(lbl)) {
          return false;
        }
        return /\b(?:start generation|generate|create|arrow_forward)\b/i.test(
          lbl,
        );
      });
      if (cand) {
        startBtn = cand;
        break;
      }
      await delay(100);
    }
    if (!startBtn) {
      const exactDisabled = btnRoot.querySelector(
        'button[aria-label="Start generation"]',
      );
      return {
        ok: false,
        error: exactDisabled
          ? "character_generate_button_disabled"
          : "character_generate_button_not_found",
        id: charId,
      };
    }
    startBtn.scrollIntoView({ block: "center", inline: "nearest" });
    await delay(40);
    const r = startBtn.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) {
      return {
        ok: false,
        error: "character_generate_button_zero_rect",
        id: charId,
      };
    }
    lookSubmitPoint = {
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
    };
    lookMeta = {
      look_slot: lookSlot,
      prev_look_media_id: prevLookMediaId,
      prev_look_src: prevLookSrc,
    };
    applied.push("look_prompt_prepared");
    await delay(100);
  }

  return {
    ok: true,
    id: charId,
    applied,
    ...lookMeta,
    ...(lookSubmitPoint ? { look_submit_point: lookSubmitPoint } : {}),
  };
}
