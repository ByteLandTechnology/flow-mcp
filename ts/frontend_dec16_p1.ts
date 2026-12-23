// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261216.12_p1.

import type {
  AgentAttachmentFormat,
  AgentChatFormat,
  AgentModeFormat,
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

/** Project store format of build 20261216.12_p1. */
const STORE: ProjectStoreFormat = {
  storeClass: "TM",
  lifecycle: "wa",
  destroyed: "Oa",
  projectId: "projectId",
  tilesService: "la",
  queryClient: "lb",
  dispatcher: "vO",
  rows: "nb",
  tileQuery: "Wa",
  mutator: "Fh",
  componentSlots: ["ha", "la", "ka", "na", "Xa"],
  lContextView: "Xs",
  scene: { clips: "Tc", history: "Tg" },
  mutations: {
    tileId: "tc", tileChange: "Zg", sceneWorkflows: "lf", sceneCollection: "Dc",
    sceneCreated: "ABb", sceneId: "Ac", trimStart: "zh", trimEnd: "wh",
  },
};

/** Snapshot format of build 20261216.12_p1. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Cb", parentCollection: "Dc" },
  trim: { mediaStart: "Wc", mediaEnd: "Xc", clipStart: "tk", clipEnd: "fk", clipDuration: "Fc" },
  media: {
    container: "xc",
    url: "Ec",
    status: "od",
    error: "Wf",
    dimensions: "Jc",
    duration: "yh",
    date: "Yb",
    uploaded: "Rs",
    uploadSource: "Cs",
  },
  character: {
    entity: "Qc",
    looks: "Sg",
    previewMediaId: "Ud",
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
  credits: { service: "Cu", total: "Ax", query: "query", balanceMethod: "r3" },
};

/** Collection write fields of build 20261216.12_p1. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "tc", tileChange: "Zg", moveTarget: "ek", moveTiles: "nb", deleteCollections: "Fu",
};

/** Asset trash fields of build 20261216.12_p1. */
const TRASH: AssetTrashFormat = {
  entries: "Jy", tile: "Ea", trashed: "Cb", date: "lc", destination: "Xo", sceneWorkflows: "lf",
};

/** Character personality fields of build 20261216.12_p1. */
const BIO: CharacterBioFormat = { tileId: "tc", tileChange: "Zg", notes: "nE" };

/** Character creation fields of build 20261216.12_p1. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Oa", entityKinds: ["qD"],
  collections: ["kb"], completions: ["hf"], created: ["WU"],
};

/** Character preview panel fields of build 20261216.12_p1. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Oa", upload: "O8", marker: "iua", portrait: "la", body: "ma",
  source: "JWa", busy: "rI", footerBusy: "Qi", pickerAssets: "ka", pickerSelect: "Cta",
};

/** Character voice form fields of build 20261216.12_p1. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Oa", voiceMap: "oda", selectedVoice: "mia",
  selectedRecord: "sRa", changeEmitter: "mka", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261216.12_p1. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Vu", entityQuery: "ma", savedVoice: "cVb", selectedVoice: "mia",
  previewSaved: "AX", pickerSelection: "Fq",
};

/** Agent chat format of build 20261216.12_p1. */
const AGENT: AgentChatFormat = {
  page: "Zu",
  transport: "ua",
  injector: "Za",
  composer: "U0",
  canSend: "Eb",
  permissions: "R0",
  questions: "V0",
  project: "projectId",
  lifecycle: "wa",
  destroyed: "Oa",
  exports: {
    allocate: "qH",
    init: "uxc",
    sessionList: "sxc",
    // Build 20261216.12_p1 reads a session with the transport method in `wire.sessionMethod`.
    readSession: "EH",
    resume: "Lxc",
    rows: "uR",
    metadata: "wR",
    string: "n",
    turnType: "JR",
    turns: "wq",
    decode: "BR",
    hydrate: "lvc",
    reply: "Xud",
    permission: "Kzd",
    plan: "Izd",
    newEnvelope: "F0",
    setContent: "E0",
    mutable: "hr",
    finish: "jr",
    newContent: "jH",
    setParts: "iH",
    newPart: "gH",
    setText: "fH",
    errors: "cD",
    legacyDecision: "Jzd",
    clearLegacyRequest: "Kuc",
    oneOf: "vr",
    toolEventType: "zR",
    toolEventGroup: "iR",
    toolResultType: "jR",
    resultItems: "hR",
    structFields: "nL",
    valueString: "gR",
  },
  wire: {
    methods: {
      stop: "EA",
      busy: "na",
      deleteSession: "yQ",
      renameSession: "Eha",
      clearSession: "yQ",
      permissions: "Ga",
      answer: "xI",
    },
    send: { Fb: "Bb", ua: "projectId", Oe: "userMessage", Gn: "cq", hi: "Qe", Aq: "Tp" },
    hydrate: { BF: "wO", hka: "RFa", xe: "oe" },
    resume: { Fb: "Bb", ua: "projectId", BF: "wO", TM: "sw" },
    formatTurn: { XJ: "vr", yc: "wc" },
    permissionRequest: { Ig: "Gf" },
    planRequest: { Fb: "Bb", ua: "projectId", VE: "LD", hi: "Qe" },
    planChoice: { aja: "X2" },
    questionRequest: { Ig: "Gf", Qj: "Kl", hi: "Qe" },
    answer: { fk: "Hk", VN: "OZ", HY: "qca" },
    session: { Vh: "Nf", xe: "oe" },
    turn: { Yu: "Qy", Tf: "Re" },
    stream: { Oh: "hg", Bx: "yi" },
    // The chat view model of this build keeps character (entity) references in `hz`.
    // Style pack references are in `NE`. Each reference keeps the style pack ID in `Bm`.
    user: { Gh: "Bj", Uy: "hz", stylePacks: "NE" },
    character: { Nc: "oc" },
    stylePack: { id: "Bm" },
    reply: { Oh: "hg", ci: "Pj", jna: "pJa" },
    permissionCard: { Vz: "CE", Ls: "Qs" },
    permissionSummary: { qsa: "BQa", joa: "UKa", loa: "WKa" },
    questionCard: { Qm: "bp", Qj: "Kl", Ls: "Qs" },
    question: { fk: "Hk", dt: "Zm", cj: "Yk" },
    option: { zq: "Ek", recommended: "ira" },
    planBlock: "Nz",
    // The plan card of this build has no ID field, so the tool uses the action ID `plan`.
    plan: { FOa: "YOa" },
    errors: { IC: "ZE" },
    sessionMethod: "iJ",
    decodeTurnObject: true,
  },
};

/** Agent settings format of build 20261216.12_p1. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "lb",
  requestClient: "ka",
  exports: {
    projectService: "iJ", projectKey: "gJ", modelService: "zI", modelKey: "-",
    fetchModels: "-", serviceTier: "Cu", locale: "uj", modelOptions: "xN",
    defaultModel: "wN", selectModel: "Gcc", aspectLabels: "kD", videoAspects: "Ccc",
    imageAspect: "fec", videoAspect: "gec", request: "sz", settings: "az",
    mask: "mr", card: "kL", rpc: "ry", updateMethod: "-", finish: "hc",
    message: "jm", maskPaths: "kr", string: "hw", strings: "jw", enumValue: "lu",
    integer: "ew", boolean: "Ct", setCards: "Soc", setMemoryEnabled: "Roc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Yv",
    updateMethod: {
      values: { rb: "Kcr7Ub", ub: false },
      exports: { wb: "tz", Ab: "sz" },
      marker: "my",
    },
  },
  wire: {
    metadata: "qq", encode: "Hb",
    methods: {
      NL: "VQ", PH: "EM", QH: "eR", rR: "w3", sR: "JW", Pg: "hi", bz: "bG",
      QY: "Dca", ZY: "C3", YN: "SZ", cO: "XZ", ML: "DW", Ww: "Zv", xl: "Qm",
      Vl: "Mo", mB: "gJ", KH: "WQ", MH: "ZQ",
    },
    groups: "lg", imageModels: "Qt", videoModels: "oo", tierDefaults: "ou",
    families: "PA", usages: "gp", modelId: "Cf", preferredModel: "Nua",
  },
};

/** Agent attachment and upload format of build 20261216.12_p1. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Wa",
  dispatcher: "Mf",
  injector: "Za",
  consent: "uP",
  exports: {
    reference: "eO", message: "Bsd", text: "UH", id: "qH", validateFiles: "sP",
    isVideo: "jP", mimeType: "gic", imageSize: "qP", videoInfo: "lic", confirmUpload: "vP",
  },
  fields: {
    character: "oc", text: "Pc", references: "jc", accepted: "IH", errors: "Ru",
    duration: "Fx", workflow: "Fg", media: "vj", file: "yq", date: "Yb",
    dimensions: "Jc", completion: "eq", project: "projectId",
  },
};

/** Project page class and lifecycle names of build 20261216.12_p1. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "Zu",
  lifecycle: "wa",
  destroyed: "Oa",
  project: "projectId",
};

/** Prompt ingredient names of build 20261216.12_p1. */
const PROMPT_ITEMS: PromptItemsFormat = {
  store: "Ha", group: "jc", slot: "te", state: "Rq", pool: "ka", pick: "Tva", viewDispatch: "ee",
};

/** Agent mode store and Deep thinking quota names of build 20261216.12_p1. */
const AGENT_MODE: AgentModeFormat = {
  store: "nN", setSession: "Mbc", setDefault: "mN", effective: "Lbc",
  quota: "lN", quotaView: "ha", exhausted: "lN", percent: "bXb", resetsAt: "Wfb",
};

/** Verified formats of build 20261216.12_p1. */
export const DECEMBER_16_P1_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261216.12_p1", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  promptItems: PROMPT_ITEMS,
  agentMode: AGENT_MODE,
  stylePacks: { reference: "tic", id: "Bm", add: "Ch", remove: "Ew", item: "Ic" },
  projectTitle: { saveEmitter: "Vjb", stateSignal: "state" },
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
