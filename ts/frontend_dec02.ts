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
  VoiceConfirmationFormat,
  ProjectStoreFormat,
  PromptComposerFormat,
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
  componentSlots: ["ha", "la", "ka", "na", "Ug", "xT"],
  lContextView: "Rq",
  scene: { clips: "Qc", history: "rh" },
  mutations: {
    tileId: "wd", tileChange: "vg", sceneWorkflows: "Sg", sceneCollection: "Ec",
    sceneCreated: "wgb", sceneId: "vc", trimStart: "Jg", trimEnd: "Hg",
  },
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

/** Prompt composer fields of build 20261202.00. */
export const DECEMBER_02_PROMPT_COMPOSER: PromptComposerFormat = {
  promptState: "Oa", applyPrompt: "hp", segments: "Nf", promptEmpty: "Be", validator: "If",
  validatorReason: "Xhb", richEditor: "dN", editorView: "Mh", pmTransaction: "tf", pmDispatch: "Td",
  submit: "submit", canSubmit: "kQ", settingsOverlay: "ZQ", disabledReason: "UZ", settingsSetCount: "dAa",
  pagePromptHost: "yA", hostToggleAgent: "Kw", hostIsAgent: "rl", hostManualBox: "Dp",
};
