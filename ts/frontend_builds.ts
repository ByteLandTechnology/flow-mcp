// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names in verified builds of the Flow front end.

import type { AgentAttachmentExport } from "./agent_attachments";
import type { AgentExport } from "./agent_protocol";
import type { AgentSettingsExport } from "./agent_settings_protocol";
import type { MediaUploadExport } from "./project_upload";
import type {
  AgentAttachmentFormat,
  AgentChatFormat,
  AgentSettingsFormat,
  CharacterCreateFormat,
  CharacterPreviewFormat,
  CharacterVoiceFormat,
  FrontendBuild,
  FrontendFormats,
  ProjectStoreFormat,
  ProjectTitleFormat,
  SceneTileFormat,
  SnapshotFormat,
} from "./frontend_types";
export type {
  AgentAttachmentFields,
  AgentAttachmentFormat,
  AgentChatFormat,
  AgentSettingsFormat,
  AgentSettingsLocalFormat,
  AgentSettingsWireFormat,
  AssetTrashFormat,
  CharacterBioFormat,
  CharacterCreateFormat,
  CharacterPreviewFormat,
  CharacterVoiceFormat,
  CollectionWriteFormat,
  FrontendBuild,
  FrontendBuildFields,
  FrontendFormats,
  MediaUploadFields,
  MediaUploadFormat,
  ProjectMutationFormat,
  ProjectStoreFormat,
  ProjectTitleFormat,
  ProjectUploadFormat,
  SceneTileFormat,
  SnapshotCharacterFormat,
  SnapshotCreditsFormat,
  SnapshotFormat,
  SnapshotMediaFormat,
  SnapshotTileFormat,
  SnapshotTileTypesFormat,
  SnapshotTrimFormat,
  VoiceConfirmationFormat,
} from "./frontend_types";
import {
  NOVEMBER_29_BIO,
  NOVEMBER_29_COLLECTION,
  NOVEMBER_29_CREATE,
  NOVEMBER_29_PREVIEW,
  NOVEMBER_29_SNAPSHOT,
  NOVEMBER_29_STORE,
  NOVEMBER_29_TRASH,
  NOVEMBER_29_VOICE,
  NOVEMBER_29_VOICE_CONFIRMATION,
} from "./frontend_nov29";
import { NOVEMBER_29_AGENT } from "./frontend_nov29_agent";
import { NOVEMBER_29_AGENT_SETTINGS } from "./frontend_nov29_settings";
import { NOVEMBER_29_ATTACHMENTS, NOVEMBER_29_PAGE } from "./frontend_nov29_upload";
import {
  DECEMBER_01_BIO,
  DECEMBER_01_COLLECTION,
  DECEMBER_01_CREATE,
  DECEMBER_01_PREVIEW,
  DECEMBER_01_SNAPSHOT,
  DECEMBER_01_STORE,
  DECEMBER_01_TRASH,
  DECEMBER_01_VOICE,
  DECEMBER_01_VOICE_CONFIRMATION,
} from "./frontend_dec01";
import { DECEMBER_01_AGENT } from "./frontend_dec01_agent";
import { DECEMBER_01_AGENT_SETTINGS } from "./frontend_dec01_settings";
import { DECEMBER_01_ATTACHMENTS, DECEMBER_01_PAGE } from "./frontend_dec01_upload";
import { runtimeState } from "./state";

/** Managed operations that every verified Flow build must cover. */
export const FRONTEND_OPERATIONS = [
  "agent_chat",
  "agent_attachments",
  "agent_settings",
  "project_upload",
  "collection_write",
  "character_bio",
  "asset_trash_store",
] as const satisfies readonly (keyof FrontendFormats)[];

/** Browser exports required for native Agent settings requests. */
export const AGENT_SETTINGS_EXPORTS = [
  "projectService",
  "projectKey",
  "modelService",
  "modelKey",
  "fetchModels",
  "serviceTier",
  "locale",
  "modelOptions",
  "defaultModel",
  "selectModel",
  "aspectLabels",
  "videoAspects",
  "imageAspect",
  "videoAspect",
  "request",
  "settings",
  "mask",
  "card",
  "rpc",
  "updateMethod",
  "finish",
  "message",
  "maskPaths",
  "string",
  "strings",
  "enumValue",
  "integer",
  "boolean",
  "setCards",
  "setMemoryEnabled",
] as const satisfies readonly AgentSettingsExport[];

