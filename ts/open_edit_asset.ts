// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Open the Google Flow asset editor via Angular Router or tile controls.

import {
  buildProjectUrl,
  findRouter,
  navigateSpa,
  readOwn,
  withLViewMapCapture,
  type NgContextCarrier,
} from "./angular";
import {
  findTextbox,
  NON_COMPOSER_PANELS,
  readComposerAlert,
} from "./composer";
import { delay, elText, isVisibleEnabled } from "./dom";
import { snapshotFormat } from "./frontend_builds";
import { clearStore, runtimeState } from "./state";

/** Returns true when `tile` carries a positive numeric duration on itself or its primary media. */
function hasTileDuration(tile: unknown): boolean {
  const mediaFmt = snapshotFormat()?.media;
  const container =
    (mediaFmt ? readOwn(tile, mediaFmt.container) : undefined) ??
    readOwn(tile, "Fb") ??
    readOwn(tile, "fb");
  const candidates = [
    readOwn(tile, "durationSeconds"),
    readOwn(tile, "duration"),
    mediaFmt ? readOwn(tile, mediaFmt.duration) : undefined,
    readOwn(tile, "Lf"),
    readOwn(container, "durationSeconds"),
    readOwn(container, "duration"),
    mediaFmt ? readOwn(container, mediaFmt.duration) : undefined,
    readOwn(container, "Lf"),
  ];
  return candidates.some((v) => typeof v === "number" && Number.isFinite(v) && v > 0);
}

