// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261207.00_p0.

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

/** Project store format of build 20261207.00. */
const STORE: ProjectStoreFormat = {
  storeClass: "YO",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "ob",
  dispatcher: "vL",
  rows: "nb",
  tileQuery: "Vb",
  mutator: "Fh",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Xa", "wW"],
  lContextView: "Gr",
  scene: { clips: "Oc", history: "Wg" },
  mutations: {
    tileId: "Ec", tileChange: "Dg", sceneWorkflows: "Nf", sceneCollection: "Ac",
    sceneCreated: "Sob", sceneId: "uc", trimStart: "eh", trimEnd: "Yg",
  },
};

/** Snapshot format of build 20261207.00. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Ab", parentCollection: "Ac" },
  trim: { mediaStart: "Nc", mediaEnd: "Qc", clipStart: "Lj", clipEnd: "Bj", clipDuration: "yc" },
  media: {
    container: "Tb",
    url: "vc",
    status: "kd",
    error: "Pf",
    dimensions: "Kc",
    duration: "Bg",
    date: "Xb",
    uploaded: "Br",
    uploadSource: "mK",
  },
  character: {
    entity: "Sc",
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
  credits: { service: "fM", total: "Hv", query: "query", balanceMethod: "jZ" },
};

/** Collection write fields of build 20261207.00. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "Ec", tileChange: "Dg", moveTarget: "bl", moveTiles: "nb", deleteCollections: "bt",
};

/** Asset trash fields of build 20261207.00. */
const TRASH: AssetTrashFormat = {
  entries: "Hw", tile: "Ea", trashed: "Ab", date: "Yb", destination: "Nn", sceneWorkflows: "Nf",
};

/** Character personality fields of build 20261207.00. */
const BIO: CharacterBioFormat = { tileId: "Ec", tileChange: "Dg", notes: "gC" };

/** Character creation fields of build 20261207.00. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["jB"],
  collections: ["Ya"], completions: ["Ve"], created: ["CR"],
};

/** Character preview panel fields of build 20261207.00. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "g3", marker: "hna", portrait: "ka", body: "ma",
  source: "zNa", busy: "NF", footerBusy: "ni", pickerAssets: "ka", pickerSelect: "zna",
};

/** Character voice form fields of build 20261207.00. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "D8", selectedVoice: "lca",
  selectedRecord: "tIa", changeEmitter: "hea", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261207.00. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "kx", entityQuery: "ma", savedVoice: "UFb", selectedVoice: "lca",
  previewSaved: "IT", pickerSelection: "Zp",
};

/** Agent chat format of build 20261207.00_p0. */
const AGENT: AgentChatFormat = {
  page: "ox",
  transport: "ta",
  injector: "kb",
  composer: "C2",
  canSend: "Db",
  permissions: "a1",
  questions: "c1",
  project: "oa",
  lifecycle: "wa",
  destroyed: "Qa",
  exports: {
    allocate: "UJ",
    init: "fnc",
    sessionList: "dnc",
    readSession: "enc",
    resume: "vnc",
    rows: "mT",
    metadata: "oT",
    string: "p",
    turnType: "BT",
    turns: "Ir",
    decode: "zkc",
    hydrate: "hlc",
    reply: "nad",
    permission: "yed",
    plan: "wed",
    newEnvelope: "N0",
    setContent: "uT",
    mutable: "As",
    finish: "Cs",
    newContent: "qt",
    setParts: "pt",
    newPart: "jt",
    setText: "it",
    errors: "bG",
    legacyDecision: "xed",
    clearLegacyRequest: "Fkc",
    oneOf: "Ys",
    toolEventType: "rT",
    toolEventGroup: "gT",
    toolResultType: "hT",
    resultItems: "fT",
    structFields: "BA",
    valueString: "eT",
  },
  wire: {
    methods: {
      stop: "Sy",
      deleteSession: "rN",
      renameSession: "Iba",
      clearSession: "rN",
      permissions: "Na",
      answer: "PF",
    },
    send: { Fb: "Bb", ua: "oa", Oe: "uf", Gn: "gq", hi: "Yf", Aq: "Vp" },
    hydrate: { BF: "xL", hka: "Lxa", xe: "Ae" },
    resume: { Fb: "Bb", ua: "oa", BF: "xL", TM: "Lx" },
    formatTurn: { XJ: "Sq", yc: "xc" },
    permissionRequest: { Ig: "Lf" },
    planRequest: { Fb: "Bb", ua: "oa", VE: "GB", hi: "Yf" },
    planChoice: { aja: "VY" },
    questionRequest: { Ig: "Lf", Qj: "Jk", hi: "Yf" },
    answer: { fk: "Fm", VN: "sV", HY: "L7" },
    session: { Vh: "Uh", xe: "Ae" },
    turn: { Yu: "Uw", Tf: "Te" },
    stream: { Oh: "rg", Bx: "Mi" },
    user: { Gh: "Ui", Uy: "iB" },
    character: { Nc: "hc" },
    reply: { Oh: "rg", ci: "qj", jna: "jBa" },
    permissionCard: { Vz: "oC", Ls: "Ar" },
    permissionSummary: { qsa: "CHa", joa: "tCa", loa: "vCa" },
    questionCard: { Qm: "Ho", Qj: "Jk", Ls: "Ar" },
    question: { fk: "Fm", dt: "Rn", cj: "kk" },
    option: { zq: "Vl", recommended: "Fka" },
    planBlock: "Yx",
    plan: { XDa: "ZUa", FOa: "gGa" },
    errors: { IC: "nF" },
  },
};