/** Browser exports required for native Agent chat sessions and turns. */
export const AGENT_EXPORTS = [
  "allocate",
  "init",
  "sessionList",
  "readSession",
  "resume",
  "rows",
  "metadata",
  "string",
  "turnType",
  "turns",
  "decode",
  "hydrate",
  "reply",
  "permission",
  "plan",
  "newEnvelope",
  "setContent",
  "mutable",
  "finish",
  "newContent",
  "setParts",
  "newPart",
  "setText",
  "errors",
  "legacyDecision",
  "clearLegacyRequest",
  "oneOf",
  "toolEventType",
  "toolEventGroup",
  "toolResultType",
  "resultItems",
  "structFields",
  "valueString",
] as const satisfies readonly AgentExport[];

/** Browser exports required for Agent attachments and local uploads. */
export const AGENT_ATTACHMENT_EXPORTS = [
  "reference",
  "message",
  "text",
  "id",
  "validateFiles",
  "isVideo",
  "mimeType",
  "imageSize",
  "videoInfo",
  "confirmUpload",
] as const satisfies readonly AgentAttachmentExport[];

/** Upload functions that do not depend on Agent message support. */
export const MEDIA_UPLOAD_EXPORTS = [
  "id", "validateFiles", "isVideo", "mimeType", "imageSize", "videoInfo", "confirmUpload",
] as const satisfies readonly MediaUploadExport[];

/** Project store format of build 20261117.10. */
const NOVEMBER_17_STORE: ProjectStoreFormat = {
  storeClass: "VN",
  lifecycle: "Ca",
  destroyed: "Wa",
  projectId: "va",
  tilesService: "na",
  queryClient: "Xa",
  dispatcher: "VI",
  rows: "Bb",
  tileQuery: "RC",
  mutator: "lc",
  errorStream: "Ha",
  componentSlots: ["ha", "Eu", "oa", "ka"],
  lContextView: "Pn",
  scene: { clips: "Tc", history: "tg" },
};

/** Project store format of build 20261118.14. */
const NOVEMBER_18_STORE: ProjectStoreFormat = {
  storeClass: "jO",
  lifecycle: "Ba",
  destroyed: "Va",
  projectId: "ua",
  tilesService: "ma",
  queryClient: "Wa",
  dispatcher: "sJ",
  rows: "Ab",
  tileQuery: "Ir",
  mutator: "lc",
  errorStream: "Da",
  componentSlots: ["Xg", "ha", "Eu", "oa", "ka"],
  lContextView: "Pn",
};

/** Project store format of build 20261120.00. */
const NOVEMBER_20_STORE: ProjectStoreFormat = {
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

/** Agent settings format of build 20261118.14. */
const NOVEMBER_18_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "Wa",
  requestClient: "ka",
  exports: {
    projectService: "DN", projectKey: "RL", modelService: "xN", modelKey: "PFb",
    fetchModels: "RFb", serviceTier: "pG", locale: "lh", modelOptions: "xO",
    defaultModel: "rO", selectModel: "hZ", aspectLabels: "AE", videoAspects: "DO",
    imageAspect: "Jlc", videoAspect: "Klc", request: "Ny", settings: "k_",
    mask: "Zq", card: "bM", rpc: "ax", updateMethod: "CDb", finish: "ac",
    message: "Sk", maskPaths: "Xq", string: "pv", strings: "rv", enumValue: "Ft",
    integer: "nv", boolean: "Zs", setCards: "csc", setMemoryEnabled: "bsc",
  },
};

