// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261210.17_p3.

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

/** Project store format of build 20261210.17_p3. */
const STORE: ProjectStoreFormat = {
  storeClass: "WN",
  lifecycle: "wa",
  destroyed: "Pa",
  projectId: "projectId",
  tilesService: "la",
  queryClient: "lb",
  dispatcher: "xN",
  rows: "nb",
  tileQuery: "Gb",
  mutator: "nh",
  errorStream: "na",
  componentSlots: ["ha", "la", "ka", "na", "Ya", "RT"],
  lContextView: "Ns",
  scene: { clips: "Uc", history: "qh" },
  sceneBuilder: {
    controller: "cw", timeline: "N5", player: "Pc", playerReady: "Mx",
    selectedClip: "la", clips: "Uc", extendDisabledReason: "ns",
    activeExtendClip: "XU", exitExtend: "JL", modelsQuery: "Ba",
  },
  mutations: {
    tileId: "Hc", tileChange: "Wg", sceneWorkflows: "Ef", sceneCollection: "Ac",
    sceneCreated: "txb", sceneId: "xc", trimStart: "zh", trimEnd: "uh",
    clipTrimStart: "kk", clipTrimEnd: "Yj", clipIndex: "Hk",
    scenePending: "HY", sceneDate: "nc", sceneCompletion: "Ze",
  },
};

/** Snapshot format of build 20261210.17_p3. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Bb", parentCollection: "Ac" },
  trim: { mediaStart: "Vc", mediaEnd: "Xc", clipStart: "kk", clipEnd: "Yj", clipDuration: "Dc" },
  media: {
    container: "kc",
    url: "yc",
    status: "od",
    error: "kg",
    dimensions: "Jc",
    duration: "xh",
    date: "nc",
    uploaded: "Gs",
    uploadSource: "SJ",
  },
  character: {
    entity: "Nc",
    looks: "Qg",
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
  credits: { service: "Hv", total: "jx", query: "query", balanceMethod: "M1" },
};

/** Collection write fields of build 20261210.17_p3. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "Hc", tileChange: "Wg", moveTarget: "Xj", moveTiles: "nb", deleteCollections: "mu",
};

/** Asset trash fields of build 20261210.17_p3. */
const TRASH: AssetTrashFormat = {
  entries: "py", tile: "Ea", trashed: "Bb", date: "hc", destination: "Go", sceneWorkflows: "Ef",
};

/** Character personality fields of build 20261210.17_p3. */
const BIO: CharacterBioFormat = { tileId: "Hc", tileChange: "Wg", notes: "PD" };

/** Character creation fields of build 20261210.17_p3. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Pa", entityKinds: ["PC"],
  collections: ["Xa"], completions: ["Ze"], created: ["gU"],
};

/** Character preview panel fields of build 20261210.17_p3. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Pa", upload: "p7", marker: "Ura", portrait: "la", body: "ma",
  source: "sTa", busy: "SH", footerBusy: "Mi", pickerAssets: "ka", pickerSelect: "rra",
};

/** Character voice form fields of build 20261210.17_p3. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Pa", voiceMap: "Hba", selectedVoice: "uga",
  selectedRecord: "kOa", changeEmitter: "qia", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261210.17_p3. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "vv", entityQuery: "ma", savedVoice: "cQb", selectedVoice: "uga",
  previewSaved: "FW", pickerSelection: "Xq",
};

/** Agent chat format of build 20261210.17_p3. */
const AGENT: AgentChatFormat = {
  page: "ew",
  transport: "ya",
  injector: "hb",
  composer: "X0",
  canSend: "Eb",
  permissions: "V0",
  questions: "Y0",
  project: "projectId",
  lifecycle: "wa",
  destroyed: "Pa",
  exports: {
    allocate: "sI",
    init: "Ttc",
    sessionList: "Stc",
    // Build 20261210.17_p3 reads a session with the transport method in `wire.sessionMethod`.
    readSession: "GI",
    resume: "juc",
    rows: "tS",
    metadata: "vS",
    string: "n",
    turnType: "IS",
    turns: "Mr",
    decode: "AS",
    hydrate: "Prc",
    reply: "ppd",
    permission: "Mtd",
    plan: "Ktd",
    newEnvelope: "J0",
    setContent: "I0",
    mutable: "xs",
    finish: "zs",
    newContent: "kI",
    setParts: "jI",
    newPart: "hI",
    setText: "gI",
    errors: "fE",
    legacyDecision: "Ltd",
    clearLegacyRequest: "nrc",
    oneOf: "Ls",
    toolEventType: "yS",
    toolEventGroup: "kS",
    toolResultType: "lS",
    resultItems: "jS",
    structFields: "rM",
    valueString: "iS",
  },
  wire: {
    methods: {
      stop: "kA",
      busy: "na",
      deleteSession: "DP",
      renameSession: "Ofa",
      clearSession: "DP",
      permissions: "Ga",
      answer: "UH",
    },
    send: { Fb: "Cb", ua: "projectId", Oe: "eg", Gn: "Mp", hi: "Cf", Aq: "Qq" },
    hydrate: { BF: "zN", hka: "nDa", xe: "re" },
    resume: { Fb: "Cb", ua: "projectId", BF: "zN", TM: "ew" },
    formatTurn: { XJ: "Qr", yc: "vc" },
    permissionRequest: { Ig: "jg" },
    planRequest: { Fb: "Cb", ua: "projectId", VE: "nD", hi: "Cf" },
    planChoice: { aja: "w1" },
    questionRequest: { Ig: "jg", Qj: "yl", hi: "Cf" },
    answer: { fk: "qn", VN: "KY", HY: "Paa" },
    session: { Vh: "Qf", xe: "re" },
    turn: { Yu: "yy", Tf: "Ve" },
    stream: { Oh: "Eg", Bx: "oi" },
    user: { Gh: "vj", Uy: "My" },
    character: { Nc: "lc" },
    reply: { Oh: "Eg", ci: "Rj", jna: "XGa" },
    permissionCard: { Vz: "cE", Ls: "Fs" },
    permissionSummary: { qsa: "sNa", joa: "jIa", loa: "lIa" },
    questionCard: { Qm: "Ep", Qj: "yl", Ls: "Fs" },
    question: { fk: "qn", dt: "Ko", cj: "Ok" },
    option: { zq: "Km", recommended: "Yoa" },
    planBlock: "qz",
    plan: { XDa: "jYa", FOa: "ULa" },
    errors: { IC: "BE" },
    sessionMethod: "GI",
    decodeTurnObject: true,
  },
};

