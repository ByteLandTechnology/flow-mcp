// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261203.00_p0.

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
  ProjectUploadFormat,
  SnapshotFormat,
  VoiceConfirmationFormat,
} from "./frontend_builds";

/** Project store format of build 20261203.00. */
const STORE: ProjectStoreFormat = {
  storeClass: "GP",
  lifecycle: "wa",
  destroyed: "Pa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "ub",
  dispatcher: "vJ",
  rows: "wb",
  tileQuery: "Mb",
  mutator: "ee",
  errorStream: "na",
  componentSlots: ["Ya", "ka", "TT"],
  lContextView: "Wq",
  scene: { clips: "Qc", history: "Pg" },
  mutations: {
    tileId: "Ic", tileChange: "xg", sceneWorkflows: "hh", sceneCollection: "Fc",
    sceneCreated: "gib", sceneId: "wc", trimStart: "Ug", trimEnd: "Rg",
  },
};

/** Snapshot format of build 20261203.00. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "yb", parentCollection: "Fc" },
  trim: { mediaStart: "Nc", mediaEnd: "Sc", clipStart: "vj", clipEnd: "lj", clipDuration: "Dc" },
  media: {
    container: "Rb",
    url: "oc",
    status: "od",
    error: "rg",
    dimensions: "Lc",
    duration: "ug",
    date: "Vb",
    uploaded: "Ir",
    uploadSource: "SH",
  },
  character: {
    entity: "Tc",
    looks: "Mg",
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
  credits: { service: "bJ", total: "Ju", query: "query", balanceMethod: "FW" },
};

/** Collection write fields of build 20261203.00. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "Ic", tileChange: "xg", moveTarget: "Mk", moveTiles: "wb", deleteCollections: "Xv",
};

/** Asset trash fields of build 20261203.00. */
const TRASH: AssetTrashFormat = {
  entries: "Ev", tile: "Ga", trashed: "yb", date: "Xb", destination: "ln", sceneWorkflows: "hh",
};

/** Character personality fields of build 20261203.00. */
const BIO: CharacterBioFormat = { tileId: "Ic", tileChange: "xg", notes: "PA" };

/** Character creation fields of build 20261203.00. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Pa", entityKinds: ["Oz"],
  collections: ["kb"], completions: ["Oe"], created: ["UP"],
};

/** Character preview panel fields of build 20261203.00. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Pa", upload: "X_", marker: "Bja", portrait: "ka", body: "ma",
  source: "LIa", busy: "CE", footerBusy: "Oh", pickerAssets: "ka", pickerSelect: "lp",
};

/** Character voice form fields of build 20261203.00. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Pa", voiceMap: "s5", selectedVoice: "W9",
  selectedRecord: "IDa", changeEmitter: "bma", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261203.00. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "ww", entityQuery: "ma", savedVoice: "Lyb", selectedVoice: "W9",
  previewSaved: "IO", pickerSelection: "lp",
};

/** Agent chat format of build 20261203.00_p0. */
const AGENT: AgentChatFormat = {
  page: "Aw",
  transport: "na",
  injector: "tb",
  composer: "R2",
  canSend: "Cb",
  permissions: "p1",
  questions: "r1",
  project: "oa",
  lifecycle: "wa",
  destroyed: "Pa",
  exports: {
    allocate: "QK",
    init: "j2b",
    sessionList: "h2b",
    readSession: "i2b",
    resume: "y2b",
    rows: "JQ",
    metadata: "LQ",
    string: "p",
    turnType: "WQ",
    turns: "xx",
    decode: "D_b",
    hydrate: "w0b",
    reply: "xZc",
    permission: "s2c",
    plan: "g1c",
    newEnvelope: "c1",
    setContent: "RQ",
    mutable: "Y",
    finish: "as",
    newContent: "Ss",
    setParts: "Rs",
    newPart: "Ls",
    setText: "Ks",
    errors: "EH",
    legacyDecision: "r2c",
    clearLegacyRequest: "YXb",
    oneOf: "zs",
    toolEventType: "OQ",
    toolEventGroup: "DQ",
    toolResultType: "EQ",
    resultItems: "CQ",
    structFields: "bA",
    valueString: "BQ",
  },
  wire: {
    methods: {
      stop: "Dx",
      deleteSession: "fQ",
      renameSession: "v9",
      clearSession: "fQ",
      permissions: "Na",
      answer: "EE",
    },
    send: { Fb: "Bb", ua: "oa", Oe: "qf", Gn: "yp", hi: "Tf", Aq: "dr" },
    hydrate: { BF: "xJ", hka: "Bta", xe: "ze" },
    resume: { Fb: "Bb", ua: "oa", BF: "xJ", TM: "zw" },
    formatTurn: { XJ: "xO", yc: "Ec" },
    permissionRequest: { Ig: "Df" },
    planRequest: { Fb: "Bb", ua: "oa", VE: "KA", hi: "Tf" },
    planChoice: { aja: "pW" },
    questionRequest: { Ig: "Df", Qj: "Jk", hi: "Tf" },
    answer: { fk: "hm", VN: "RS", HY: "B4" },
    session: { Vh: "Wh", xe: "ze" },
    turn: { Yu: "Ov", Tf: "df" },
    stream: { Oh: "jg", Bx: "zi" },
    user: { Gh: "Mi", Uy: "lC" },
    character: { Nc: "nc" },
    reply: { Oh: "jg", ci: "ej", jna: "Nwa" },
    permissionCard: { Vz: "yD", Ls: "Hr" },
    permissionSummary: { qsa: "WCa", joa: "Vxa", loa: "Xxa" },
    questionCard: { Qm: "Lo", Qj: "Jk", Ls: "Hr" },
    question: { fk: "hm", dt: "Gm", cj: "Tj" },
    option: { zq: "Rr", recommended: "Rga" },
    planBlock: "Ey",
    plan: { XDa: "WPa", FOa: "GBa" },
    errors: { IC: "YD" },
  },
};