/** Agent settings format of build 20261120.00. */
const NOVEMBER_20_AGENT_SETTINGS: AgentSettingsFormat = {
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

/** Agent chat format of build 20261118.14. */
const NOVEMBER_18_AGENT: AgentChatFormat = {
  page: "ku",
  transport: "na",
  injector: "Cb",
  composer: "q3",
  permissions: "Q1",
  questions: "R1",
  project: "ua",
  lifecycle: "Ba",
  destroyed: "Va",
  exports: {
    allocate: "yN", init: "b0", sessionList: "Kvc", readSession: "Svc", resume: "Tvc",
    rows: "NZ", metadata: "PZ", string: "p", turnType: "w_", turns: "bv",
    decode: "XZ", hydrate: "Muc", reply: "eCc", permission: "yFc", plan: "KEc",
    newEnvelope: "B1", setContent: "YZ", mutable: "Uq", finish: "Wq", newContent: "wK",
    setParts: "vK", newPart: "qK", setText: "pK", errors: "uE", legacyDecision: "xFc",
    clearLegacyRequest: "Nuc", oneOf: "nr", toolEventType: "lZ", toolEventGroup: "nZ",
    toolResultType: "uZ", resultItems: "qZ", structFields: "hM", valueString: "pZ",
  },
};

/** Agent chat format of build 20261120.00. */
const NOVEMBER_20_AGENT: AgentChatFormat = {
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

/** Agent attachment format of build 20261118.14. */
const NOVEMBER_18_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xg",
  tiles: "la",
  tileQuery: "Ir",
  dispatcher: "ie",
  injector: "Cb",
  consent: "PR",
  exports: {
    reference: "vO", message: "nAc", text: "FI", id: "yN", validateFiles: "uR",
    isVideo: "sR", mimeType: "jTb", imageSize: "rR", videoInfo: "qTb", confirmUpload: "OR",
  },
  fields: {
    character: "Nc", text: "Lc", references: "nc", accepted: "mA", errors: "ir",
    duration: "Tt", workflow: "hf", media: "wh", file: "yn", date: "kc",
    dimensions: "Ac", completion: "sm", project: "ua",
  },
};

/** Agent attachment format of build 20261120.00. */
const NOVEMBER_20_ATTACHMENTS: AgentAttachmentFormat = {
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

/** Snapshot format of build 20261120.00. */
const NOVEMBER_20_SNAPSHOT: SnapshotFormat = {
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

/** Character preview format of earlier builds. */
const LEGACY_CHARACTER_PREVIEW: CharacterPreviewFormat = {
  lifecycle: "Ca", destroyed: "Va", upload: "JR", marker: "Si", portrait: "ka", body: "ma",
  source: "psa", busy: "zy", footerBusy: "Th", pickerAssets: "Hi", pickerSelect: "Sla",
};

/** Character voice form format of earlier builds. */
const LEGACY_CHARACTER_VOICE: CharacterVoiceFormat = {
  lifecycle: "Ca", destroyed: "Va", voiceMap: "bW", selectedVoice: "zZ",
  selectedRecord: "Kna", changeEmitter: "p$", busy: "yb", emptyMap: false,
};

/** Character creation format of earlier builds. */
const LEGACY_CHARACTER_CREATE: CharacterCreateFormat = {
  lifecycle: "Ca", destroyed: "Va", entityKinds: ["A3", "AW"],
  collections: ["tb", "ub"], completions: ["De", "ve"], created: ["MF", "II"],
};

/** Editable project title format of earlier builds. */
const LEGACY_PROJECT_TITLE: ProjectTitleFormat = { saveEmitter: "tJa", stateSignal: "state" };

/** Request formats by exact build label. Include only verified operations. */
const VERIFIED_BUILDS: ReadonlyMap<string, FrontendBuild> = new Map([
  ["boq_labs-ai-sandbox-frontend_20261117.10_p0", {
    legacy: true,
    projectStore: NOVEMBER_17_STORE,
    characterPreview: LEGACY_CHARACTER_PREVIEW,
    characterVoice: LEGACY_CHARACTER_VOICE,
    characterCreate: { ...LEGACY_CHARACTER_CREATE, lifecycle: "Ca", destroyed: "Wa" },
    projectTitle: LEGACY_PROJECT_TITLE,
    operations: {
      collection_write: { tileId: "Uc", tileChange: "df", moveTarget: "Sj", moveTiles: "Bb" },
      asset_trash_store: {
        entries: "Kv",
        tile: "Oa",
        trashed: "Ab",
        date: "jc",
        destination: "Dm",
        sceneWorkflows: "qg",
      },
      character_bio: { tileId: "Uc", tileChange: "df", notes: "mx" },
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261118.14_p0", {
    projectStore: NOVEMBER_18_STORE,
    characterPreview: LEGACY_CHARACTER_PREVIEW,
    characterCreate: { ...LEGACY_CHARACTER_CREATE, lifecycle: "Ba", destroyed: "Va" },
    characterVoice: { ...LEGACY_CHARACTER_VOICE, lifecycle: "Ba", destroyed: "Va" },
    projectTitle: LEGACY_PROJECT_TITLE,
    operations: {
      collection_write: { tileId: "Vc", tileChange: "jf", moveTarget: "Wj", moveTiles: "Ab" },
      asset_trash_store: {
        entries: "Yv", tile: "Ia", trashed: "Bb", date: "Yb", destination: "Km",
        sceneWorkflows: "Gj",
      },
      character_bio: { tileId: "Vc", tileChange: "jf", notes: "Jx" },
      agent_chat: NOVEMBER_18_AGENT,
      agent_attachments: NOVEMBER_18_ATTACHMENTS,
      project_upload: { page: NOVEMBER_18_AGENT, media: NOVEMBER_18_ATTACHMENTS },
      agent_settings: NOVEMBER_18_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261120.00_p0", {
    projectStore: NOVEMBER_20_STORE,
    snapshot: NOVEMBER_20_SNAPSHOT,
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
      agent_chat: NOVEMBER_20_AGENT,
      agent_attachments: NOVEMBER_20_ATTACHMENTS,
      project_upload: { page: NOVEMBER_20_AGENT, media: NOVEMBER_20_ATTACHMENTS },
      agent_settings: NOVEMBER_20_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261129.06_p0", {
    projectStore: NOVEMBER_29_STORE,
    snapshot: NOVEMBER_29_SNAPSHOT,
    voiceConfirmation: NOVEMBER_29_VOICE_CONFIRMATION,
    characterPreview: NOVEMBER_29_PREVIEW,
    characterVoice: NOVEMBER_29_VOICE,
    characterCreate: NOVEMBER_29_CREATE,
    projectTitle: { saveEmitter: "cYa", stateSignal: "state" },
    operations: {
      collection_write: NOVEMBER_29_COLLECTION,
      asset_trash_store: NOVEMBER_29_TRASH,
      character_bio: NOVEMBER_29_BIO,
      agent_chat: NOVEMBER_29_AGENT,
      agent_attachments: NOVEMBER_29_ATTACHMENTS,
      project_upload: { page: NOVEMBER_29_PAGE, media: NOVEMBER_29_ATTACHMENTS },
      agent_settings: NOVEMBER_29_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261201.00_p0", {
    projectStore: DECEMBER_01_STORE,
    snapshot: DECEMBER_01_SNAPSHOT,
    voiceConfirmation: DECEMBER_01_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_01_PREVIEW,
    characterVoice: DECEMBER_01_VOICE,
    characterCreate: DECEMBER_01_CREATE,
    projectTitle: { saveEmitter: "y_a", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_01_COLLECTION,
      asset_trash_store: DECEMBER_01_TRASH,
      character_bio: DECEMBER_01_BIO,
      agent_chat: DECEMBER_01_AGENT,
      agent_attachments: DECEMBER_01_ATTACHMENTS,
      project_upload: { page: DECEMBER_01_PAGE, media: DECEMBER_01_ATTACHMENTS },
      agent_settings: DECEMBER_01_AGENT_SETTINGS,
    },
  }],
]);

/** Verified builds ordered from newest to oldest for read-only store discovery. */
const CASCADED_BUILDS: readonly FrontendBuild[] = Array.from(VERIFIED_BUILDS.values()).reverse();

/** Verified project store formats ordered from newest to oldest for read-only discovery. */
const CASCADED_PROJECT_STORES: readonly ProjectStoreFormat[] = Array.from(
  new Set(CASCADED_BUILDS.map((b) => b.projectStore)),
);

/** Returns the exact label published by the active page. */
export function readBuildLabel(): string | null {
  const label = window.WIZ_global_data?.cfb2h;
  return typeof label === "string" ? label.trim() || null : null;
}

/** Returns the verified formats for an exact build label. */
export function frontendBuild(label: string | null): FrontendBuild | undefined {
  return label === null ? undefined : VERIFIED_BUILDS.get(label);
}

/** Returns the verified build that owns `format`, or undefined. */
function frontendBuildForStore(format: ProjectStoreFormat | null | undefined): FrontendBuild | undefined {
  if (!format) return undefined;
  return CASCADED_BUILDS.find((build) => build.projectStore === format);
}

/** Returns the active verified build, or the build paired with the bound read-only store. */
function boundOrActiveBuild(): FrontendBuild | undefined {
  return frontendBuild(readBuildLabel()) ?? frontendBuildForStore(runtimeState.storeFormat);
}

/** Returns the verified project store layout of the active build, or undefined. */
export function activeProjectStoreFormat(): ProjectStoreFormat | undefined {
  return frontendBuild(readBuildLabel())?.projectStore;
}

/** Returns candidate store layouts from newest to oldest when the active build is unverified. */
export function projectStoreFormats(): readonly ProjectStoreFormat[] {
  const verified = activeProjectStoreFormat();
  return verified ? [verified] : CASCADED_PROJECT_STORES;
}

/** Returns candidate Angular `LContext` view property names for the active or cascaded store. */
export function lContextViewFields(): readonly string[] {
  const paired = boundOrActiveBuild()?.projectStore;
  if (paired) return [paired.lContextView];
  return Array.from(new Set(CASCADED_PROJECT_STORES.map((s) => s.lContextView)));
}

/** Returns verified property and Angular input signal names that hold a grid tile record. */
export function tileSlotKeys(): readonly string[] {
  const paired = boundOrActiveBuild()?.operations.asset_trash_store?.tile;
  if (paired) return ["tile", paired];
  const cascaded = CASCADED_BUILDS
    .map((b) => b.operations.asset_trash_store?.tile)
    .filter((k): k is string => Boolean(k));
  return ["tile", ...new Set(cascaded)];
}

/** Returns the scene clip and history field names paired with the active or bound store. */
export function sceneTileFormat(): SceneTileFormat | undefined {
  return boundOrActiveBuild()?.projectStore.scene;
}

/** Adds the native fields used by the verified project store mutator. */
export function withMutationAliases(payload: Record<string, unknown>): Record<string, unknown> {
  const build = frontendBuild(readBuildLabel());
  const format = build?.projectStore.mutations;
  if (payload.type === "single_tile" && payload.Ve && typeof payload.Ve === "object") {
    const change = payload.Ve as Record<string, unknown>;
    if (format) {
      const native = change.type === "set_video_trim_seconds" ? {
        ...change, [format.trimStart]: change.Cg, [format.trimEnd]: change.Rf,
      } : change;
      return { ...payload, [format.tileId]: payload.Xc ?? payload.Uc, [format.tileChange]: native };
    }
    const collectionWrite = build?.operations.collection_write;
    if (collectionWrite) {
      return {
        ...payload,
        [collectionWrite.tileId]: payload.Xc ?? payload.Uc,
        [collectionWrite.tileChange]: change,
      };
    }
    return payload;
  }
  if (format && payload.type === "create_scene") {
    return { ...payload, [format.sceneWorkflows]: payload.rg, [format.sceneCollection]: payload.Fc };
  }
  if (format && payload.type === "add_workflows_to_scene") {
    return { ...payload, [format.sceneId]: payload.Lc, [format.sceneWorkflows]: payload.rg };
  }
  return payload;
}

/** Returns the verified character preview field mapping for the active build. */
export function characterPreviewFormat(): CharacterPreviewFormat | undefined {
  return frontendBuild(readBuildLabel())?.characterPreview;
}

/** Returns the verified character voice form mapping for the active build. */
export function characterVoiceFormat(): CharacterVoiceFormat | undefined {
  return frontendBuild(readBuildLabel())?.characterVoice;
}

/** Returns the verified character creation mapping for the active build. */
export function characterCreateFormat(): CharacterCreateFormat | undefined {
  return frontendBuild(readBuildLabel())?.characterCreate;
}

/** Returns the verified editable project title mapping for the active build. */
export function projectTitleFormat(): ProjectTitleFormat | undefined {
  return frontendBuild(readBuildLabel())?.projectTitle;
}

/** Returns the uploaded-media flag and source symbol names of the active or bound store build. */
export function uploadMediaFields(): { uploaded: string; uploadSource: string } {
  const media = snapshotFormat()?.media;
  return { uploaded: media?.uploaded ?? "vp", uploadSource: media?.uploadSource ?? "QE" };
}

/** Returns the snapshot field descriptors paired with the active or bound store. */
export function snapshotFormat(): SnapshotFormat | undefined {
  return boundOrActiveBuild()?.snapshot;
}
