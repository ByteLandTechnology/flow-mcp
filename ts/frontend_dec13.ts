// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261213.08_p0.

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

/** Project store format of build 20261213.08_p0. */
const STORE: ProjectStoreFormat = {
  storeClass: "yN",
  lifecycle: "wa",
  destroyed: "Oa",
  projectId: "projectId",
  tilesService: "la",
  queryClient: "kb",
  dispatcher: "JN",
  rows: "mb",
  tileQuery: "Gb",
  mutator: "kh",
  componentSlots: ["ha", "la", "ka", "na", "Xa"],
  lContextView: "Ks",
  scene: { clips: "Tc", history: "mh" },
  mutations: {
    tileId: "Hc", tileChange: "Ug", sceneWorkflows: "jf", sceneCollection: "Bc",
    sceneCreated: "axb", sceneId: "wc", trimStart: "wh", trimEnd: "oh",
  },
};

/** Snapshot format of build 20261213.08_p0. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Bb", parentCollection: "Bc" },
  trim: { mediaStart: "Wc", mediaEnd: "Xc", clipStart: "hk", clipEnd: "Vj", clipDuration: "Ec" },
  media: {
    container: "yc",
    url: "Cc",
    status: "qd",
    error: "Vf",
    dimensions: "Kc",
    duration: "uh",
    date: "oc",
    uploaded: "Ds",
    uploadSource: "yJ",
  },
  character: {
    entity: "Nc",
    looks: "Og",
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
  credits: { service: "lv", total: "bx", query: "query", balanceMethod: "l2" },
};

/** Collection write fields of build 20261213.08_p0. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "Hc", tileChange: "Ug", moveTarget: "Uj", moveTiles: "mb", deleteCollections: "su",
};

/** Asset trash fields of build 20261213.08_p0. */
const TRASH: AssetTrashFormat = {
  entries: "ny", tile: "Fa", trashed: "Bb", date: "jc", destination: "Lo", sceneWorkflows: "jf",
};

/** Character personality fields of build 20261213.08_p0. */
const BIO: CharacterBioFormat = { tileId: "Hc", tileChange: "Ug", notes: "QD" };

/** Character creation fields of build 20261213.08_p0. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Oa", entityKinds: ["RC"],
  collections: ["Za"], completions: ["Ye"], created: ["jU"],
};

/** Character preview panel fields of build 20261213.08_p0. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Oa", upload: "M7", marker: "Esa", portrait: "la", body: "ma",
  source: "uUa", busy: "XH", footerBusy: "Li", pickerAssets: "ka", pickerSelect: "asa",
};

/** Character voice form fields of build 20261213.08_p0. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Oa", voiceMap: "jca", selectedVoice: "cha",
  selectedRecord: "jPa", changeEmitter: "bja", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261213.08_p0. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "rv", entityQuery: "ma", savedVoice: "NRb", selectedVoice: "cha",
  previewSaved: "IW", pickerSelection: "Yq",
};

/** Agent chat format of build 20261213.08_p0. */
const AGENT: AgentChatFormat = {
  page: "Iv",
  transport: "ua",
  injector: "hb",
  composer: "j1",
  canSend: "Db",
  permissions: "g1",
  questions: "k1",
  project: "projectId",
  lifecycle: "wa",
  destroyed: "Oa",
  exports: {
    allocate: "YH",
    init: "Ruc",
    sessionList: "Quc",
    // Build 20261213.08_p0 reads a session with the transport method in `wire.sessionMethod`.
    readSession: "kI",
    resume: "hvc",
    rows: "aS",
    metadata: "cS",
    string: "n",
    turnType: "oS",
    turns: "pr",
    decode: "hS",
    hydrate: "Nsc",
    reply: "ctd",
    permission: "kzd",
    plan: "azd",
    newEnvelope: "P0",
    setContent: "O0",
    mutable: "$r",
    finish: "bs",
    newContent: "RH",
    setParts: "QH",
    newPart: "OH",
    setText: "NH",
    errors: "MD",
    legacyDecision: "jzd",
    clearLegacyRequest: "lsc",
    oneOf: "ns",
    toolEventType: "fS",
    toolEventGroup: "RR",
    toolResultType: "SR",
    resultItems: "QR",
    structFields: "UL",
    valueString: "PR",
  },
  wire: {
    methods: {
      stop: "mA",
      busy: "na",
      deleteSession: "NP",
      renameSession: "wga",
      clearSession: "NP",
      permissions: "Ga",
      answer: "ZH",
    },
    send: { Fb: "Cb", ua: "projectId", Oe: "userMessage", Gn: "Qp", hi: "yf", Aq: "Tq" },
    hydrate: { BF: "KN", hka: "bEa", xe: "ne" },
    resume: { Fb: "Cb", ua: "projectId", BF: "KN", TM: "cw" },
    formatTurn: { XJ: "Rr", yc: "uc" },
    permissionRequest: { Ig: "lg" },
    planRequest: { Fb: "Cb", ua: "projectId", VE: "pD", hi: "yf" },
    planChoice: { aja: "S1" },
    questionRequest: { Ig: "lg", Qj: "wl", hi: "yf" },
    answer: { fk: "vn", VN: "TY", HY: "pba" },
    session: { Vh: "Rf", xe: "ne" },
    turn: { Yu: "vy", Tf: "Le" },
    stream: { Oh: "Yf", Bx: "mi" },
    user: { Gh: "wj", Uy: "_" },
    character: { Nc: "lc" },
    reply: { Oh: "Yf", ci: "Hj", jna: "yHa" },
    permissionCard: { Vz: "dE", Ls: "Cs" },
    permissionSummary: { qsa: "tOa", joa: "ZIa", loa: "bJa" },
    questionCard: { Qm: "Kp", Qj: "wl", Ls: "Cs" },
    question: { fk: "vn", dt: "Po", cj: "Mk" },
    option: { zq: "Mm", recommended: "Hpa" },
    planBlock: "sz",
    plan: { XDa: "NYa", FOa: "TMa" },
    errors: { IC: "CE" },
    sessionMethod: "KI",
    decodeTurnObject: true,
  },
};

