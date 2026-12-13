// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261120.00_p0.

import type {
  AgentAttachmentFormat,
  AgentChatFormat,
  AgentSettingsFormat,
  FrontendBuildEntry,
  ProjectStoreFormat,
  SnapshotFormat,
} from "./frontend_builds";

/** Project store format of build 20261120.00. */
const STORE: ProjectStoreFormat = {
  storeClass: "GO",
  lifecycle: "Ba",
  destroyed: "Va",
  projectId: "ua",
  tilesService: "ma",
  queryClient: "Wa",
  dispatcher: "YJ",
  rows: "yb",
  tileQuery: "rs",
  mutator: "ld",
  errorStream: "Da",
  componentSlots: ["fh", "ha", "Ew", "la", "ka"],
  lContextView: "zp",
  scene: { clips: "Uc", history: "Cg" },
  mutations: {
    tileId: "Xc", tileChange: "mf", sceneWorkflows: "ng", sceneCollection: "Dc",
    sceneCreated: "t6a", sceneId: "yc", trimStart: "dh", trimEnd: "ug",
  },
};

/** Snapshot format of build 20261120.00. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Cb", parentCollection: "Dc" },
  trim: { mediaStart: "Jc", mediaEnd: "Pc", clipStart: "Ji", clipEnd: "Ci", clipDuration: "nc" },
  media: {
    container: "Kb",
    url: "kc",
    status: "od",
    error: "Bf",
    dimensions: "Bc",
    duration: "Cf",
    date: "lc",
    uploaded: "vp",
    uploadSource: "QE",
  },
  character: {
    entity: "Rc",
    looks: "Ng",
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
  credits: {
    service: "EG",
    total: "Ts",
    query: "query",
    balanceMethod: "YR",
  },
};

/** Agent chat format of build 20261120.00. */
const AGENT: AgentChatFormat = {
  page: "uu",
  transport: "na",
  injector: "Ab",
  composer: "z3",
  permissions: "f2",
  questions: "g2",
  project: "ua",
  lifecycle: "Ba",
  destroyed: "Va",
  exports: {
    allocate: "VN",
    init: "twc",
    sessionList: "swc",
    readSession: "Bwc",
    resume: "Cwc",
    rows: "s_",
    metadata: "u_",
    string: "p",
    turnType: "b0",
    turns: "lv",
    decode: "C_",
    hydrate: "rvc",
    reply: "hDc",
    permission: "DGc",
    plan: "PFc",
    newEnvelope: "S1",
    setContent: "D_",
    mutable: "br",
    finish: "dr",
    newContent: "TK",
    setParts: "SK",
    newPart: "NK",
    setText: "MK",
    errors: "HE",
    legacyDecision: "CGc",
    clearLegacyRequest: "svc",
    oneOf: "vr",
    toolEventType: "RZ",
    toolEventGroup: "TZ",
    toolResultType: "$Z",
    resultItems: "WZ",
    structFields: "GM",
    valueString: "VZ",
  },
  wire: {
    methods: { stop: "uv", deleteSession: "eM", renameSession: "Z2", clearSession: "eM", permissions: "La", answer: "nB" },
    send: { Oe: "Te", Gn: "Wn", hi: "wi", Aq: "Wq" },
    hydrate: { BF: "hG", hka: "Rla", xe: "Ce" },
    resume: { BF: "hG", TM: "BN" },
    formatTurn: { XJ: "DK", yc: "Ac" },
    permissionRequest: { Ig: "Of" },
    planRequest: { VE: "DF", hi: "wi" },
    planChoice: { aja: "Fka" },
    questionRequest: { Ig: "Of", Qj: "Nj", hi: "wi" },
    answer: { fk: "Lk", VN: "EO", HY: "DZ" },
    session: { Vh: "Jh", xe: "Ce" },
    turn: { Yu: "rv", Tf: "Yf" },
    stream: { Oh: "Ah", Bx: "Sx" },
    user: { Gh: "Nh", Uy: "lz" },
    character: { Nc: "Oc" },
    reply: { Oh: "Ah", ci: "oi", jna: "Uoa" },
    permissionCard: { Vz: "rA", Ls: "Wr" },
    permissionSummary: { qsa: "nua", joa: "Wpa", loa: "Ypa" },
    questionCard: { Qm: "nn", Qj: "Nj", Ls: "Wr" },
    question: { fk: "Lk", dt: "lq", cj: "Yi" },
    option: { zq: "gq", recommended: "eaa" },
    planBlock: "cA",
    plan: { XDa: "lGa", FOa: "mRa" },
    errors: { IC: "mD" },
  },
};

