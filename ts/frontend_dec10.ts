// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names of Flow front end build 20261210.17_p3.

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

/** Project store format of build 20261210.17_p3. */
export const DECEMBER_10_STORE: ProjectStoreFormat = {
  storeClass: "WN",
  lifecycle: "wa",
  destroyed: "Pa",
  projectId: "projectId",
  tilesService: "la",
  queryClient: "lb",
  dispatcher: "xN",
  rows: "nb",
  tileQuery: "Gb",
  mutator: "nh",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Ya", "RT"],
  lContextView: "Ns",
  scene: { clips: "Uc", history: "qh" },
  mutations: {
    tileId: "Hc", tileChange: "Wg", sceneWorkflows: "Ef", sceneCollection: "Ac",
    sceneCreated: "twb", sceneId: "xc", trimStart: "zh", trimEnd: "uh",
  },
};

/** Snapshot format of build 20261210.17_p3. */
export const DECEMBER_10_SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Bb", parentCollection: "Ac" },
  trim: { mediaStart: "Vc", mediaEnd: "Xc", clipStart: "kk", clipEnd: "Yj", clipDuration: "Dc" },
  media: {
    container: "kc",
    url: "yc",
    status: "od",
    error: "kg",
    dimensions: "Jc",
    duration: "xh",
    date: "nc",
    uploaded: "Gs",
    uploadSource: "SJ",
  },
  character: {
    entity: "Nc",
    looks: "Qg",
    previewMediaId: "Td",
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
  credits: { service: "Hv", total: "jx", query: "query", balanceMethod: "M1" },
};

/** Collection write fields of build 20261210.17_p3. */
export const DECEMBER_10_COLLECTION: CollectionWriteFormat = {
  tileId: "Hc", tileChange: "Wg", moveTarget: "Xj", moveTiles: "nb", deleteCollections: "mu",
};

/** Asset trash fields of build 20261210.17_p3. */
export const DECEMBER_10_TRASH: AssetTrashFormat = {
  entries: "py", tile: "Ea", trashed: "Bb", date: "hc", destination: "Go", sceneWorkflows: "Ef",
};

/** Character personality fields of build 20261210.17_p3. */
export const DECEMBER_10_BIO: CharacterBioFormat = { tileId: "Hc", tileChange: "Wg", notes: "PD" };

/** Character creation fields of build 20261210.17_p3. */
export const DECEMBER_10_CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Pa", entityKinds: ["PC"],
  collections: ["Xa"], completions: ["Ze"], created: ["gU"],
};

/** Character preview panel fields of build 20261210.17_p3. */
export const DECEMBER_10_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Pa", upload: "p7", marker: "Ura", portrait: "la", body: "ma",
  source: "sTa", busy: "SH", footerBusy: "Mi", pickerAssets: "ka", pickerSelect: "rra",
};

/** Character voice form fields of build 20261210.17_p3. */
export const DECEMBER_10_VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Pa", voiceMap: "Hba", selectedVoice: "uga",
  selectedRecord: "kOa", changeEmitter: "qia", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261210.17_p3. */
export const DECEMBER_10_VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "vv", entityQuery: "ma", savedVoice: "cQb", selectedVoice: "uga",
  previewSaved: "FW", pickerSelection: "Xq",
};
