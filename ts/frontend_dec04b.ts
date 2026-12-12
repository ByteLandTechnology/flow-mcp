// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261204.08.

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

/** Project store format of build 20261204.08. */
export const DECEMBER_04B_STORE: ProjectStoreFormat = {
  storeClass: "QO",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "ub",
  dispatcher: "PK",
  rows: "wb",
  tileQuery: "Nb",
  mutator: "Eh",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Xa", "LV"],
  lContextView: "qr",
  scene: { clips: "Sc", history: "Wg" },
  sceneBuilder: {
    controller: "Iw", timeline: "d6", player: "Nc", playerReady: "Rv",
    selectedClip: "la", clips: "Sc", extendDisabledReason: "Rq",
    activeExtendClip: "yR", exitExtend: "ZI", modelsQuery: "hb",
  },
  mutations: {
    tileId: "Fc", tileChange: "Bg", sceneWorkflows: "qh", sceneCollection: "Gc",
    sceneCreated: "Xmb", sceneId: "uc", trimStart: "dh", trimEnd: "Yg",
    clipTrimStart: "Dj", clipTrimEnd: "vj", clipIndex: "Vj",
    scenePending: "GU", sceneDate: "Wb", sceneCompletion: "We",
  },
};

/** Snapshot format of build 20261204.08. */
export const DECEMBER_04B_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Ab", parentCollection: "Gc" },
  trim: { mediaStart: "Oc", mediaEnd: "Qc", clipStart: "Dj", clipEnd: "vj", clipDuration: "Cc" },
  media: {
    container: "Ub",
    url: "xc",
    status: "qd",
    error: "wg",
    dimensions: "Lc",
    duration: "yg",
    date: "Wb",
    uploaded: "bs",
    uploadSource: "LJ",
  },
  character: {
    entity: "Rc",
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
  credits: { service: "zL", total: "qv", query: "query", balanceMethod: "wY" },
};

/** Collection write fields of build 20261204.08. */
export const DECEMBER_04B_COLLECTION: CollectionWriteFormat = {
  tileId: "Fc", tileChange: "Bg", moveTarget: "Zk", moveTiles: "wb", deleteCollections: "Xt",
};

/** Asset trash fields of build 20261204.08. */
export const DECEMBER_04B_TRASH: AssetTrashFormat = {
  entries: "kw", tile: "Ga", trashed: "Ab", date: "Yb", destination: "Hn", sceneWorkflows: "qh",
};

/** Character personality fields of build 20261204.08. */
export const DECEMBER_04B_BIO: CharacterBioFormat = { tileId: "Fc", tileChange: "Bg", notes: "KB" };

/** Character creation fields of build 20261204.08. */
export const DECEMBER_04B_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["MA"],
  collections: ["mb"], completions: ["We"], created: ["CR"],
};

/** Character preview panel fields of build 20261204.08. */
export const DECEMBER_04B_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "i2", marker: "jma", portrait: "ka", body: "ma",
  source: "tMa", busy: "tF", footerBusy: "ii", pickerAssets: "ka", pickerSelect: "Ana",
};

/** Character voice form fields of build 20261204.08. */
export const DECEMBER_04B_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "J7", selectedVoice: "tba",
  selectedRecord: "nHa", changeEmitter: "kda", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261204.08. */
export const DECEMBER_04B_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Gw", entityQuery: "ma", savedVoice: "UDb", selectedVoice: "tba",
  previewSaved: "rQ", pickerSelection: "Kp",
};
