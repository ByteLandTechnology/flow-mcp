// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261202.00.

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

/** Project store format of build 20261202.00. */
export const DECEMBER_02_STORE: ProjectStoreFormat = {
  storeClass: "$P",
  lifecycle: "ya",
  destroyed: "Pa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "tb",
  dispatcher: "SI",
  rows: "yb",
  tileQuery: "rc",
  mutator: "xd",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Ug", "xT", "ma", "wa", "Ca", "xd", "My"],
  lContextView: "Rq",
  scene: { clips: "Qc", history: "rh" },
  mutations: {
    tileId: "wd", tileChange: "vg", sceneWorkflows: "Sg", sceneCollection: "Ec",
    sceneCreated: "wgb", sceneId: "vc", trimStart: "Jg", trimEnd: "Hg",
  },
};

/** Project metadata, title signal, and home grid query fields of build 20261202.00. */
export const DECEMBER_02_METADATA: ProjectMetadataFormat = {
  metadataService: "Ub",
  metadataServiceClass: "EL",
  metadataQuery: "ug",
  metadataMutator: "nd",
  metadataDispatcher: "SI",
  titleSignal: "Zl",
  titleField: "Rg",
  projectKey: "tL",
  projectInfoGetter: "uH",
  projectTitleGetter: "qL",
  gridClass: "J7",
  ownedQuery: "Sd",
  sharedQuery: "Ew",
  sharedEnabled: "Ff",
  gridFlags: "ha",
  cardIdGetter: "Wb",
  cardMetadataGetter: "getMetadata",
  cardTitleGetter: "Qd",
  sharedProjectGetter: "Ax",
};

/** Snapshot format of build 20261202.00. */
export const DECEMBER_02_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "wb", parentCollection: "Ec" },
  trim: { mediaStart: "Lc", mediaEnd: "Pc", clipStart: "nj", clipEnd: "fj", clipDuration: "Bc" },
  media: {
    container: "Ob",
    url: "nc",
    status: "ld",
    error: "kg",
    dimensions: "Jc",
    duration: "mg",
    date: "Vb",
    uploaded: "xo",
    uploadSource: "QH",
  },
  character: {
    entity: "Sc",
    looks: "oh",
    previewMediaId: "Kd",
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
  credits: { service: "AJ", total: "xu", query: "query", balanceMethod: "eW" },
};

/** Collection write fields of build 20261202.00. */
export const DECEMBER_02_COLLECTION: CollectionWriteFormat = {
  tileId: "wd", tileChange: "vg", moveTarget: "jl", moveTiles: "yb", deleteCollections: "Gv",
};

/** Asset trash fields of build 20261202.00. */
export const DECEMBER_02_TRASH: AssetTrashFormat = {
  entries: "pv", tile: "Ha", trashed: "wb", date: "Yb", destination: "bn", sceneWorkflows: "Sg",
};

/** Character personality fields of build 20261202.00. */
export const DECEMBER_02_BIO: CharacterBioFormat = { tileId: "wd", tileChange: "vg", notes: "vA" };

/** Character creation fields of build 20261202.00. */
export const DECEMBER_02_CREATE: CharacterCreateFormat = {
  lifecycle: "ya", destroyed: "Pa", entityKinds: ["OP"],
  collections: ["nb"], completions: ["Le"], created: ["eV"],
};

/** Character preview panel fields of build 20261202.00. */
export const DECEMBER_02_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "ya", destroyed: "Pa", upload: "m_", marker: "Bia", portrait: "ka", body: "ma",
  source: "yHa", busy: "fE", footerBusy: "Oh", pickerAssets: "ka", pickerSelect: "Mja",
};

/** Character voice form fields of build 20261202.00. */
export const DECEMBER_02_VOICE: CharacterVoiceFormat = {
  lifecycle: "ya", destroyed: "Pa", voiceMap: "C4", selectedVoice: "Z8",
  selectedRecord: "xCa", changeEmitter: "Yka", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261202.00. */
export const DECEMBER_02_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "pw", entityQuery: "ma", savedVoice: "Swb", selectedVoice: "Z8",
  previewSaved: "iO", pickerSelection: "fp",
};
