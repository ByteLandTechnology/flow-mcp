// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261204.02_p0.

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

/** Project store format of build 20261204.02. */
const STORE: ProjectStoreFormat = {
  storeClass: "dP",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "ub",
  dispatcher: "vK",
  rows: "wb",
  tileQuery: "Nb",
  mutator: "rh",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Ya", "nV"],
  lContextView: "jr",
  scene: { clips: "Sc", history: "Vg" },
  mutations: {
    tileId: "Hc", tileChange: "Dg", sceneWorkflows: "qh", sceneCollection: "Fc",
    sceneCreated: "slb", sceneId: "vc", trimStart: "Zg", trimEnd: "Xg",
  },
};

/** Snapshot format of build 20261204.02. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Ab", parentCollection: "Fc" },
  trim: { mediaStart: "Nc", mediaEnd: "Qc", clipStart: "Cj", clipEnd: "tj", clipDuration: "Cc" },
  media: {
    container: "Ub",
    url: "tc",
    status: "od",
    error: "wg",
    dimensions: "Lc",
    duration: "zg",
    date: "Wb",
    uploaded: "Vr",
    uploadSource: "pJ",
  },
  character: {
    entity: "Rc",
    looks: "Tg",
    previewMediaId: "Jd",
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
  credits: { service: "eL", total: "gv", query: "query", balanceMethod: "ZX" },
};

/** Collection write fields of build 20261204.02. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "Hc", tileChange: "Dg", moveTarget: "Xk", moveTiles: "wb", deleteCollections: "ww",
};

/** Asset trash fields of build 20261204.02. */
const TRASH: AssetTrashFormat = {
  entries: "Yv", tile: "Ga", trashed: "Ab", date: "Xb", destination: "Fn", sceneWorkflows: "qh",
};

/** Character personality fields of build 20261204.02. */
const BIO: CharacterBioFormat = { tileId: "Hc", tileChange: "Dg", notes: "zB" };

/** Character creation fields of build 20261204.02. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["zA"],
  collections: ["mb"], completions: ["Re"], created: ["gR"],
};

/** Character preview panel fields of build 20261204.02. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "H1", marker: "wla", portrait: "ka", body: "ma",
  source: "mLa", busy: "jF", footerBusy: "Wh", pickerAssets: "ka", pickerSelect: "Lma",
};

/** Character voice form fields of build 20261204.02. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "f7", selectedVoice: "Maa",
  selectedRecord: "eGa", changeEmitter: "Bca", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261204.02. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Gw", entityQuery: "ma", savedVoice: "nCb", selectedVoice: "Maa",
  previewSaved: "SP", pickerSelection: "Ip",
};

/** Agent chat format of build 20261204.02_p0. */
const AGENT: AgentChatFormat = {
  page: "Kw",
  transport: "na",
  injector: "lb",
  composer: "K2",
  canSend: "Db",
  permissions: "k1",
  questions: "m1",
  project: "oa",
  lifecycle: "wa",
  destroyed: "Qa",
  exports: {
    allocate: "gK",
    init: "C3b",
    sessionList: "A3b",
    readSession: "B3b",
    resume: "S3b",
    rows: "kQ",
    metadata: "mQ",
    string: "p",
    turnType: "xQ",
    turns: "Hx",
    decode: "W0b",
    hydrate: "P1b",
    reply: "t2c",
    permission: "r6c",
    plan: "n6c",
    newEnvelope: "X0",
    setContent: "sQ",
    mutable: "Y",
    finish: "gs",
    newContent: "Ys",
    setParts: "Xs",
    newPart: "Rs",
    setText: "Qs",
    errors: "UG",
    legacyDecision: "q6c",
    clearLegacyRequest: "oZb",
    oneOf: "Fs",
    toolEventType: "pQ",
    toolEventGroup: "eQ",
    toolResultType: "fQ",
    resultItems: "dQ",
    structFields: "mA",
    valueString: "cQ",
  },
  wire: {
    methods: {
      stop: "hy",
      deleteSession: "qR",
      renameSession: "jaa",
      clearSession: "qR",
      permissions: "Na",
      answer: "lF",
    },
    send: { Fb: "Bb", ua: "oa", Oe: "vf", Gn: "Np", hi: "Vf", Aq: "rr" },
    hydrate: { BF: "xK", hka: "Jva", xe: "Ae" },
    resume: { Fb: "Bb", ua: "oa", BF: "xK", TM: "Xw" },
    formatTurn: { XJ: "zs", yc: "Ac" },
    permissionRequest: { Ig: "If" },
    planRequest: { Fb: "Bb", ua: "oa", VE: "uB", hi: "Vf" },
    planChoice: { aja: "KX" },
    questionRequest: { Ig: "If", Qj: "Uk", hi: "Vf" },
    answer: { fk: "vm", VN: "lU", HY: "q6" },
    session: { Vh: "Ph", xe: "Ae" },
    turn: { Yu: "lw", Tf: "Qe" },
    stream: { Oh: "kg", Bx: "Gi" },
    user: { Gh: "Ti", Uy: "VC" },
    character: { Nc: "Zb" },
    reply: { Oh: "kg", ci: "lj", jna: "cza" },
    permissionCard: { Vz: "fE", Ls: "Ur" },
    permissionSummary: { qsa: "rFa", joa: "mAa", loa: "oAa" },
    questionCard: { Qm: "Wo", Qj: "Uk", Ls: "Ur" },
    question: { fk: "vm", dt: "Vm", cj: "dk" },
    option: { zq: "Ml", recommended: "Sia" },
    planBlock: "qx",
    plan: { XDa: "DSa", FOa: "YDa" },
    errors: { IC: "FE" },
  },
};

