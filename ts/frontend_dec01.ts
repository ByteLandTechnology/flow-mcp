// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261201.00_p0.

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

/** Project store format of build 20261201.00. */
const STORE: ProjectStoreFormat = {
  storeClass: "tQ",
  lifecycle: "wa",
  destroyed: "Qa",
  projectId: "oa",
  tilesService: "ma",
  queryClient: "Wa",
  dispatcher: "nI",
  rows: "yb",
  tileQuery: "vc",
  mutator: "Rd",
  errorStream: "ta",
  componentSlots: ["ha", "la", "ka", "na", "Pg", "HS"],
  lContextView: "Dq",
  scene: { clips: "Qc", history: "kh" },
  mutations: {
    tileId: "vd", tileChange: "xg", sceneWorkflows: "Ng", sceneCollection: "yc",
    sceneCreated: "qeb", sceneId: "zc", trimStart: "Dg", trimEnd: "Bg",
  },
};

/** Snapshot format of build 20261201.00. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "wb", parentCollection: "yc" },
  trim: { mediaStart: "Kc", mediaEnd: "Pc", clipStart: "hj", clipEnd: "Yi", clipDuration: "wc" },
  media: {
    container: "Mb",
    url: "hc",
    status: "jd",
    error: "Yf",
    dimensions: "Jc",
    duration: "eg",
    date: "Xb",
    uploaded: "eo",
    uploadSource: "lH",
  },
  character: {
    entity: "Rc",
    looks: "jh",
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
  credits: { service: "ZI", total: "nu", query: "query", balanceMethod: "hV" },
};

/** Collection write fields of build 20261201.00. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "vd", tileChange: "xg", moveTarget: "Yk", moveTiles: "yb", deleteCollections: "uv",
};

/** Asset trash fields of build 20261201.00. */
const TRASH: AssetTrashFormat = {
  entries: "Yu", tile: "Ha", trashed: "wb", date: "Zb", destination: "Mm", sceneWorkflows: "Ng",
};

/** Character personality fields of build 20261201.00. */
const BIO: CharacterBioFormat = { tileId: "vd", tileChange: "xg", notes: "Rz" };

/** Character creation fields of build 20261201.00. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Qa", entityKinds: ["lP"],
  collections: ["nb"], completions: ["He"], created: ["hK"],
};

/** Character preview panel fields of build 20261201.00. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Qa", upload: "oZ", marker: "hha", portrait: "ka", body: "ma",
  source: "OFa", busy: "pD", footerBusy: "Yh", pickerAssets: "ka", pickerSelect: "uia",
};

/** Character voice form fields of build 20261201.00. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Qa", voiceMap: "u3", selectedVoice: "M7",
  selectedRecord: "LAa", changeEmitter: "Cja", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261201.00. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "Xv", entityQuery: "ma", savedVoice: "wub", selectedVoice: "M7",
  previewSaved: "IN", pickerSelection: "Qo",
};

/** Agent chat format of build 20261201.00_p0. */
const AGENT: AgentChatFormat = {
  page: "aw",
  transport: "na",
  injector: "tb",
  composer: "d3",
  canSend: "Bb",
  permissions: "A1",
  questions: "B1",
  project: "oa",
  lifecycle: "wa",
  destroyed: "Qa",
  exports: {
    allocate: "sP",
    init: "vYb",
    sessionList: "tYb",
    readSession: "uYb",
    resume: "HYb",
    rows: "bR",
    metadata: "dR",
    string: "p",
    turnType: "kR",
    turns: "Yw",
    decode: "LVb",
    hydrate: "JWb",
    reply: "fTc",
    permission: "cXc",
    plan: "OVc",
    newEnvelope: "n1",
    setContent: "iR",
    mutable: "Y",
    finish: "Mr",
    newContent: "Bs",
    setParts: "As",
    newPart: "us",
    setText: "ts",
    errors: "YG",
    legacyDecision: "bXc",
    clearLegacyRequest: "rTb",
    oneOf: "js",
    toolEventType: "gR",
    toolEventGroup: "WQ",
    toolResultType: "XQ",
    resultItems: "VQ",
    structFields: "yz",
    valueString: "UQ",
  },
  wire: {
    methods: {
      stop: "Hw",
      deleteSession: "ZO",
      renameSession: "n7",
      clearSession: "ZO",
      permissions: "Na",
      answer: "qD",
    },
    send: { ua: "oa", Oe: "qf", Gn: "Vo", hi: "Eg", Aq: "Jq" },
    hydrate: { BF: "pI", hka: "Qqa", xe: "Ge" },
    resume: { ua: "oa", BF: "pI", TM: "Dz" },
    formatTurn: { XJ: "yN", yc: "Dc" },
    permissionRequest: { Ig: "Xf" },
    planRequest: { ua: "oa", VE: "Mz", hi: "Eg" },
    planChoice: { aja: "Hpa" },
    questionRequest: { Ig: "Xf", Qj: "Ak", hi: "Eg" },
    answer: { fk: "Ll", VN: "FR", HY: "D2" },
    session: { Vh: "Ii", xe: "Ge" },
    turn: { Yu: "mv", Tf: "lf" },
    stream: { Oh: "kg", Bx: "Sj" },
    user: { Gh: "xi", Uy: "eB" },
    character: { Nc: "tc" },
    reply: { Oh: "kg", ci: "Ti", jna: "dua" },
    permissionCard: { Vz: "qC", Ls: "lr" },
    permissionSummary: { qsa: "aAa", joa: "kva", loa: "mva" },
    questionCard: { Qm: "no", Qj: "Ak", Ls: "lr" },
    question: { fk: "Ll", dt: "Cr", cj: "Dj" },
    option: { zq: "xr", recommended: "Aea" },
    planBlock: "Ix",
    plan: { XDa: "XMa", FOa: "Kya" },
    errors: { IC: "RC" },
  },
};