/** Agent settings format of build 20261210.17_p3. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "lb",
  requestClient: "ka",
  exports: {
    projectService: "oK", projectKey: "mK", modelService: "CJ", modelKey: "-",
    fetchModels: "-", serviceTier: "Hv", locale: "ij", modelOptions: "xO",
    defaultModel: "wO", selectModel: "q$b", aspectLabels: "mE", videoAspects: "m$b",
    imageAspect: "Pac", videoAspect: "Qac", request: "wA", settings: "eA",
    mask: "Cs", card: "oM", rpc: "wz", updateMethod: "-", finish: "cc",
    message: "xm", maskPaths: "As", string: "mx", strings: "ox", enumValue: "rv",
    integer: "jx", boolean: "Lu", setCards: "zlc", setMemoryEnabled: "ylc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Nv",
    updateMethod: {
      values: { ob: "Kcr7Ub", tb: false },
      exports: { ub: "xA", yb: "wA" },
      marker: "qz",
    },
  },
  wire: {
    metadata: "Fq", encode: "Hb",
    methods: {
      NL: "dQ", PH: "mQ", QH: "nQ", rR: "R1", sR: "S1", Pg: "Zh", bz: "DF",
      QY: "bba", ZY: "iba", YN: "OY", cO: "SY", ML: "HV", Ww: "Ov", xl: "Bm",
      Vl: "vo", mB: "EI", KH: "eQ", MH: "iQ",
    },
    groups: "Zf", imageModels: "Ct", videoModels: "Vn", tierDefaults: "Wt",
    families: "wA", usages: "No", modelId: "Af", preferredModel: "ysa",
  },
};

/** Agent attachment and upload format of build 20261210.17_p3. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Ya",
  tiles: "ka",
  tileQuery: "Gb",
  dispatcher: "Df",
  injector: "hb",
  consent: "vQ",
  exports: {
    reference: "eP", message: "Smd", text: "WI", id: "sI", validateFiles: "tQ",
    isVideo: "mQ", mimeType: "Qec", imageSize: "rQ", videoInfo: "Xec", confirmUpload: "wQ",
  },
  fields: {
    character: "lc", text: "Oc", references: "jc", accepted: "oH", errors: "Au",
    duration: "qx", workflow: "Bg", media: "lj", file: "lq", date: "nc",
    dimensions: "Jc", completion: "Np", project: "projectId",
  },
};

/** Project page class and lifecycle names of build 20261210.17_p3. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "ew",
  lifecycle: "wa",
  destroyed: "Pa",
  project: "projectId",
};

/** Verified formats of build 20261210.17_p3. */
export const DECEMBER_10_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261210.17_p3", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  projectTitle: { saveEmitter: "Lbb", stateSignal: "state" },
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
