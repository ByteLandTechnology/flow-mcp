// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of Flow front end build 20261118.14_p0.

import type {
  AgentAttachmentFormat,
  AgentChatFormat,
  AgentSettingsFormat,
  FrontendBuildEntry,
  ProjectStoreFormat,
} from "./frontend_builds";

/** Project store format of build 20261118.14. */
const STORE: ProjectStoreFormat = {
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

/** Agent chat format of build 20261118.14. */
const AGENT: AgentChatFormat = {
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

/** Agent settings format of build 20261118.14. */
const AGENT_SETTINGS: AgentSettingsFormat = {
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

/** Agent attachment format of build 20261118.14. */
const ATTACHMENTS: AgentAttachmentFormat = {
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

/** Verified formats of build 20261118.14_p0. */
export const NOVEMBER_18_BUILD: FrontendBuildEntry = ["boq_labs-ai-sandbox-frontend_20261118.14_p0", {
  projectStore: STORE,
  characterCreate: {
    lifecycle: "Ba", destroyed: "Va", entityKinds: ["A3", "AW"],
    collections: ["tb", "ub"], completions: ["De", "ve"], created: ["MF", "II"],
  },
  characterVoice: {
    lifecycle: "Ba", destroyed: "Va", voiceMap: "bW", selectedVoice: "zZ",
    selectedRecord: "Kna", changeEmitter: "p$", busy: "yb", emptyMap: false,
  },
  operations: {
    collection_write: { tileId: "Vc", tileChange: "jf", moveTarget: "Wj", moveTiles: "Ab" },
    asset_trash_store: {
      entries: "Yv", tile: "Ia", trashed: "Bb", date: "Yb", destination: "Km",
      sceneWorkflows: "Gj",
    },
    character_bio: { tileId: "Vc", tileChange: "jf", notes: "Jx" },
    agent_chat: AGENT,
    agent_attachments: ATTACHMENTS,
    project_upload: { page: AGENT, media: ATTACHMENTS },
    agent_settings: AGENT_SETTINGS,
  },
}];