/** Agent settings format of build 20261201.00. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "Wa",
  requestClient: "ha",
  exports: {
    projectService: "PM", projectKey: "EM", modelService: "SP", modelKey: "-",
    fetchModels: "-", serviceTier: "ZI", locale: "Li", modelOptions: "ZR",
    defaultModel: "UR", selectModel: "ccc", aspectLabels: "cH", videoAspects: "S1b",
    imageAspect: "acc", videoAspect: "bcc", request: "$B", settings: "tM",
    mask: "Pr", card: "$O", rpc: "pA", updateMethod: "-", finish: "bc",
    message: "Kl", maskPaths: "Nr", string: "ws", strings: "lx", enumValue: "sv",
    integer: "gx", boolean: "Ku", setCards: "zdc", setMemoryEnabled: "ydc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Cv",
    updateMethod: {
      values: { Xa: "Kcr7Ub", kb: false },
      exports: { lb: "aC", ob: "$B" },
      marker: "hA",
    },
  },
  wire: {
    metadata: "Eo", encode: "Db",
    methods: {
      NL: "sP", PH: "PK", QH: "QK", rR: "nV", sR: "oV", Pg: "zh", bz: "kB",
      QY: "Q2", ZY: "X2", YN: "IR", cO: "LR", ML: "rP", Ww: "ez", xl: "Gm",
      Vl: "ln", mB: "RD", KH: "IK", MH: "MK",
    },
    groups: "Rf", imageModels: "oB", videoModels: "zm", tierDefaults: "jA",
    families: "Qw", usages: "Rm", modelId: "Ze", preferredModel: "Gha",
  },
};

/** Agent attachment and upload format of build 20261201.00. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Pg",
  tiles: "la",
  tileQuery: "vc",
  dispatcher: "Qe",
  injector: "tb",
  consent: "pT",
  exports: {
    reference: "WR", message: "jRc", text: "sL", id: "sP", validateFiles: "hT",
    isVideo: "eT", mimeType: "v4b", imageSize: "dT", videoInfo: "D4b", confirmUpload: "oT",
  },
  fields: {
    character: "tc", text: "Mc", references: "oc", accepted: "MC", errors: "Zr",
    duration: "wv", workflow: "Cf", media: "bi", file: "Lo", date: "Xb",
    dimensions: "Jc", completion: "Jn", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261201.00. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "aw",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};

/** Verified formats of build 20261201.00_p0. */
export const DECEMBER_01_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261201.00_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  projectTitle: { saveEmitter: "y_a", stateSignal: "state" },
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