/** Agent settings format of build 20261213.08_p0. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "kb",
  requestClient: "ka",
  exports: {
    projectService: "RJ", projectKey: "PJ", modelService: "hJ", modelKey: "-",
    fetchModels: "-", serviceTier: "lv", locale: "tj", modelOptions: "bO",
    defaultModel: "aO", selectModel: "mac", aspectLabels: "UD", videoAspects: "iac",
    imageAspect: "Lbc", videoAspect: "Mbc", request: "bA", settings: "Kz",
    mask: "es", card: "RL", rpc: "bz", updateMethod: "-", finish: "dc",
    message: "Hm", maskPaths: "cs", string: "Rw", strings: "Tw", enumValue: "Wu",
    integer: "Ow", boolean: "ou", setCards: "vmc", setMemoryEnabled: "umc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Kv",
    updateMethod: {
      values: { ob: "Kcr7Ub", tb: false },
      exports: { ub: "cA", yb: "bA" },
      marker: "Wy",
    },
  },
  wire: {
    metadata: "gq", encode: "Hb",
    methods: {
      NL: "oQ", PH: "bM", QH: "xQ", rR: "s2", sR: "QV", Pg: "Yh", bz: "FF",
      QY: "Bba", ZY: "B2", YN: "XY", cO: "dZ", ML: "KV", Ww: "Lv", xl: "Cm",
      Vl: "zo", mB: "II", KH: "pQ", MH: "tQ",
    },
    groups: "fg", imageModels: "Ct", videoModels: "Zn", tierDefaults: "bu",
    families: "yA", usages: "So", modelId: "Af", preferredModel: "jta",
  },
};

/** Agent attachment and upload format of build 20261213.08_p0. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Gb",
  dispatcher: "Gf",
  injector: "hb",
  consent: "dQ",
  exports: {
    reference: "LO", message: "dpd", text: "wI", id: "YH", validateFiles: "bQ",
    isVideo: "UP", mimeType: "Nfc", imageSize: "$P", videoInfo: "Tfc", confirmUpload: "eQ",
  },
  fields: {
    character: "lc", text: "Oc", references: "hc", accepted: "qH", errors: "Fu",
    duration: "mx", workflow: "Cg", media: "nj", file: "nq", date: "oc",
    dimensions: "Kc", completion: "Rp", project: "projectId",
  },
};

/** Project page class and lifecycle names of build 20261213.08_p0. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "Iv",
  lifecycle: "wa",
  destroyed: "Oa",
  project: "projectId",
};

/** Prompt ingredient names of build 20261213.08_p0. */
const PROMPT_ITEMS: PromptItemsFormat = {
  store: "La", group: "hc", slot: "qe", state: "Gq", pool: "ka", pick: "lua", viewDispatch: "fe",
};

/** Verified formats of build 20261213.08_p0. */
export const DECEMBER_13_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261213.08_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  promptItems: PROMPT_ITEMS,
  projectTitle: { saveEmitter: "Tcb", stateSignal: "state" },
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