/** Agent settings format of build 20261207.00. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "ob",
  requestClient: "ka",
  exports: {
    projectService: "PL", projectKey: "NL", modelService: "eL", modelKey: "-",
    fetchModels: "-", serviceTier: "AH", locale: "gj", modelOptions: "rP",
    defaultModel: "pP", selectModel: "F4b", aspectLabels: "fG", videoAspects: "B4b",
    imageAspect: "t6b", videoAspect: "u6b", request: "uC", settings: "bC",
    mask: "Fs", card: "wN", rpc: "jB", updateMethod: "-", finish: "ec",
    message: "om", maskPaths: "Ds", string: "lt", strings: "By", enumValue: "Bw",
    integer: "wy", boolean: "Ov", setCards: "xgc", setMemoryEnabled: "wgc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "vx",
    updateMethod: {
      values: { mb: "Kcr7Ub", rb: false },
      exports: { tb: "vC", wb: "uC" },
      marker: "dB",
    },
  },
  wire: {
    metadata: "Op", encode: "Hb",
    methods: {
      NL: "RN", PH: "ZN", QH: "bO", rR: "oZ", sR: "pZ", Pg: "Vh", bz: "JD",
      QY: "X7", ZY: "g8", YN: "uV", cO: "yV", ML: "VS", Ww: "yu", xl: "Kl",
      Vl: "En", mB: "zG", KH: "SN", MH: "WN",
    },
    groups: "Ff", imageModels: "ws", videoModels: "rn", tierDefaults: "Fw",
    families: "dz", usages: "Un", modelId: "Ye", preferredModel: "Hna",
  },
};

/** Agent attachment and upload format of build 20261207.00. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Vb",
  dispatcher: "Ze",
  injector: "kb",
  consent: "AR",
  exports: {
    reference: "iQ", message: "Y8c", text: "vK", id: "UJ", validateFiles: "yR",
    isVideo: "rR", mimeType: "S$b", imageSize: "wR", videoInfo: "Y$b", confirmUpload: "BR",
  },
  fields: {
    character: "hc", text: "Pc", references: "qc", accepted: "iF", errors: "vt",
    duration: "nx", workflow: "Uf", media: "Oi", file: "qp", date: "Xb",
    dimensions: "Kc", completion: "Qo", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261207.00. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "ox",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};

/** Verified formats of build 20261207.00_p0. */
export const DECEMBER_07_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261207.00_p0", {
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
