// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261117.10_p0.

import type {
  FrontendBuildEntry,
  ProjectStoreFormat,
} from "./frontend_builds";

/** Project store format of build 20261117.10. */
const STORE: ProjectStoreFormat = {
  storeClass: "VN",
  lifecycle: "Ca",
  destroyed: "Wa",
  projectId: "va",
  tilesService: "na",
  queryClient: "Xa",
  dispatcher: "VI",
  rows: "Bb",
  tileQuery: "RC",
  mutator: "lc",
  errorStream: "Ha",
  componentSlots: ["ha", "Eu", "oa", "ka"],
  lContextView: "Pn",
  scene: { clips: "Tc", history: "tg" },
};

/** Verified formats of build 20261117.10_p0. */
export const NOVEMBER_17_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261117.10_p0", {
  legacy: true,
  projectStore: STORE,
  characterCreate: {
    lifecycle: "Ca", destroyed: "Wa", entityKinds: ["A3", "AW"],
    collections: ["tb", "ub"], completions: ["De", "ve"], created: ["MF", "II"],
  },
  operations: {
    collection_write: { tileId: "Uc", tileChange: "df", moveTarget: "Sj", moveTiles: "Bb" },
    asset_trash_store: {
      entries: "Kv",
      tile: "Oa",
      trashed: "Ab",
      date: "jc",
      destination: "Dm",
      sceneWorkflows: "qg",
    },
    character_bio: { tileId: "Uc", tileChange: "df", notes: "mx" },
  },
}];