/** Agent settings format of build 20261120.00. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "Wa",
  requestClient: "ka",
  exports: {
    projectService: "$N", projectKey: "pM", modelService: "UN", modelKey: "wGb",
    fetchModels: "yGb", serviceTier: "EG", locale: "nh", modelOptions: "UO",
    defaultModel: "OO", selectModel: "NZ", aspectLabels: "NE", videoAspects: "$O",
    imageAspect: "rmc", videoAspect: "smc", request: "$y", settings: "Q_",
    mask: "gr", card: "AM", rpc: "kx", updateMethod: "jEb", finish: "cc",
    message: "al", maskPaths: "er", string: "wv", strings: "yv", enumValue: "Ot",
    integer: "uv", boolean: "ht", setCards: "Jsc", setMemoryEnabled: "Isc",
  },
  wire: {
    metadata: "Kn", encode: "Eb",
    methods: {
      NL: "wM", PH: "uI", QH: "vI", rR: "gS", sR: "hS", Pg: "Vg", bz: "rz",
      QY: "NZ", ZY: "WZ", YN: "HO", cO: "KO", ML: "vM", Ww: "vx", xl: "Jl",
      Vl: "tm", mB: "MB", KH: "pI", MH: "rI",
    },
    groups: "yg", imageModels: "BI", videoModels: "No", tierDefaults: "sy",
    families: "jx", usages: "Xl", modelId: "hg", preferredModel: "fda",
  },
};

/** Agent attachment format of build 20261120.00. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "fh",
  tiles: "la",
  tileQuery: "rs",
  dispatcher: "he",
  injector: "Ab",
  consent: "kS",
  exports: {
    reference: "SO", message: "jBc", text: "QI", id: "VN", validateFiles: "UR",
    isVideo: "RR", mimeType: "OTb", imageSize: "QR", videoInfo: "UTb", confirmUpload: "jS",
  },
  fields: {
    character: "Oc", text: "Nc", references: "oc", accepted: "IA", errors: "Ir",
    duration: "pu", workflow: "lf", media: "Eh", file: "Nn", date: "lc",
    dimensions: "Bc", completion: "Jm", project: "ua",
  },
};

/** Verified formats of build 20261120.00_p0. */
export const NOVEMBER_20_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261120.00_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: {
    editor: "qu", entityQuery: "ma", savedVoice: "Xjb", selectedVoice: "A3",
    previewSaved: "MK", pickerSelection: "Qn",
  },
  characterPreview: {
    lifecycle: "Ba", destroyed: "Va", upload: "NV", marker: "hh", portrait: "ka", body: "ma",
    source: "Gza", busy: "mB", footerBusy: "Zh", pickerAssets: "xZ", pickerSelect: "Qda",
  },
  characterVoice: {
    lifecycle: "Ba", destroyed: "Va", voiceMap: "o_", selectedVoice: "A3",
    selectedRecord: "Pua", changeEmitter: "Pea", busy: "yb", emptyMap: true,
  },
  characterCreate: {
    lifecycle: "Ba", destroyed: "Va", entityKinds: ["pM"],
    collections: ["tb", "ub"], completions: ["De", "ve"], created: ["NH"],
  },
  projectTitle: { saveEmitter: "HSa", stateSignal: "state" },
  operations: {
    collection_write: {
      tileId: "Xc", tileChange: "mf", moveTarget: "mk", moveTiles: "yb", deleteCollections: "mu",
    },
    asset_trash_store: {
      entries: "tw", tile: "Ia", trashed: "Cb", date: "Xb", destination: "hn",
      sceneWorkflows: "Dj",
    },
    character_bio: { tileId: "Xc", tileChange: "mf", notes: "Zx" },
    agent_chat: AGENT,
    agent_attachments: ATTACHMENTS,
    project_upload: { page: AGENT, media: ATTACHMENTS },
    agent_settings: AGENT_SETTINGS,
  },
}];
