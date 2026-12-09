// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261207.16_p1.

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

/** Project store format of build 20261207.16_p1. */
export const DECEMBER_07B_STORE: ProjectStoreFormat = {
  storeClass: "RO",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "nb",
  dispatcher: "UL",
  rows: "ob",
  tileQuery: "Tb",
  mutator: "Ih",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "hb", "iX"],
  lContextView: "Pr",
  scene: { clips: "Oc", history: "Tg" },
  mutations: {
    tileId: "Ec", tileChange: "Gg", sceneWorkflows: "Jf", sceneCollection: "xc",
    sceneCreated: "tpb", sceneId: "uc", trimStart: "jh", trimEnd: "eh",
  },
};

/** Snapshot format of build 20261207.16_p1. */
export const DECEMBER_07B_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Ab", parentCollection: "xc" },
  trim: { mediaStart: "Pc", mediaEnd: "Qc", clipStart: "Rj", clipEnd: "Ij", clipDuration: "zc" },
  media: {
    container: "Vb",
    url: "vc",
    status: "Zc",
    error: "Uf",
    dimensions: "Kc",
    duration: "Dg",
    date: "Yb",
    uploaded: "Jr",
    uploadSource: "LK",
  },
  character: {
    entity: "Tc",
    looks: "Yg",
    previewMediaId: "Nd",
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
  credits: { service: "LF", total: "Xv", query: "query", balanceMethod: "SZ" },
};

/** Collection write fields of build 20261207.16_p1. */
export const DECEMBER_07B_COLLECTION: CollectionWriteFormat = {
  tileId: "Ec", tileChange: "Gg", moveTarget: "Hj", moveTiles: "ob", deleteCollections: "wt",
};

/** Asset trash fields of build 20261207.16_p1. */
export const DECEMBER_07B_TRASH: AssetTrashFormat = {
  entries: "Ww", tile: "Ea", trashed: "Ab", date: "hc", destination: "Sn", sceneWorkflows: "Jf",
};

/** Character personality fields of build 20261207.16_p1. */
export const DECEMBER_07B_BIO: CharacterBioFormat = { tileId: "Ec", tileChange: "Gg", notes: "wC" };

/** Character creation fields of build 20261207.16_p1. */
export const DECEMBER_07B_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["yB"],
  collections: ["Ya"], completions: ["Ye"], created: ["hS"],
};

/** Character preview panel fields of build 20261207.16_p1. */
export const DECEMBER_07B_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "f4", marker: "boa", portrait: "ka", body: "ma",
  source: "HOa", busy: "nG", footerBusy: "Bi", pickerAssets: "ka", pickerSelect: "Ana",
};

/** Character voice form fields of build 20261207.16_p1. */
export const DECEMBER_07B_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "E9", selectedVoice: "ida",
  selectedRecord: "DJa", changeEmitter: "Zea", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261207.16_p1. */
export const DECEMBER_07B_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "px", entityQuery: "ma", savedVoice: "BHb", selectedVoice: "ida",
  previewSaved: "lU", pickerSelection: "mq",
};
