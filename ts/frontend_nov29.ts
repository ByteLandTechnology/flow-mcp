// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261129.06_p0.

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

/** Project store format of build 20261129.06. */
const STORE: ProjectStoreFormat = {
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
  componentSlots: ["ha", "la", "ka", "na", "Hg", "OR"],
  lContextView: "lq",
  scene: { clips: "Pc", history: "Xg" },
  mutations: {
    tileId: "ud", tileChange: "hg", sceneWorkflows: "Fg", sceneCollection: "xc",
    sceneCreated: "Kbb", sceneId: "yc", trimStart: "vg", trimEnd: "tg",
  },
};

/** Snapshot format of build 20261129.06. */
const SNAPSHOT: SnapshotFormat = {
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
const COLLECTION: CollectionWriteFormat = {
  tileId: "ud", tileChange: "hg", moveTarget: "Ok", moveTiles: "yb", deleteCollections: "Xu",
};

/** Asset trash fields of build 20261129.06. */
const TRASH: AssetTrashFormat = {
  entries: "Tv", tile: "Ha", trashed: "wb", date: "Zb", destination: "Bm", sceneWorkflows: "Fg",
};

/** Character personality fields of build 20261129.06. */
const BIO: CharacterBioFormat = { tileId: "ud", tileChange: "hg", notes: "mz" };

/** Character creation fields of build 20261129.06. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["wO"],
  collections: ["tb"], completions: ["Be"], created: ["zJ"],
};

/** Character preview panel fields of build 20261129.06. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "sY", marker: "Ofa", portrait: "ka", body: "ma",
  source: "MDa", busy: "IC", footerBusy: "Qh", pickerAssets: "ka", pickerSelect: "Yga",
};

/** Character voice form fields of build 20261129.06. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "m2", selectedVoice: "D6",
  selectedRecord: "Mya", changeEmitter: "bia", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261129.06. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Gv", entityQuery: "ma", savedVoice: "yrb", selectedVoice: "D6",
  previewSaved: "RM", pickerSelection: "yo",
};

/** Agent chat format of build 20261129.06_p0. */
const AGENT: AgentChatFormat = {
  page: "Kv",
  transport: "na",
  injector: "ob",
  composer: "f3",
  canSend: "Bb",
  permissions: "J1",
  questions: "K1",
  project: "oa",
  lifecycle: "wa",
  destroyed: "Qa",
  exports: {
    allocate: "UP",
    init: "IUb",
    sessionList: "HUb",
    readSession: "SUb",
    resume: "UUb",
    rows: "yR",
    metadata: "AR",
    string: "p",
    turnType: "sSb",
    turns: "Iw",
    decode: "$Rb",
    hydrate: "ZSb",
    reply: "kNc",
    permission: "fRc",
    plan: "WPc",
    newEnvelope: "w1",
    setContent: "FR",
    mutable: "sr",
    finish: "ur",
    newContent: "is",
    setParts: "hs",
    newPart: "bs",
    setText: "as",
    errors: "uG",
    legacyDecision: "eRc",
    clearLegacyRequest: "QPb",
    oneOf: "Tr",
    toolEventType: "DR",
    toolEventGroup: "sR",
    toolResultType: "tR",
    resultItems: "rR",
    structFields: "ny",
    valueString: "qR",
  },
  wire: {
    methods: {
      stop: "jw",
      deleteSession: "kO",
      renameSession: "e6",
      clearSession: "kO",
      permissions: "Na",
      answer: "JC",
    },
    send: { ua: "oa", Oe: "lf", Gn: "Do", hi: "Oi", Aq: "rq" },
    hydrate: { BF: "KH", hka: "hpa", xe: "Le" },
    resume: { ua: "oa", BF: "KH", TM: "MP" },
    formatTurn: { XJ: "IM", yc: "Hc" },
    permissionRequest: { Ig: "Nf" },
    planRequest: { ua: "oa", VE: "gz", hi: "Oi" },
    planChoice: { aja: "Zna" },
    questionRequest: { Ig: "Nf", Qj: "lk", hi: "Oi" },
    answer: { fk: "yl", VN: "NQ", HY: "t1" },
    session: { Vh: "Bi", xe: "Le" },
    turn: { Yu: "Pu", Tf: "ig" },
    stream: { Oh: "mh", Bx: "Vl" },
    user: { Gh: "fi", Uy: "BA" },
    character: { Nc: "vc" },
    reply: { Oh: "mh", ci: "Mi", jna: "xsa" },
    permissionCard: { Vz: "KB", Ls: "Ps" },
    permissionSummary: { qsa: "gya", joa: "Bta", loa: "Dta" },
    questionCard: { Qm: "Sn", Qj: "lk", Ls: "Ps" },
    question: { fk: "yl", dt: "dr", cj: "vj" },
    option: { zq: "Xq", recommended: "lda" },
    planBlock: "nz",
    plan: { XDa: "RKa", FOa: "Swa" },
    errors: { IC: "lC" },
  },
};

/** Agent settings format of build 20261129.06. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "Wa",
  requestClient: "ha",
  exports: {
    projectService: "ZP", projectKey: "sO", modelService: "OJ", modelKey: "-",
    fetchModels: "-", serviceTier: "uI", locale: "mh", modelOptions: "xS",
    defaultModel: "tS", selectModel: "o9b", aspectLabels: "DG", videoAspects: "kZb",
    imageAspect: "m9b", videoAspect: "n9b", request: "TA", settings: "YL",
    mask: "xr", card: "GO", rpc: "dz", updateMethod: "-", finish: "ac",
    message: "gl", maskPaths: "vr", string: "ds", strings: "Ww", enumValue: "bv",
    integer: "Sw", boolean: "wu", setCards: "L$b", setMemoryEnabled: "K$b",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "gv",
    updateMethod: {
      values: { Va: "Kcr7Ub", lb: false },
      exports: { Za: "UA", nb: "TA" },
      marker: "Sy",
    },
  },
  wire: {
    metadata: "lo", encode: "Eb",
    methods: {
      NL: "DO", PH: "jK", QH: "kK", rR: "tU", sR: "uU", Pg: "rh", bz: "GA",
      QY: "I1", ZY: "Q1", YN: "QQ", cO: "TQ", ML: "CO", Ww: "Cy", xl: "um",
      Vl: "Um", mB: "jD", KH: "cK", MH: "gK",
    },
    groups: "Rf", imageModels: "KA", videoModels: "Jm", tierDefaults: "Fz",
    families: "ww", usages: "Gm", modelId: "Xe", preferredModel: "oga",
  },
};

/** Agent attachment and upload format of build 20261129.06. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Hg",
  tiles: "la",
  tileQuery: "mc",
  dispatcher: "Je",
  injector: "ob",
  consent: "IT",
  exports: {
    reference: "vS", message: "nLc", text: "SK", id: "UP", validateFiles: "AT",
    isVideo: "xT", mimeType: "F0b", imageSize: "wT", videoInfo: "M0b", confirmUpload: "HT",
  },
  fields: {
    character: "vc", text: "Mc", references: "rc", accepted: "gC", errors: "Er",
    duration: "Zu", workflow: "wf", media: "Sh", file: "vo", date: "Yb",
    dimensions: "Gc", completion: "vn", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261129.06. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "Kv",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};

/** Verified formats of build 20261129.06_p0. */
export const NOVEMBER_29_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261129.06_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  projectTitle: { saveEmitter: "cYa", stateSignal: "state" },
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
