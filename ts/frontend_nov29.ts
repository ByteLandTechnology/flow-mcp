// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261129.06.

import type {
  AssetTrashFormat,
  CharacterBioFormat,
  CharacterCreateFormat,
  CharacterPreviewFormat,
  CharacterVoiceFormat,
  CollectionWriteFormat,
  ProjectMetadataFormat,
  VoiceConfirmationFormat,
  ProjectStoreFormat,
  SnapshotFormat,
} from "./frontend_builds";

/** Project store format of build 20261129.06. */
export const NOVEMBER_29_STORE: ProjectStoreFormat = {
  storeClass: "LQ",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "ma",
  queryClient: "Wa",
  dispatcher: "IH",
  rows: "yb",
  tileQuery: "mc",
  mutator: "Md",
  errorStream: "ta",
  componentSlots: ["ha", "la", "ka", "na", "Hg", "OR", "ma", "Ba", "Mx", "ya", "Ca", "Ad"],
  lContextView: "lq",
  scene: { clips: "Pc", history: "Xg" },
  mutations: {
    tileId: "ud", tileChange: "hg", sceneWorkflows: "Fg", sceneCollection: "xc",
    sceneCreated: "Kbb", sceneId: "yc", trimStart: "vg", trimEnd: "tg",
  },
};

/** Project metadata, title signal, and home grid query fields of build 20261129.06. */
export const NOVEMBER_29_METADATA: ProjectMetadataFormat = {
  metadataService: "oc",
  metadataServiceClass: "ZP",
  metadataQuery: "Yf",
  metadataMutator: "Ad",
  metadataDispatcher: "IH",
  titleSignal: "xl",
  titleField: "qh",
  projectKey: "sO",
  projectInfoGetter: "hG",
  projectTitleGetter: "iK",
  gridClass: "K7",
  ownedQuery: "Dd",
  sharedQuery: "ot",
  sharedEnabled: "nf",
  gridFlags: "ha",
  cardIdGetter: "Sb",
  cardMetadataGetter: "getMetadata",
  cardTitleGetter: "Ud",
  sharedProjectGetter: "ko",
};

/** Snapshot format of build 20261129.06. */
export const NOVEMBER_29_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "wb", parentCollection: "xc" },
  trim: { mediaStart: "Kc", mediaEnd: "Oc", clipStart: "cj", clipEnd: "Si", clipDuration: "uc" },
  media: {
    container: "Mb",
    url: "hc",
    status: "Yc",
    error: "Of",
    dimensions: "Gc",
    duration: "Qf",
    date: "Yb",
    uploaded: "Ln",
    uploadSource: "GG",
  },
  character: {
    entity: "Rc",
    looks: "Wg",
    previewMediaId: "Gd",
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
  credits: { service: "uI", total: "Tt", query: "query", balanceMethod: "nU" },
};

/** Collection write fields of build 20261129.06. */
export const NOVEMBER_29_COLLECTION: CollectionWriteFormat = {
  tileId: "ud", tileChange: "hg", moveTarget: "Ok", moveTiles: "yb", deleteCollections: "Xu",
};

/** Asset trash fields of build 20261129.06. */
export const NOVEMBER_29_TRASH: AssetTrashFormat = {
  entries: "Tv", tile: "Ha", trashed: "wb", date: "Zb", destination: "Bm", sceneWorkflows: "Fg",
};

/** Character personality fields of build 20261129.06. */
export const NOVEMBER_29_BIO: CharacterBioFormat = { tileId: "ud", tileChange: "hg", notes: "mz" };

/** Character creation fields of build 20261129.06. */
export const NOVEMBER_29_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["wO"],
  collections: ["tb"], completions: ["Be"], created: ["zJ"],
};

/** Character preview panel fields of build 20261129.06. */
export const NOVEMBER_29_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "sY", marker: "Ofa", portrait: "ka", body: "ma",
  source: "MDa", busy: "IC", footerBusy: "Qh", pickerAssets: "ka", pickerSelect: "Yga",
};

/** Character voice form fields of build 20261129.06. */
export const NOVEMBER_29_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "m2", selectedVoice: "D6",
  selectedRecord: "Mya", changeEmitter: "bia", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261129.06. */
export const NOVEMBER_29_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Gv", entityQuery: "ma", savedVoice: "yrb", selectedVoice: "D6",
  previewSaved: "RM", pickerSelection: "yo",
};