/** Agent settings format of build 20261204.02. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "ub",
  requestClient: "ka",
  exports: {
    projectService: "jK", projectKey: "bK", modelService: "yL", modelKey: "-",
    fetchModels: "-", serviceTier: "rI", locale: "Ui", modelOptions: "jR",
    defaultModel: "fR", selectModel: "Mhc", aspectLabels: "YG", videoAspects: "V7b",
    imageAspect: "Ihc", videoAspect: "Jhc", request: "UC", settings: "YJ",
    mask: "js", card: "BN", rpc: "hB", updateMethod: "-", finish: "ac",
    message: "Zl", maskPaths: "hs", string: "Ts", strings: "Wx", enumValue: "Zv",
    integer: "Rx", boolean: "ov", setCards: "rjc", setMemoryEnabled: "qjc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Fw",
    updateMethod: {
      values: { Za: "Kcr7Ub", nb: false },
      exports: { ob: "VC", tb: "UC" },
      marker: "$A",
    },
  },
  wire: {
    metadata: "yp", encode: "Gb",
    methods: {
      NL: "LR", PH: "UM", QH: "VM", rR: "fY", sR: "gY", Pg: "Uh", bz: "cD",
      QY: "C6", ZY: "J6", YN: "oU", cO: "rU", ML: "JR", Ww: "IA", xl: "dm",
      Vl: "Zn", mB: "QF", KH: "NM", MH: "RM",
    },
    groups: "Df", imageModels: "Sr", videoModels: "jn", tierDefaults: "Jx",
    families: "sy", usages: "Ln", modelId: "Te", preferredModel: "Wla",
  },
};

/** Agent attachment and upload format of build 20261204.02. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Ya",
  tiles: "ka",
  tileQuery: "Nb",
  dispatcher: "Ve",
  injector: "lb",
  consent: "BS",
  exports: {
    reference: "hR", message: "f0c", text: "KK", id: "gK", validateFiles: "sS",
    isVideo: "pS", mimeType: "J$b", imageSize: "oS", videoInfo: "Q$b", confirmUpload: "AS",
  },
  fields: {
    character: "Zb", text: "Oc", references: "uc", accepted: "BE", errors: "Xs",
    duration: "zw", workflow: "Qf", media: "Ii", file: "To", date: "Wb",
    dimensions: "Lc", completion: "Ao", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261204.02. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "Kw",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};

/** Verified formats of build 20261204.02_p0. */
export const DECEMBER_04_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261204.02_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  projectTitle: { saveEmitter: "R5a", stateSignal: "state" },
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
