// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261204.08_p0.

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

/** Project store format of build 20261204.08. */
const STORE: ProjectStoreFormat = {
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
  mutations: {
    tileId: "Fc", tileChange: "Bg", sceneWorkflows: "qh", sceneCollection: "Gc",
    sceneCreated: "Xmb", sceneId: "uc", trimStart: "dh", trimEnd: "Yg",
  },
};

/** Snapshot format of build 20261204.08. */
const SNAPSHOT: SnapshotFormat = {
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
const COLLECTION: CollectionWriteFormat = {
  tileId: "Fc", tileChange: "Bg", moveTarget: "Zk", moveTiles: "wb", deleteCollections: "Xt",
};

/** Asset trash fields of build 20261204.08. */
const TRASH: AssetTrashFormat = {
  entries: "kw", tile: "Ga", trashed: "Ab", date: "Yb", destination: "Hn", sceneWorkflows: "qh",
};

/** Character personality fields of build 20261204.08. */
const BIO: CharacterBioFormat = { tileId: "Fc", tileChange: "Bg", notes: "KB" };

/** Character creation fields of build 20261204.08. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["MA"],
  collections: ["mb"], completions: ["We"], created: ["CR"],
};

/** Character preview panel fields of build 20261204.08. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "i2", marker: "jma", portrait: "ka", body: "ma",
  source: "tMa", busy: "tF", footerBusy: "ii", pickerAssets: "ka", pickerSelect: "Ana",
};

/** Character voice form fields of build 20261204.08. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "J7", selectedVoice: "tba",
  selectedRecord: "nHa", changeEmitter: "kda", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261204.08. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Gw", entityQuery: "ma", savedVoice: "UDb", selectedVoice: "tba",
  previewSaved: "rQ", pickerSelection: "Kp",
};

/** Agent chat format of build 20261204.08_p0. */
const AGENT: AgentChatFormat = {
  page: "Kw",
  transport: "ta",
  injector: "lb",
  composer: "E2",
  canSend: "Db",
  permissions: "d1",
  questions: "f1",
  project: "oa",
  lifecycle: "wa",
  destroyed: "Qa",
  exports: {
    allocate: "XJ",
    init: "g4b",
    sessionList: "e4b",
    readSession: "f4b",
    resume: "w4b",
    rows: "XP",
    metadata: "ZP",
    string: "p",
    turnType: "jQ",
    turns: "Gx",
    decode: "A1b",
    hydrate: "t2b",
    reply: "w4c",
    permission: "A8c",
    plan: "w8c",
    newEnvelope: "Q0",
    setContent: "eQ",
    mutable: "Y",
    finish: "gs",
    newContent: "Ys",
    setParts: "Xs",
    newPart: "Rs",
    setText: "Qs",
    errors: "LG",
    legacyDecision: "z8c",
    clearLegacyRequest: "TZb",
    oneOf: "Fs",
    toolEventType: "bQ",
    toolEventGroup: "RP",
    toolResultType: "SP",
    resultItems: "QP",
    structFields: "mA",
    valueString: "PP",
  },
  wire: {
    methods: {
      stop: "yy",
      deleteSession: "MR",
      renameSession: "Raa",
      clearSession: "MR",
      permissions: "Ma",
      answer: "wF",
    },
    send: { Fb: "Bb", ua: "oa", Oe: "wf", Gn: "Qp", hi: "Xf", Aq: "Hp" },
    hydrate: { BF: "RK", hka: "Ewa", xe: "Ae" },
    resume: { Fb: "Bb", ua: "oa", BF: "RK", TM: "sx" },
    formatTurn: { XJ: "Cq", yc: "Ac" },
    permissionRequest: { Ig: "Jf" },
    planRequest: { Fb: "Bb", ua: "oa", VE: "GB", hi: "Xf" },
    planChoice: { aja: "hY" },
    questionRequest: { Ig: "Jf", Qj: "Wk", hi: "Xf" },
    answer: { fk: "ym", VN: "IU", HY: "S6" },
    session: { Vh: "Ph", xe: "Ae" },
    turn: { Yu: "yw", Tf: "Te" },
    stream: { Oh: "ng", Bx: "Hi" },
    user: { Gh: "Pi", Uy: "LA" },
    character: { Nc: "hc" },
    reply: { Oh: "ng", ci: "lj", jna: "bAa" },
    permissionCard: { Vz: "UB", Ls: "Zr" },
    permissionSummary: { qsa: "wGa", joa: "nBa", loa: "pBa" },
    questionCard: { Qm: "Xo", Qj: "Wk", Ls: "Zr" },
    question: { fk: "ym", dt: "Vm", cj: "fk" },
    option: { zq: "Ql", recommended: "Hja" },
    planBlock: "Ex",
    plan: { XDa: "PTa", FOa: "bFa" },
    errors: { IC: "QE" },
  },
};

/** Agent settings format of build 20261204.08. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "ub",
  requestClient: "ka",
  exports: {
    projectService: "$J", projectKey: "SJ", modelService: "lL", modelKey: "-",
    fetchModels: "-", serviceTier: "iI", locale: "Ui", modelOptions: "WQ",
    defaultModel: "SQ", selectModel: "wic", aspectLabels: "PG", videoAspects: "A8b",
    imageAspect: "sic", videoAspect: "tic", request: "OC", settings: "OJ",
    mask: "js", card: "sN", rpc: "iB", updateMethod: "-", finish: "ac",
    message: "$l", maskPaths: "hs", string: "Ts", strings: "Wx", enumValue: "Yv",
    integer: "Rx", boolean: "nv", setCards: "ckc", setMemoryEnabled: "bkc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Rw",
    updateMethod: {
      values: { Za: "Kcr7Ub", nb: false },
      exports: { ob: "PC", tb: "OC" },
      marker: "aB",
    },
  },
  wire: {
    metadata: "Ap", encode: "Hb",
    methods: {
      NL: "hS", PH: "qN", QH: "rN", rR: "BY", sR: "CY", Pg: "Vh", bz: "pD",
      QY: "g7", ZY: "n7", YN: "KU", cO: "NU", ML: "fS", Ww: "VA", xl: "jm",
      Vl: "ho", mB: "dG", KH: "jN", MH: "nN",
    },
    groups: "Ef", imageModels: "Yr", videoModels: "jn", tierDefaults: "Xx",
    families: "Hy", usages: "Nn", modelId: "Ze", preferredModel: "Jma",
  },
};

/** Agent attachment and upload format of build 20261204.08. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Nb",
  dispatcher: "df",
  injector: "lb",
  consent: "qS",
  exports: {
    reference: "UQ", message: "i2c", text: "AK", id: "XJ", validateFiles: "gS",
    isVideo: "dS", mimeType: "pac", imageSize: "cS", videoInfo: "wac", confirmUpload: "pS",
  },
  fields: {
    character: "hc", text: "Pc", references: "tc", accepted: "ME", errors: "dt",
    duration: "Lw", workflow: "Qf", media: "Ji", file: "Uo", date: "Wb",
    dimensions: "Lc", completion: "Co", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261204.08. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "Kw",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};

/** Verified formats of build 20261204.08_p0. */
export const DECEMBER_04B_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261204.08_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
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
