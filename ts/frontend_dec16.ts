// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261216.12_p0.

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

/** Project store format of build 20261216.12_p0. */
const STORE: ProjectStoreFormat = {
  storeClass: "XM",
  lifecycle: "wa",
  destroyed: "Oa",
  projectId: "projectId",
  tilesService: "la",
  queryClient: "lb",
  dispatcher: "uO",
  rows: "nb",
  tileQuery: "Wa",
  mutator: "yh",
  componentSlots: ["ha", "la", "ka", "na", "Xa"],
  lContextView: "Xs",
  scene: { clips: "Tc", history: "Tg" },
  mutations: {
    tileId: "tc", tileChange: "Yg", sceneWorkflows: "nf", sceneCollection: "Dc",
    sceneCreated: "qBb", sceneId: "Ac", trimStart: "Ah", trimEnd: "uh",
  },
};

/** Snapshot format of build 20261216.12_p0. */
const SNAPSHOT: SnapshotFormat = {
  tile: { trashed: "Cb", parentCollection: "Dc" },
  trim: { mediaStart: "Wc", mediaEnd: "Xc", clipStart: "qk", clipEnd: "ek", clipDuration: "Fc" },
  media: {
    container: "xc",
    url: "Ec",
    status: "od",
    error: "Wf",
    dimensions: "Jc",
    duration: "zh",
    date: "Yb",
    uploaded: "Rs",
    uploadSource: "Is",
  },
  character: {
    entity: "Qc",
    looks: "Rg",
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
  credits: { service: "Iu", total: "Ax", query: "query", balanceMethod: "o3" },
};

/** Collection write fields of build 20261216.12_p0. */
const COLLECTION: CollectionWriteFormat = {
  tileId: "tc", tileChange: "Yg", moveTarget: "dk", moveTiles: "nb", deleteCollections: "Fu",
};

/** Asset trash fields of build 20261216.12_p0. */
const TRASH: AssetTrashFormat = {
  entries: "Jy", tile: "Ea", trashed: "Cb", date: "lc", destination: "Wo", sceneWorkflows: "nf",
};

/** Character personality fields of build 20261216.12_p0. */
const BIO: CharacterBioFormat = { tileId: "tc", tileChange: "Yg", notes: "oE" };

/** Character creation fields of build 20261216.12_p0. */
const CREATE: CharacterCreateFormat = {
  lifecycle: "wa", destroyed: "Oa", entityKinds: ["rD"],
  collections: ["kb"], completions: ["hf"], created: ["VU"],
};

/** Character preview panel fields of build 20261216.12_p0. */
const PREVIEW: CharacterPreviewFormat = {
  lifecycle: "wa", destroyed: "Oa", upload: "L8", marker: "eua", portrait: "la", body: "ma",
  source: "zWa", busy: "rI", footerBusy: "Pi", pickerAssets: "ka", pickerSelect: "yta",
};

/** Character voice form fields of build 20261216.12_p0. */
const VOICE: CharacterVoiceFormat = {
  lifecycle: "wa", destroyed: "Oa", voiceMap: "lda", selectedVoice: "jia",
  selectedRecord: "iRa", changeEmitter: "jka", emptyMap: false,
};

/** Custom voice save confirmation fields of build 20261216.12_p0. */
const VOICE_CONFIRMATION: VoiceConfirmationFormat = {
  editor: "av", entityQuery: "ma", savedVoice: "QUb", selectedVoice: "jia",
  previewSaved: "yX", pickerSelection: "Fq",
};

/** Agent chat format of build 20261216.12_p0. */
const AGENT: AgentChatFormat = {
  page: "ev",
  transport: "ua",
  injector: "hb",
  composer: "Y0",
  canSend: "Eb",
  permissions: "V0",
  questions: "Z0",
  project: "projectId",
  lifecycle: "wa",
  destroyed: "Oa",
  exports: {
    allocate: "vH",
    init: "pxc",
    sessionList: "nxc",
    // Build 20261216.12_p0 reads a session with the transport method in `wire.sessionMethod`.
    readSession: "JH",
    resume: "Gxc",
    rows: "yR",
    metadata: "AR",
    string: "n",
    turnType: "NR",
    turns: "Cq",
    decode: "FR",
    hydrate: "gvc",
    reply: "Sud",
    permission: "Fzd",
    plan: "Dzd",
    newEnvelope: "J0",
    setContent: "I0",
    mutable: "nr",
    finish: "pr",
    newContent: "oH",
    setParts: "nH",
    newPart: "lH",
    setText: "kH",
    errors: "hD",
    legacyDecision: "Ezd",
    clearLegacyRequest: "Fuc",
    oneOf: "Br",
    toolEventType: "DR",
    toolEventGroup: "mR",
    toolResultType: "nR",
    resultItems: "lR",
    structFields: "rL",
    valueString: "kR",
  },
  wire: {
    methods: {
      stop: "GA",
      busy: "na",
      deleteSession: "xQ",
      renameSession: "Bha",
      clearSession: "xQ",
      permissions: "Ga",
      answer: "xI",
    },
    send: { Fb: "Bb", ua: "projectId", Oe: "userMessage", Gn: "cq", hi: "Qe", Aq: "Tp" },
    hydrate: { BF: "vO", hka: "KFa", xe: "oe" },
    resume: { Fb: "Bb", ua: "projectId", BF: "vO", TM: "sw" },
    formatTurn: { XJ: "vr", yc: "wc" },
    permissionRequest: { Ig: "Gf" },
    planRequest: { Fb: "Bb", ua: "projectId", VE: "MD", hi: "Qe" },
    planChoice: { aja: "V2" },
    questionRequest: { Ig: "Gf", Qj: "Kl", hi: "Qe" },
    answer: { fk: "Hk", VN: "MZ", HY: "mca" },
    session: { Vh: "Nf", xe: "oe" },
    turn: { Yu: "Ry", Tf: "Re" },
    stream: { Oh: "hg", Bx: "xi" },
    // The chat view model of this build keeps character (entity) references in `iz`.
    // Style pack references are in `OE`. Each reference keeps the style pack ID in `Bm`.
    user: { Gh: "Bj", Uy: "iz", stylePacks: "OE" },
    character: { Nc: "oc" },
    stylePack: { id: "Bm" },
    reply: { Oh: "hg", ci: "Pj", jna: "iJa" },
    permissionCard: { Vz: "DE", Ls: "Qs" },
    permissionSummary: { qsa: "rQa", joa: "MKa", loa: "OKa" },
    questionCard: { Qm: "Zo", Qj: "Kl", Ls: "Qs" },
    question: { fk: "Hk", dt: "Zm", cj: "Yk" },
    option: { zq: "Ek", recommended: "fra" },
    planBlock: "Oz",
    // The plan card of this build has no ID field, so the tool uses the action ID `plan`.
    plan: { FOa: "POa" },
    errors: { IC: "bF" },
    sessionMethod: "iJ",
    decodeTurnObject: true,
  },
};

/** Agent settings format of build 20261216.12_p0. This build does not export three values, so `local` describes them. */
const AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "lb",
  requestClient: "ka",
  exports: {
    projectService: "oJ", projectKey: "lJ", modelService: "EI", modelKey: "-",
    fetchModels: "-", serviceTier: "Iu", locale: "uj", modelOptions: "BN",
    defaultModel: "AN", selectModel: "Bcc", aspectLabels: "pD", videoAspects: "xcc",
    imageAspect: "aec", videoAspect: "bec", request: "xz", settings: "fz",
    mask: "sr", card: "oL", rpc: "xy", updateMethod: "-", finish: "hc",
    message: "pm", maskPaths: "qr", string: "nw", strings: "pw", enumValue: "ru",
    integer: "kw", boolean: "It", setCards: "Noc", setMemoryEnabled: "Moc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Yv",
    updateMethod: {
      values: { rb: "Kcr7Ub", ub: false },
      exports: { wb: "yz", Ab: "xz" },
      marker: "sy",
    },
  },
  wire: {
    metadata: "qq", encode: "Hb",
    methods: {
      NL: "UQ", PH: "DM", QH: "dR", rR: "u3", sR: "HW", Pg: "hi", bz: "cG",
      QY: "Aca", ZY: "A3", YN: "QZ", cO: "VZ", ML: "AW", Ww: "Zv", xl: "Qm",
      Vl: "Lo", mB: "gJ", KH: "VQ", MH: "YQ",
    },
    groups: "lg", imageModels: "Pt", videoModels: "uo", tierDefaults: "nu",
    families: "RA", usages: "fp", modelId: "Cf", preferredModel: "Jua",
  },
};

