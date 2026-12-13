// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261208.18_p0.

import type {
  AgentAttachmentFormat,
  AgentChatFormat,
  AgentSettingsFormat,
  AssetTrashFormat,
  CharacterBioFormat,
  CharacterCreateFormat,
  CharacterPreviewFormat,
  CharacterVoiceFormat,
  CollectionWriteFormat,
  FrontendBuildEntry,
  ProjectStoreFormat,
  PromptItemsFormat,
  ProjectUploadFormat,
  SnapshotFormat,
  VoiceConfirmationFormat,
} from "./frontend_builds";

/** Project store format of build 20261208.18_p0. */
const STORE: ProjectStoreFormat = {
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
const SNAPSHOT: SnapshotFormat = {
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
const COLLECTION: CollectionWriteFormat = {
  tileId: "Fc", tileChange: "Ng", moveTarget: "Mj", moveTiles: "nb", deleteCollections: "Et",
};

/** Asset trash fields of build 20261208.18_p0. */
const TRASH: AssetTrashFormat = {
  entries: "lx", tile: "Ea", trashed: "Ab", date: "Xb", destination: "Xn", sceneWorkflows: "yf",
};

/** Character personality fields of build 20261208.18_p0. */
const BIO: CharacterBioFormat = { tileId: "Fc", tileChange: "Ng", notes: "EC" };

/** Character creation fields of build 20261208.18_p0. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["KB"],
  collections: ["Wa"], completions: ["lf"], created: ["wS"],
};

/** Character preview panel fields of build 20261208.18_p0. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "K4", marker: "Loa", portrait: "la", body: "ma",
  source: "wPa", busy: "wG", footerBusy: "Ci", pickerAssets: "ka", pickerSelect: "joa",
};

/** Character voice form fields of build 20261208.18_p0. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "k$", selectedVoice: "Kda",
  selectedRecord: "qKa", changeEmitter: "Bfa", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261208.18_p0. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "sx", entityQuery: "ma", savedVoice: "PIb", selectedVoice: "Kda",
  previewSaved: "DU", pickerSelection: "qq",
};

/** Agent chat format of build 20261208.18_p0. */
const AGENT: AgentChatFormat = {
  page: "wx",
  transport: "Aa",
  injector: "hb",
  composer: "$0",
  canSend: "Db",
  permissions: "Y0",
  questions: "a1",
  project: "oa",
  lifecycle: "wa",
  destroyed: "Qa",
  exports: {
    allocate: "zJ",
    init: "Qrc",
    sessionList: "Prc",
    readSession: "VT",
    resume: "gsc",
    rows: "qT",
    metadata: "sT",
    string: "p",
    turnType: "FT",
    turns: "Qr",
    decode: "xT",
    hydrate: "Ppc",
    reply: "ued",
    permission: "Eid",
    plan: "Cid",
    newEnvelope: "M0",
    setContent: "zT",
    mutable: "Js",
    finish: "Ls",
    newContent: "zt",
    setParts: "yt",
    newPart: "st",
    setText: "rt",
    errors: "zF",
    legacyDecision: "Did",
    clearLegacyRequest: "npc",
    oneOf: "gt",
    toolEventType: "vT",
    toolEventGroup: "iT",
    toolResultType: "jT",
    resultItems: "hT",
    structFields: "gA",
    valueString: "gT",
  },
  wire: {
    methods: {
      stop: "qz",
      busy: "ma",
      deleteSession: "cO",
      renameSession: "eda",
      clearSession: "cO",
      permissions: "Ha",
      answer: "yG",
    },
    send: { Fb: "Bb", ua: "oa", Oe: "Hf", Gn: "vq", hi: "rf", Aq: "mq" },
    hydrate: { BF: "fM", hka: "Qza", xe: "qe" },
    resume: { Fb: "Bb", ua: "oa", BF: "fM", TM: "ly" },
    formatTurn: { XJ: "jr", yc: "vc" },
    permissionRequest: { Ig: "Vf" },
    planRequest: { Fb: "Bb", ua: "oa", VE: "gC", hi: "rf" },
    planChoice: { aja: "f_" },
    questionRequest: { Ig: "Vf", Qj: "Wk", hi: "rf" },
    answer: { fk: "Mm", VN: "BW", HY: "u9" },
    session: { Vh: "Xg", xe: "qe" },
    turn: { Yu: "yx", Tf: "Qe" },
    stream: { Oh: "wg", Bx: "Qi" },
    user: { Gh: "ij", Uy: "Mx" },
    character: { Nc: "jc" },
    reply: { Oh: "wg", ci: "Fj", jna: "mDa" },
    permissionCard: { Vz: "NC", Ls: "Qr" },
    permissionSummary: { qsa: "yJa", joa: "vEa", loa: "xEa" },
    questionCard: { Qm: "So", Qj: "Wk", Ls: "Qr" },
    question: { fk: "Mm", dt: "eo", cj: "Bk" },
    option: { zq: "jm", recommended: "ama" },
    planBlock: "zy",
    plan: { XDa: "gXa", FOa: "aIa" },
    errors: { IC: "XF" },
  },
};

/** Agent settings format of build 20261208.18_p0. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "lb",
  requestClient: "ka",
  exports: {
    projectService: "rL", projectKey: "pL", modelService: "GK", modelKey: "-",
    fetchModels: "-", serviceTier: "ZG", locale: "hj", modelOptions: "ZO",
    defaultModel: "YO", selectModel: "f7b", aspectLabels: "EF", videoAspects: "b7b",
    imageAspect: "V8b", videoAspect: "W8b", request: "PB", settings: "wB",
    mask: "Os", card: "fN", rpc: "OA", updateMethod: "-", finish: "ec",
    message: "um", maskPaths: "Ms", string: "ut", strings: "By", enumValue: "Lw",
    integer: "xy", boolean: "Yv", setCards: "kjc", setMemoryEnabled: "jjc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Rx",
    updateMethod: {
      values: { ob: "Kcr7Ub", rb: false },
      exports: { tb: "QB", wb: "PB" },
      marker: "IA",
    },
  },
  wire: {
    metadata: "cq", encode: "Hb",
    methods: {
      NL: "AO", PH: "IO", QH: "JO", rR: "x_", sR: "y_", Pg: "Uh", bz: "qE",
      QY: "G9", ZY: "N9", YN: "FW", cO: "JW", ML: "OT", Ww: "Wu", xl: "Yl",
      Vl: "Mn", mB: "jH", KH: "BO", MH: "FO",
    },
    groups: "Of", imageModels: "Os", videoModels: "yn", tierDefaults: "jx",
    families: "Dz", usages: "io", modelId: "nf", preferredModel: "npa",
  },
};

/** Agent attachment and upload format of build 20261208.18_p0. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Fb",
  dispatcher: "tf",
  injector: "hb",
  consent: "gR",
  exports: {
    reference: "OP", message: "dcd", text: "aK", id: "zJ", validateFiles: "eR",
    isVideo: "YQ", mimeType: "ucc", imageSize: "cR", videoInfo: "Acc", confirmUpload: "hR",
  },
  fields: {
    character: "jc", text: "Nc", references: "kc", accepted: "SF", errors: "Rt",
    duration: "Kx", workflow: "lg", media: "Vi", file: "Gp", date: "lc",
    dimensions: "Lc", completion: "cp", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261208.18_p0. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "wx",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};

/** Prompt ingredient names of build 20261208.18_p0. */
const PROMPT_ITEMS: PromptItemsFormat = {
  store: "Oa", group: "kc", slot: "de", state: "Yp", pool: "ka", pick: "mqa",
};

/** Verified formats of build 20261208.18_p0. */
export const DECEMBER_08_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261208.18_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  promptItems: PROMPT_ITEMS,
  projectTitle: { saveEmitter: "z7a", stateSignal: "state" },
  operations: {
    collection_write: COLLECTION,
    asset_trash_store: TRASH,
    character_bio: BIO,
    agent_chat: AGENT,
    agent_attachments: ATTACHMENTS,
    project_upload: { page: PAGE, media: ATTACHMENTS },
    agent_settings: AGENT_SETTINGS,
  },
}];
