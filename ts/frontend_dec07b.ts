// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261207.16_p1.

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

/** Project store format of build 20261207.16_p1. */
const STORE: ProjectStoreFormat = {
  storeClass: "RO",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "nb",
  dispatcher: "UL",
  rows: "ob",
  tileQuery: "Tb",
  mutator: "Ih",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "hb", "iX"],
  lContextView: "Pr",
  scene: { clips: "Oc", history: "Tg" },
  mutations: {
    tileId: "Ec", tileChange: "Gg", sceneWorkflows: "Jf", sceneCollection: "xc",
    sceneCreated: "tpb", sceneId: "uc", trimStart: "jh", trimEnd: "eh",
  },
};

/** Snapshot format of build 20261207.16_p1. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Ab", parentCollection: "xc" },
  trim: { mediaStart: "Pc", mediaEnd: "Qc", clipStart: "Rj", clipEnd: "Ij", clipDuration: "zc" },
  media: {
    container: "Vb",
    url: "vc",
    status: "Zc",
    error: "Uf",
    dimensions: "Kc",
    duration: "Dg",
    date: "Yb",
    uploaded: "Jr",
    uploadSource: "LK",
  },
  character: {
    entity: "Tc",
    looks: "Yg",
    previewMediaId: "Nd",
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
  credits: { service: "LF", total: "Xv", query: "query", balanceMethod: "SZ" },
};

/** Collection write fields of build 20261207.16_p1. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "Ec", tileChange: "Gg", moveTarget: "Hj", moveTiles: "ob", deleteCollections: "wt",
};

/** Asset trash fields of build 20261207.16_p1. */
const TRASH: AssetTrashFormat = {
  entries: "Ww", tile: "Ea", trashed: "Ab", date: "hc", destination: "Sn", sceneWorkflows: "Jf",
};

/** Character personality fields of build 20261207.16_p1. */
const BIO: CharacterBioFormat = { tileId: "Ec", tileChange: "Gg", notes: "wC" };

/** Character creation fields of build 20261207.16_p1. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["yB"],
  collections: ["Ya"], completions: ["Ye"], created: ["hS"],
};

/** Character preview panel fields of build 20261207.16_p1. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "f4", marker: "boa", portrait: "ka", body: "ma",
  source: "HOa", busy: "nG", footerBusy: "Bi", pickerAssets: "ka", pickerSelect: "Ana",
};

/** Character voice form fields of build 20261207.16_p1. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "E9", selectedVoice: "ida",
  selectedRecord: "DJa", changeEmitter: "Zea", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261207.16_p1. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "px", entityQuery: "ma", savedVoice: "BHb", selectedVoice: "ida",
  previewSaved: "lU", pickerSelection: "mq",
};

/** Agent chat format of build 20261207.16_p1. */
const AGENT: AgentChatFormat = {
  page: "tx",
  transport: "va",
  injector: "lb",
  composer: "y2",
  canSend: "Db",
  permissions: "V0",
  questions: "X0",
  project: "oa",
  lifecycle: "wa",
  destroyed: "Qa",
  exports: {
    allocate: "LJ",
    init: "Joc",
    sessionList: "Hoc",
    readSession: "Ioc",
    resume: "$oc",
    rows: "fT",
    metadata: "hT",
    string: "p",
    turnType: "tT",
    turns: "Lr",
    decode: "cmc",
    hydrate: "Kmc",
    reply: "fcd",
    permission: "qgd",
    plan: "ogd",
    newEnvelope: "H0",
    setContent: "nT",
    mutable: "Ds",
    finish: "Fs",
    newContent: "tt",
    setParts: "st",
    newPart: "mt",
    setText: "lt",
    errors: "LF",
    legacyDecision: "pgd",
    clearLegacyRequest: "imc",
    oneOf: "at",
    toolEventType: "kT",
    toolEventGroup: "$S",
    toolResultType: "aT",
    resultItems: "ZS",
    structFields: "vA",
    valueString: "YS",
  },
  wire: {
    methods: {
      stop: "gz",
      busy: "ma",
      deleteSession: "PN",
      renameSession: "Eca",
      clearSession: "PN",
      permissions: "Ma",
      answer: "pG",
    },
    send: { Fb: "Bb", ua: "oa", Oe: "rf", Gn: "rq", hi: "ff", Aq: "hq" },
    hydrate: { BF: "WL", hka: "Wya", xe: "re" },
    resume: { Fb: "Bb", ua: "oa", BF: "WL", TM: "Xx" },
    formatTurn: { XJ: "er", yc: "wc" },
    permissionRequest: { Ig: "Nf" },
    planRequest: { Fb: "Bb", ua: "oa", VE: "XB", hi: "ff" },
    planChoice: { aja: "FZ" },
    questionRequest: { Ig: "Nf", Qj: "Qk", hi: "ff" },
    answer: { fk: "Im", VN: "dW", HY: "M8" },
    session: { Vh: "kh", xe: "re" },
    turn: { Yu: "mx", Tf: "Qe" },
    stream: { Oh: "ug", Bx: "Ki" },
    user: { Gh: "dj", Uy: "xB" },
    character: { Nc: "jc" },
    reply: { Oh: "ug", ci: "Aj", jna: "vCa" },
    permissionCard: { Vz: "FC", Ls: "Ir" },
    permissionSummary: { qsa: "MIa", joa: "GDa", loa: "IDa" },
    questionCard: { Qm: "Mo", Qj: "Qk", Ls: "Ir" },
    question: { fk: "Im", dt: "Wn", cj: "xk" },
    option: { zq: "dm", recommended: "vla" },
    planBlock: "oy",
    plan: { XDa: "kWa", FOa: "pHa" },
    errors: { IC: "NF" },
  },
};

