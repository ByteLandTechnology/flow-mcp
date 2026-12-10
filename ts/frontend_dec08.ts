// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261208.18_p0.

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

/** Project store format of build 20261208.18_p0. */
export const DECEMBER_08_STORE: ProjectStoreFormat = {
  storeClass: "KO",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "lb",
  dispatcher: "dM",
  rows: "nb",
  tileQuery: "Fb",
  mutator: "Zg",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Xa", "iS"],
  lContextView: "Xr",
  scene: { clips: "Rc", history: "fh" },
  mutations: {
    tileId: "Fc", tileChange: "Ng", sceneWorkflows: "yf", sceneCollection: "yc",
    sceneCreated: "sqb", sceneId: "uc", trimStart: "yh", trimEnd: "qh",
  },
};

/** Snapshot format of build 20261208.18_p0. */
export const DECEMBER_08_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Ab", parentCollection: "yc" },
  trim: { mediaStart: "Sc", mediaEnd: "Uc", clipStart: "Vj", clipEnd: "Nj", clipDuration: "Cc" },
  media: {
    container: "Yb",
    url: "xc",
    status: "jd",
    error: "eg",
    dimensions: "Lc",
    duration: "ih",
    date: "lc",
    uploaded: "Rr",
    uploadSource: "WK",
  },
  character: {
    entity: "Mc",
    looks: "Hg",
    previewMediaId: "Od",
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
  credits: { service: "jD", total: "gw", query: "query", balanceMethod: "s_" },
};

/** Collection write fields of build 20261208.18_p0. */
export const DECEMBER_08_COLLECTION: CollectionWriteFormat = {
  tileId: "Fc", tileChange: "Ng", moveTarget: "Mj", moveTiles: "nb", deleteCollections: "Et",
};

/** Asset trash fields of build 20261208.18_p0. */
export const DECEMBER_08_TRASH: AssetTrashFormat = {
  entries: "lx", tile: "Ea", trashed: "Ab", date: "Xb", destination: "Xn", sceneWorkflows: "yf",
};

/** Character personality fields of build 20261208.18_p0. */
export const DECEMBER_08_BIO: CharacterBioFormat = { tileId: "Fc", tileChange: "Ng", notes: "EC" };

/** Character creation fields of build 20261208.18_p0. */
export const DECEMBER_08_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["KB"],
  collections: ["Wa"], completions: ["lf"], created: ["wS"],
};

/** Character preview panel fields of build 20261208.18_p0. */
export const DECEMBER_08_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "K4", marker: "Loa", portrait: "la", body: "ma",
  source: "wPa", busy: "wG", footerBusy: "Ci", pickerAssets: "ka", pickerSelect: "joa",
};

/** Character voice form fields of build 20261208.18_p0. */
export const DECEMBER_08_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "k$", selectedVoice: "Kda",
  selectedRecord: "qKa", changeEmitter: "Bfa", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261208.18_p0. */
export const DECEMBER_08_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "sx", entityQuery: "ma", savedVoice: "PIb", selectedVoice: "Kda",
  previewSaved: "DU", pickerSelection: "qq",
};
