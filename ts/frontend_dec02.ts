// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261202.00_p0.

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

/** Project store format of build 20261202.00. */
const STORE: ProjectStoreFormat = {
  storeClass: "$P",
  lifecycle: "ya",
  destroyed: "Pa",
  projectId: "oa",
  tilesService: "la",
  queryClient: "tb",
  dispatcher: "SI",
  rows: "yb",
  tileQuery: "rc",
  mutator: "xd",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Ug", "xT"],
  lContextView: "Rq",
  scene: { clips: "Qc", history: "rh" },
  mutations: {
    tileId: "wd", tileChange: "vg", sceneWorkflows: "Sg", sceneCollection: "Ec",
    sceneCreated: "wgb", sceneId: "vc", trimStart: "Jg", trimEnd: "Hg",
  },
};

/** Snapshot format of build 20261202.00. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "wb", parentCollection: "Ec" },
  trim: { mediaStart: "Lc", mediaEnd: "Pc", clipStart: "nj", clipEnd: "fj", clipDuration: "Bc" },
  media: {
    container: "Ob",
    url: "nc",
    status: "ld",
    error: "kg",
    dimensions: "Jc",
    duration: "mg",
    date: "Vb",
    uploaded: "xo",
    uploadSource: "QH",
  },
  character: {
    entity: "Sc",
    looks: "oh",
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
  credits: { service: "AJ", total: "xu", query: "query", balanceMethod: "eW" },
};

/** Collection write fields of build 20261202.00. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "wd", tileChange: "vg", moveTarget: "jl", moveTiles: "yb", deleteCollections: "Gv",
};

/** Asset trash fields of build 20261202.00. */
const TRASH: AssetTrashFormat = {
  entries: "pv", tile: "Ha", trashed: "wb", date: "Yb", destination: "bn", sceneWorkflows: "Sg",
};

/** Character personality fields of build 20261202.00. */
const BIO: CharacterBioFormat = { tileId: "wd", tileChange: "vg", notes: "vA" };

/** Character creation fields of build 20261202.00. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "ya", destroyed: "Pa", entityKinds: ["OP"],
  collections: ["nb"], completions: ["Le"], created: ["eV"],
};

/** Character preview panel fields of build 20261202.00. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "ya", destroyed: "Pa", upload: "m_", marker: "Bia", portrait: "ka", body: "ma",
  source: "yHa", busy: "fE", footerBusy: "Oh", pickerAssets: "ka", pickerSelect: "Mja",
};

/** Character voice form fields of build 20261202.00. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "ya", destroyed: "Pa", voiceMap: "C4", selectedVoice: "Z8",
  selectedRecord: "xCa", changeEmitter: "Yka", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261202.00. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "pw", entityQuery: "ma", savedVoice: "Swb", selectedVoice: "Z8",
  previewSaved: "iO", pickerSelection: "fp",
};

/** Agent chat format of build 20261202.00_p0. */
const AGENT: AgentChatFormat = {
  page: "tw",
  transport: "na",
  injector: "rb",
  composer: "V2",
  canSend: "Ab",
  permissions: "u1",
  questions: "w1",
  project: "oa",
  lifecycle: "ya",
  destroyed: "Pa",
  exports: {
    allocate: "VO",
    init: "z_b",
    sessionList: "x_b",
    readSession: "y_b",
    resume: "O_b",
    rows: "aR",
    metadata: "cR",
    string: "p",
    turnType: "mR",
    turns: "px",
    decode: "ZXb",
    hydrate: "RYb",
    reply: "dWc",
    permission: "ZZc",
    plan: "MYc",
    newEnvelope: "h1",
    setContent: "iR",
    mutable: "Y",
    finish: "Wr",
    newContent: "Ps",
    setParts: "Os",
    newPart: "Is",
    setText: "Hs",
    errors: "uH",
    legacyDecision: "YZc",
    clearLegacyRequest: "CVb",
    oneOf: "ws",
    toolEventType: "fR",
    toolEventGroup: "VQ",
    toolResultType: "WQ",
    resultItems: "UQ",
    structFields: "Qz",
    valueString: "TQ",
  },
  wire: {
    methods: {
      stop: "jx",
      deleteSession: "AP",
      renameSession: "y8",
      clearSession: "AP",
      permissions: "Na",
      answer: "hE",
    },
    send: { Fb: "Eb", ua: "oa", Oe: "kf", Gn: "lp", hi: "Kg", Aq: "Xq" },
    hydrate: { BF: "UI", hka: "usa", xe: "Ke" },
    resume: { Fb: "Eb", ua: "oa", BF: "UI", TM: "fw" },
    formatTurn: { XJ: "YN", yc: "Cc" },
    permissionRequest: { Ig: "Lf" },
    planRequest: { Fb: "Eb", ua: "oa", VE: "pA", hi: "Kg" },
    planChoice: { aja: "pda" },
    questionRequest: { Ig: "Lf", Qj: "Gk", hi: "Kg" },
    answer: { fk: "dm", VN: "tS", HY: "K3" },
    session: { Vh: "Si", xe: "Ke" },
    turn: { Yu: "zv", Tf: "uf" },
    stream: { Oh: "qg", Bx: "fk" },
    user: { Gh: "Ii", Uy: "MB" },
    character: { Nc: "tc" },
    reply: { Oh: "qg", ci: "Yi", jna: "Iva" },
    permissionCard: { Vz: "cD", Ls: "Ar" },
    permissionSummary: { qsa: "MBa", joa: "Rwa", loa: "Twa" },
    questionCard: { Qm: "Go", Qj: "Gk", Ls: "Ar" },
    question: { fk: "dm", dt: "Dm", cj: "Lj" },
    option: { zq: "Jr", recommended: "Yfa" },
    planBlock: "jy",
    plan: { XDa: "EOa", FOa: "yAa" },
    errors: { IC: "FD" },
  },
};