/** Agent settings format of build 20261203.00. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "ub",
  requestClient: "ka",
  exports: {
    projectService: "UK", projectKey: "LK", modelService: "gM", modelKey: "-",
    fetchModels: "-", serviceTier: "bJ", locale: "Si", modelOptions: "HR",
    defaultModel: "DR", selectModel: "cgc", aspectLabels: "IH", videoAspects: "z6b",
    imageAspect: "$fc", videoAspect: "agc", request: "HC", settings: "HK",
    mask: "ds", card: "dO", rpc: "XA", updateMethod: "-", finish: "bc",
    message: "Ul", maskPaths: "bs", string: "Ns", strings: "Lx", enumValue: "Pv",
    integer: "Gx", boolean: "gv", setCards: "Ahc", setMemoryEnabled: "zhc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "iw",
    updateMethod: {
      values: { Za: "Kcr7Ub", lb: false },
      exports: { mb: "IC", ob: "HC" },
      marker: "PA",
    },
  },
  wire: {
    metadata: "Yo", encode: "Gb",
    methods: {
      NL: "AQ", PH: "ML", QH: "NL", rR: "KW", sR: "LW", Pg: "Nh", bz: "rC",
      QY: "N4", ZY: "U4", YN: "VS", cO: "YS", ML: "yQ", Ww: "Yz", xl: "Ql",
      Vl: "Hn", mB: "kF", KH: "FL", MH: "JL",
    },
    groups: "If", imageModels: "qw", videoModels: "Nm", tierDefaults: "jx",
    families: "Nx", usages: "un", modelId: "Qe", preferredModel: "Zja",
  },
};

/** Agent attachment and upload format of build 20261203.00. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Ya",
  tiles: "ka",
  tileQuery: "Mb",
  dispatcher: "Ye",
  injector: "tb",
  consent: "aT",
  exports: {
    reference: "FR", message: "sXc", text: "uL", id: "QK", validateFiles: "SS",
    isVideo: "PS", mimeType: "c9b", imageSize: "OS", videoInfo: "j9b", confirmUpload: "$S",
  },
  fields: {
    character: "nc", text: "Oc", references: "qc", accepted: "UD", errors: "Js",
    duration: "bw", workflow: "Of", media: "Bi", file: "Ho", date: "Vb",
    dimensions: "Lc", completion: "eo", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261203.00. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "Aw",
  lifecycle: "wa",
  destroyed: "Pa",
  project: "oa",
};

/** Verified formats of build 20261203.00_p0. */
export const DECEMBER_03_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261203.00_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  projectTitle: { saveEmitter: "Q2a", stateSignal: "state" },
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
