// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261204.02.

import type {
  AssetTrashFormat,
  CharacterBioFormat,
  CharacterCreateFormat,
  CharacterPreviewFormat,
  CharacterVoiceFormat,
  CollectionWriteFormat,
  VoiceConfirmationFormat,
  ProjectStoreFormat,
  SnapshotFormat,
} from "./frontend_builds";

/** Project store format of build 20261204.02. */
export const DECEMBER_04_STORE: ProjectStoreFormat = {
  storeClass: "dP",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "ub",
  dispatcher: "vK",
  rows: "wb",
  tileQuery: "Nb",
  mutator: "rh",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Ya", "nV"],
  lContextView: "jr",
  scene: { clips: "Sc", history: "Vg" },
  mutations: {
    tileId: "Hc", tileChange: "Dg", sceneWorkflows: "qh", sceneCollection: "Fc",
    sceneCreated: "slb", sceneId: "vc", trimStart: "Zg", trimEnd: "Xg",
    clipTrimStart: "Cj", clipTrimEnd: "tj", sceneDate: "Wb", sceneCompletion: "Re",
  },
};

/** Snapshot format of build 20261204.02. */
export const DECEMBER_04_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Ab", parentCollection: "Fc" },
  trim: { mediaStart: "Nc", mediaEnd: "Qc", clipStart: "Cj", clipEnd: "tj", clipDuration: "Cc" },
  media: {
    container: "Ub",
    url: "tc",
    status: "od",
    error: "wg",
    dimensions: "Lc",
    duration: "zg",
    date: "Wb",
    uploaded: "Vr",
    uploadSource: "pJ",
  },
  character: {
    entity: "Rc",
    looks: "Tg",
    previewMediaId: "Jd",
    entityInfoField: 4,
    characterInfoField: 3,
    audioReferencesField: 2,
    presetVoiceField: 2,
    customVoiceField: 1,
    notesField: 3,
  },
  tileTypes: {
    collection: "COLLECTION",
    assets: ["IMAGE", "VIDEO", "SCENE", "CHARACTER"],
    ignored: ["TEXT_TILE", "CUSTOM"],
  },
  credits: { service: "eL", total: "gv", query: "query", balanceMethod: "ZX" },
};

/** Collection write fields of build 20261204.02. */
export const DECEMBER_04_COLLECTION: CollectionWriteFormat = {
  tileId: "Hc", tileChange: "Dg", moveTarget: "Xk", moveTiles: "wb", deleteCollections: "ww",
};

/** Asset trash fields of build 20261204.02. */
export const DECEMBER_04_TRASH: AssetTrashFormat = {
  entries: "Yv", tile: "Ga", trashed: "Ab", date: "Xb", destination: "Fn", sceneWorkflows: "qh",
};

/** Character personality fields of build 20261204.02. */
export const DECEMBER_04_BIO: CharacterBioFormat = { tileId: "Hc", tileChange: "Dg", notes: "zB" };

/** Character creation fields of build 20261204.02. */
export const DECEMBER_04_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["zA"],
  collections: ["mb"], completions: ["Re"], created: ["gR"],
};

/** Character preview panel fields of build 20261204.02. */
export const DECEMBER_04_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "H1", marker: "wla", portrait: "ka", body: "ma",
  source: "mLa", busy: "jF", footerBusy: "Wh", pickerAssets: "ka", pickerSelect: "Lma",
};

/** Character voice form fields of build 20261204.02. */
export const DECEMBER_04_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "f7", selectedVoice: "Maa",
  selectedRecord: "eGa", changeEmitter: "Bca", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261204.02. */
export const DECEMBER_04_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Gw", entityQuery: "ma", savedVoice: "nCb", selectedVoice: "Maa",
  previewSaved: "SP", pickerSelection: "Ip",
};