/** Agent settings format of build 20261202.00. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "tb",
  requestClient: "ha",
  exports: {
    projectService: "EL", projectKey: "tL", modelService: "RM", modelKey: "-",
    fetchModels: "-", serviceTier: "uJ", locale: "Mi", modelOptions: "VR",
    defaultModel: "RR", selectModel: "Mdc", aspectLabels: "zH", videoAspects: "P3b",
    imageAspect: "Kdc", videoAspect: "Ldc", request: "uC", settings: "lL",
    mask: "Zr", card: "FO", rpc: "LA", updateMethod: "-", finish: "cc",
    message: "Ol", maskPaths: "Xr", string: "Ks", strings: "Dx", enumValue: "Jv",
    integer: "yx", boolean: "av", setCards: "ifc", setMemoryEnabled: "hfc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Qv",
    updateMethod: {
      values: { Xa: "Kcr7Ub", hb: false },
      exports: { kb: "vC", mb: "uC" },
      marker: "DA",
    },
  },
  wire: {
    metadata: "To", encode: "Fb",
    methods: {
      NL: "XP", PH: "rL", QH: "sL", rR: "jW", sR: "kW", Pg: "Fh", bz: "UB",
      QY: "W3", ZY: "f4", YN: "xS", cO: "AS", ML: "VP", Ww: "Cz", xl: "Ol",
      Vl: "Dn", mB: "JE", KH: "jL", MH: "oL",
    },
    groups: "Wf", imageModels: "Jz", videoModels: "Km", tierDefaults: "PA",
    families: "wx", usages: "pn", modelId: "Ye", preferredModel: "Zia",
  },
};

/** Agent attachment and upload format of build 20261202.00. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Ug",
  tiles: "ka",
  tileQuery: "rc",
  dispatcher: "Ve",
  injector: "rb",
  consent: "nT",
  exports: {
    reference: "TR", message: "aUc", text: "eM", id: "VO", validateFiles: "eT",
    isVideo: "bT", mimeType: "q6b", imageSize: "aT", videoInfo: "y6b", confirmUpload: "mT",
  },
  fields: {
    character: "tc", text: "Mc", references: "oc", accepted: "AD", errors: "ws",
    duration: "Jv", workflow: "Gf", media: "ni", file: "Yo", date: "Vb",
    dimensions: "Jc", completion: "Wn", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261202.00. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "tw",
  lifecycle: "ya",
  destroyed: "Pa",
  project: "oa",
};

/** Verified formats of build 20261202.00_p0. */
export const DECEMBER_02_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261202.00_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  projectTitle: { saveEmitter: "k1a", stateSignal: "state" },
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