/** Agent settings format of build 20261207.16_p1. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "nb",
  requestClient: "ka",
  exports: {
    projectService: "HL", projectKey: "FL", modelService: "WK", modelKey: "-",
    fetchModels: "-", serviceTier: "kH", locale: "gj", modelOptions: "jP",
    defaultModel: "hP", selectModel: "P5b", aspectLabels: "QF", videoAspects: "L5b",
    imageAspect: "F7b", videoAspect: "G7b", request: "dC", settings: "LB",
    mask: "Is", card: "oN", rpc: "cB", updateMethod: "-", finish: "ec",
    message: "om", maskPaths: "Gs", string: "ot", strings: "Gy", enumValue: "Gw",
    integer: "By", boolean: "Sv", setCards: "Mhc", setMemoryEnabled: "Lhc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Gx",
    updateMethod: {
      values: { mb: "Kcr7Ub", rb: false },
      exports: { tb: "eC", wb: "dC" },
      marker: "XA",
    },
  },
  wire: {
    metadata: "Wp", encode: "Hb",
    methods: {
      NL: "pO", PH: "yO", QH: "zO", rR: "XZ", sR: "YZ", Pg: "Vh", bz: "hE",
      QY: "Z8", ZY: "i9", YN: "gW", cO: "kW", ML: "zT", Ww: "Ou", xl: "Rl",
      Vl: "In", mB: "YG", KH: "rO", MH: "vO",
    },
    groups: "Gf", imageModels: "Js", videoModels: "wn", tierDefaults: "Uw",
    families: "rz", usages: "Zn", modelId: "df", preferredModel: "Doa",
  },
};

/** Agent attachment and upload format of build 20261207.16_p1. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "hb",
  tiles: "ka",
  tileQuery: "Tb",
  dispatcher: "hf",
  injector: "lb",
  consent: "qR",
  exports: {
    reference: "ZP", message: "P$c", text: "lK", id: "LJ", validateFiles: "oR",
    isVideo: "hR", mimeType: "gbc", imageSize: "mR", videoInfo: "mbc", confirmUpload: "rR",
  },
  fields: {
    character: "jc", text: "Lc", references: "qc", accepted: "HF", errors: "It",
    duration: "Ax", workflow: "Zf", media: "Pi", file: "Ep", date: "Yb",
    dimensions: "Kc", completion: "Vo", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261207.16_p1. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "tx",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};

/** Verified formats of build 20261207.16_p1. */
export const DECEMBER_07B_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261207.16_p1", {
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
