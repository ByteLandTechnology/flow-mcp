// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261201.00.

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

/** Project store format of build 20261201.00. */
export const DECEMBER_01_STORE: ProjectStoreFormat = {
  storeClass: "tQ",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "ma",
  queryClient: "Wa",
  dispatcher: "nI",
  rows: "yb",
  tileQuery: "vc",
  mutator: "Rd",
  errorStream: "ta",
  componentSlots: ["ha", "la", "ka", "na", "Pg", "HS"],
  lContextView: "Dq",
  scene: { clips: "Qc", history: "kh" },
  mutations: {
    tileId: "vd", tileChange: "xg", sceneWorkflows: "Ng", sceneCollection: "yc",
    sceneCreated: "qeb", sceneId: "zc", trimStart: "Dg", trimEnd: "Bg",
    clipTrimStart: "hj", clipTrimEnd: "Yi", sceneDate: "Xb", sceneCompletion: "He",
  },
};

/** Snapshot format of build 20261201.00. */
export const DECEMBER_01_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "wb", parentCollection: "yc" },
  trim: { mediaStart: "Kc", mediaEnd: "Pc", clipStart: "hj", clipEnd: "Yi", clipDuration: "wc" },
  media: {
    container: "Mb",
    url: "hc",
    status: "jd",
    error: "Yf",
    dimensions: "Jc",
    duration: "eg",
    date: "Xb",
    uploaded: "eo",
    uploadSource: "lH",
  },
  character: {
    entity: "Rc",
    looks: "jh",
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
  credits: { service: "ZI", total: "nu", query: "query", balanceMethod: "hV" },
};

/** Collection write fields of build 20261201.00. */
export const DECEMBER_01_COLLECTION: CollectionWriteFormat = {
  tileId: "vd", tileChange: "xg", moveTarget: "Yk", moveTiles: "yb", deleteCollections: "uv",
};

/** Asset trash fields of build 20261201.00. */
export const DECEMBER_01_TRASH: AssetTrashFormat = {
  entries: "Yu", tile: "Ha", trashed: "wb", date: "Zb", destination: "Mm", sceneWorkflows: "Ng",
};

/** Character personality fields of build 20261201.00. */
export const DECEMBER_01_BIO: CharacterBioFormat = { tileId: "vd", tileChange: "xg", notes: "Rz" };

/** Character creation fields of build 20261201.00. */
export const DECEMBER_01_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["lP"],
  collections: ["nb"], completions: ["He"], created: ["hK"],
};

/** Character preview panel fields of build 20261201.00. */
export const DECEMBER_01_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "oZ", marker: "hha", portrait: "ka", body: "ma",
  source: "OFa", busy: "pD", footerBusy: "Yh", pickerAssets: "ka", pickerSelect: "uia",
};

/** Character voice form fields of build 20261201.00. */
export const DECEMBER_01_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "u3", selectedVoice: "M7",
  selectedRecord: "LAa", changeEmitter: "Cja", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261201.00. */
export const DECEMBER_01_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Xv", entityQuery: "ma", savedVoice: "wub", selectedVoice: "M7",
  previewSaved: "IN", pickerSelection: "Qo",
};
