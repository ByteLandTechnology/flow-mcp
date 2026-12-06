// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261203.00.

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

/** Project store format of build 20261203.00. */
export const DECEMBER_03_STORE: ProjectStoreFormat = {
  storeClass: "GP",
  lifecycle: "wa",
  destroyed: "Pa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "ub",
  dispatcher: "vJ",
  rows: "wb",
  tileQuery: "Mb",
  mutator: "ee",
  errorStream: "na",
  componentSlots: ["Ya", "ka", "TT"],
  lContextView: "Wq",
  scene: { clips: "Qc", history: "Pg" },
  mutations: {
    tileId: "Ic", tileChange: "xg", sceneWorkflows: "hh", sceneCollection: "Fc",
    sceneCreated: "gib", sceneId: "wc", trimStart: "Ug", trimEnd: "Rg",
    clipTrimStart: "vj", clipTrimEnd: "lj", sceneDate: "Vb", sceneCompletion: "Oe",
  },
};

/** Snapshot format of build 20261203.00. */
export const DECEMBER_03_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "yb", parentCollection: "Fc" },
  trim: { mediaStart: "Nc", mediaEnd: "Sc", clipStart: "vj", clipEnd: "lj", clipDuration: "Dc" },
  media: {
    container: "Rb",
    url: "oc",
    status: "od",
    error: "rg",
    dimensions: "Lc",
    duration: "ug",
    date: "Vb",
    uploaded: "Ir",
    uploadSource: "SH",
  },
  character: {
    entity: "Tc",
    looks: "Mg",
    previewMediaId: "Hd",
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
  credits: { service: "bJ", total: "Ju", query: "query", balanceMethod: "FW" },
};

/** Collection write fields of build 20261203.00. */
export const DECEMBER_03_COLLECTION: CollectionWriteFormat = {
  tileId: "Ic", tileChange: "xg", moveTarget: "Mk", moveTiles: "wb", deleteCollections: "Xv",
};

/** Asset trash fields of build 20261203.00. */
export const DECEMBER_03_TRASH: AssetTrashFormat = {
  entries: "Ev", tile: "Ga", trashed: "yb", date: "Xb", destination: "ln", sceneWorkflows: "hh",
};

/** Character personality fields of build 20261203.00. */
export const DECEMBER_03_BIO: CharacterBioFormat = { tileId: "Ic", tileChange: "xg", notes: "PA" };

/** Character creation fields of build 20261203.00. */
export const DECEMBER_03_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Pa", entityKinds: ["Oz"],
  collections: ["kb"], completions: ["Oe"], created: ["UP"],
};

/** Character preview panel fields of build 20261203.00. */
export const DECEMBER_03_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Pa", upload: "X_", marker: "Bja", portrait: "ka", body: "ma",
  source: "LIa", busy: "CE", footerBusy: "Oh", pickerAssets: "ka", pickerSelect: "lp",
};

/** Character voice form fields of build 20261203.00. */
export const DECEMBER_03_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Pa", voiceMap: "s5", selectedVoice: "W9",
  selectedRecord: "IDa", changeEmitter: "bma", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261203.00. */
export const DECEMBER_03_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "ww", entityQuery: "ma", savedVoice: "Lyb", selectedVoice: "W9",
  previewSaved: "IO", pickerSelection: "lp",
};