/** Navigates to `/edit/<id>` via Angular Router or triggers an inline tile edit control. */
export async function openEditAsset(
  assetId: string,
  mediaUrl: string | null,
  primaryMediaId: string | null,
): Promise<unknown> {
  const idStr = String(assetId || "").trim();
  const primaryStr = String(primaryMediaId || "").trim();
  const candidateIds = Array.from(new Set([idStr, primaryStr].filter(Boolean)));

  const tileMap = runtimeState.store?.getTileMap?.();
  if (tileMap instanceof Map && idStr) {
    const directTile = tileMap.get(idStr);
    if (directTile) {
      const rawType = String(directTile.type || "").toUpperCase();
      if (rawType === "SCENE" && !hasTileDuration(directTile)) {
        return {
          opened: false,
          error: "unsupported_asset_kind",
          kind: "scene",
          alert: `Cannot edit scene '${idStr}' without a duration; pass a video asset ID to flow_edit.`,
          has_textbox: false,
        };
      }
      if (rawType === "CHARACTER") {
        return {
          opened: false,
          error: "unsupported_asset_kind",
          kind: "character",
          alert: `Cannot edit character '${idStr}' with flow_edit. Use flow_character_edit instead.`,
          has_textbox: false,
        };
      }
      if (
        rawType === "AUDIO" ||
        rawType === "MUSIC" ||
        rawType === "VOICE" ||
        rawType === "COLLECTION"
      ) {
        return {
          opened: false,
          error: "unsupported_asset_kind",
          kind: rawType.toLowerCase(),
          alert: `Cannot edit ${rawType.toLowerCase()} asset '${idStr}' with flow_edit.`,
          has_textbox: false,
        };
      }
    }
  }

  const pm = /\/project\/([^/?#]+)/.exec(location.pathname || "");
  const pid = pm ? pm[1] : runtimeState.store?.projectId || null;
  const router = pid ? findRouter() : null;
  const alreadyOnEditRoute = (location.pathname || "").includes("/edit/");

  if (pid && candidateIds.length > 0 && (router || alreadyOnEditRoute)) {
    let lastEmptyView: string | null = null;
    const idsToTry = router ? candidateIds : [idStr || candidateIds[0]];
    for (const candId of idsToTry) {
      if (
        router &&
        !(
          (location.pathname || "").includes(`/edit/${candId}`) &&
          (document.querySelector("flow-editor-page") ||
            document.querySelector("flow-scene-builder"))
        )
      ) {
        await withLViewMapCapture(async () => {
          await navigateSpa(router, ["/project", pid, "edit", candId]);
        });
      }
      let viewKind: string | null = null;
      const waitTicks = router ? 60 : 30;
      for (let i = 0; i < waitTicks; i += 1) {
        const onRoute = (location.pathname || "").includes("/edit/");
        const edPage = document.querySelector("flow-editor-page");
        const sbPage = document.querySelector("flow-scene-builder");
        if (onRoute && (edPage || sbPage)) {
          viewKind = sbPage ? "scene_builder" : "editor_page";
          break;
        }
        await delay(100);
      }
      if (!viewKind) continue;

      for (let i = 0; i < 25; i += 1) {
        if (readComposerAlert(false) || findTextbox(true)) break;
        await delay(100);
      }
      if (viewKind === "scene_builder" && !findTextbox(true)) {
        const sb = document.querySelector("flow-scene-builder") || document;
        const clip = Array.from(
          sb.querySelectorAll(".timeline-contents > .clip, video"),
        ).find((el): el is HTMLElement => el instanceof HTMLElement && !el.closest(NON_COMPOSER_PANELS));
        if (clip) {
          clip.click();
          await delay(200);
        }
        if (!findTextbox(true)) {
          const editTrigger = Array.from(
            sb.querySelectorAll('button, [role="button"], [role="tab"]'),
          ).find((b): b is HTMLElement => {
            if (!isVisibleEnabled(b) || b.closest(NON_COMPOSER_PANELS)) return false;
            const lbl = (
              b.getAttribute("aria-label") ||
              elText(b) ||
              b.getAttribute("title") ||
              ""
            ).trim();
            if (/done editing|delete|split|download/i.test(lbl)) return false;
            return /^(?:edit(?:\s+(?:clip|video))?)$/i.test(lbl);
          });
          if (editTrigger) {
            editTrigger.click();
            await delay(300);
          }
        }
        for (let i = 0; i < 20; i += 1) {
          if (readComposerAlert(false) || findTextbox(true)) break;
          await delay(100);
        }
      }

      const hasTextbox = Boolean(findTextbox(true));
      const alert = readComposerAlert(!hasTextbox);
      if (alert) {
        clearStore();
        return {
          opened: false,
          error: "edit_alert",
          alert,
          method: "spa_router",
          view: viewKind,
          has_textbox: false,
        };
      }
      if (hasTextbox) {
        clearStore();
        return {
          opened: true,
          method: "spa_router",
          view: viewKind,
          has_textbox: true,
        };
      }
      lastEmptyView = viewKind;
    }
    if (lastEmptyView) {
      clearStore();
      return {
        opened: false,
        error: "editor_textbox_not_found",
        method: "spa_router",
        view: lastEmptyView,
        has_textbox: false,
      };
    }
  }

  function mentionsAsset(el: Element): boolean {
    if (!el) return false;
    if (mediaUrl) {
      const media = el.querySelectorAll("img[src], video[src], source[src]");
      for (const m of media) {
        const src = m.getAttribute("src") || "";
        if (
          src &&
          (src === mediaUrl || mediaUrl.includes(src) || src.includes(mediaUrl))
        ) {
          return true;
        }
      }
    }
    const ng = (el as NgContextCarrier).__ngContext__;
    if (Array.isArray(ng)) {
      for (let i = 0; i < ng.length; i++) {
        const item = ng[i];
        if (
          item &&
          typeof item === "object" &&
          String(readOwn(item, "id") || readOwn(item, "workflowId") || "") ===
            idStr
        ) {
          return true;
        }
      }
    }
    return false;
  }

  const tiles = Array.from(
    document.querySelectorAll(
      'flow-grid-tile-container, [data-testid*="tile"], [class*="tile"]',
    ),
  );
  const tile = tiles.find(mentionsAsset) || null;
  if (tile) {
    tile.scrollIntoView({ block: "center" });
    await delay(100);
    const r = tile.getBoundingClientRect();
    tile.dispatchEvent(
      new PointerEvent("pointerenter", {
        bubbles: false,
        clientX: r.left + r.width / 2,
        clientY: r.top + r.height / 2,
      }),
    );
    tile.dispatchEvent(
      new MouseEvent("mouseenter", {
        bubbles: false,
        clientX: r.left + r.width / 2,
        clientY: r.top + r.height / 2,
      }),
    );
    await delay(150);

    for (const scope of [tile, document]) {
      const btns = Array.from(
        scope.querySelectorAll('button, a, [role="button"], [role="menuitem"]'),
      );
      const editBtn = btns.find((el): el is HTMLElement => {
        if (!isVisibleEnabled(el) || el.closest(NON_COMPOSER_PANELS)) {
          return false;
        }
        const txt = (
          el.getAttribute("aria-label") ||
          elText(el) ||
          el.getAttribute("title") ||
          ""
        ).trim();
        return /\b(?:edit|modify|reframe|inpaint)\b/i.test(txt);
      });
      if (editBtn) {
        editBtn.click();
        for (let i = 0; i < 30; i += 1) {
          if (readComposerAlert(false) || findTextbox(true)) break;
          await delay(100);
        }
        const hasTextbox = Boolean(findTextbox(true));
        const alert = readComposerAlert(!hasTextbox);
        if (alert) {
          clearStore();
          return {
            opened: false,
            error: "edit_alert",
            alert,
            method: "ui_edit",
            has_textbox: false,
          };
        }
        if (hasTextbox) {
          clearStore();
          return {
            opened: true,
            method: "ui_edit",
            has_textbox: true,
          };
        }
      }
    }
  }

  if (pid && idStr && !alreadyOnEditRoute) {
    return {
      opened: false,
      edit_url: buildProjectUrl(pid, ["edit", idStr]),
      method: "route_fallback_needed",
    };
  }
  return { opened: false, has_textbox: false, method: "none" };
}