/** Agent attachment and upload format of build 20261216.12_p0. */
const ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Wa",
  dispatcher: "Mf",
  injector: "hb",
  consent: "yP",
  exports: {
    reference: "iO", message: "wsd", text: "ZH", id: "vH", validateFiles: "wP",
    isVideo: "nP", mimeType: "bic", imageSize: "uP", videoInfo: "gic", confirmUpload: "zP",
  },
  fields: {
    character: "oc", text: "Pc", references: "jc", accepted: "JH", errors: "Ru",
    duration: "Fx", workflow: "Fg", media: "vj", file: "yq", date: "Yb",
    dimensions: "Jc", completion: "eq", project: "projectId",
  },
};

/** Project page class and lifecycle names of build 20261216.12_p0. */
const PAGE: ProjectUploadFormat["page"] = {
  page: "ev",
  lifecycle: "wa",
  destroyed: "Oa",
  project: "projectId",
};

/** Prompt ingredient names of build 20261216.12_p0. */
const PROMPT_ITEMS: PromptItemsFormat = {
  store: "Ha", group: "jc", slot: "te", state: "Rq", pool: "ka", pick: "Pva", viewDispatch: "ee",
};

/** Agent mode store and Deep thinking quota names of build 20261216.12_p0. */
const AGENT_MODE: AgentModeFormat = {
  store: "rN", setSession: "Hbc", setDefault: "qN", effective: "Gbc",
  quota: "pN", quotaView: "ha", exhausted: "kN", percent: "OWb", resetsAt: "Nfb",
};

/** Verified formats of build 20261216.12_p0. */
export const DECEMBER_16_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261216.12_p0", {
  projectStore: STORE,
  snapshot: SNAPSHOT,
  voiceConfirmation: VOICE_CONFIRMATION,
  characterPreview: PREVIEW,
  characterVoice: VOICE,
  characterCreate: CREATE,
  promptItems: PROMPT_ITEMS,
  agentMode: AGENT_MODE,
  stylePacks: { reference: "oic", id: "Bm", add: "Dh", remove: "Ew", item: "Ic" },
  projectTitle: { saveEmitter: "Mjb", stateSignal: "state" },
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
