// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261207.00.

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

/** Project store format of build 20261207.00. */
export const DECEMBER_07_STORE: ProjectStoreFormat = {
  storeClass: "YO",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "ob",
  dispatcher: "vL",
  rows: "nb",
  tileQuery: "Vb",
  mutator: "Fh",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Xa", "wW"],
  lContextView: "Gr",
  scene: { clips: "Oc", history: "Wg" },
  mutations: {
    tileId: "Ec", tileChange: "Dg", sceneWorkflows: "Nf", sceneCollection: "Ac",
    sceneCreated: "Sob", sceneId: "uc", trimStart: "eh", trimEnd: "Yg",
  },
};

/** Snapshot format of build 20261207.00. */
export const DECEMBER_07_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Ab", parentCollection: "Ac" },
  trim: { mediaStart: "Nc", mediaEnd: "Qc", clipStart: "Lj", clipEnd: "Bj", clipDuration: "yc" },
  media: {
    container: "Tb",
    url: "vc",
    status: "kd",
    error: "Pf",
    dimensions: "Kc",
    duration: "Bg",
    date: "Xb",
    uploaded: "Br",
    uploadSource: "mK",
  },
  character: {
    entity: "Sc",
    looks: "Ug",
    previewMediaId: "Ld",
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
  credits: { service: "fM", total: "Hv", query: "query", balanceMethod: "jZ" },
};

/** Collection write fields of build 20261207.00. */
export const DECEMBER_07_COLLECTION: CollectionWriteFormat = {
  tileId: "Ec", tileChange: "Dg", moveTarget: "bl", moveTiles: "nb", deleteCollections: "bt",
};

/** Asset trash fields of build 20261207.00. */
export const DECEMBER_07_TRASH: AssetTrashFormat = {
  entries: "Hw", tile: "Ea", trashed: "Ab", date: "Yb", destination: "Nn", sceneWorkflows: "Nf",
};

/** Character personality fields of build 20261207.00. */
export const DECEMBER_07_BIO: CharacterBioFormat = { tileId: "Ec", tileChange: "Dg", notes: "gC" };

/** Character creation fields of build 20261207.00. */
export const DECEMBER_07_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["jB"],
  collections: ["Ya"], completions: ["Ve"], created: ["CR"],
};

/** Character preview panel fields of build 20261207.00. */
export const DECEMBER_07_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "g3", marker: "hna", portrait: "ka", body: "ma",
  source: "zNa", busy: "NF", footerBusy: "ni", pickerAssets: "ka", pickerSelect: "zna",
};

/** Character voice form fields of build 20261207.00. */
export const DECEMBER_07_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "D8", selectedVoice: "lca",
  selectedRecord: "tIa", changeEmitter: "hea", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261207.00. */
export const DECEMBER_07_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "kx", entityQuery: "ma", savedVoice: "UFb", selectedVoice: "lca",
  previewSaved: "IT", pickerSelection: "Zp",
};
