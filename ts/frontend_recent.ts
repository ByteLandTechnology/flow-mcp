// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Field names in the most recent verified builds of the Flow front end.

import type { FrontendBuild } from "./frontend_builds";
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
import {
  DECEMBER_02_BIO,
  DECEMBER_02_COLLECTION,
  DECEMBER_02_CREATE,
  DECEMBER_02_PREVIEW,
  DECEMBER_02_SNAPSHOT,
  DECEMBER_02_STORE,
  DECEMBER_02_TRASH,
  DECEMBER_02_VOICE,
  DECEMBER_02_VOICE_CONFIRMATION,
} from "./frontend_dec02";
import { DECEMBER_02_AGENT } from "./frontend_dec02_agent";
import { DECEMBER_02_AGENT_SETTINGS } from "./frontend_dec02_settings";
import { DECEMBER_02_ATTACHMENTS, DECEMBER_02_PAGE } from "./frontend_dec02_upload";
import { DECEMBER_01_AGENT } from "./frontend_dec01_agent";
import { DECEMBER_01_AGENT_SETTINGS } from "./frontend_dec01_settings";
import { DECEMBER_01_ATTACHMENTS, DECEMBER_01_PAGE } from "./frontend_dec01_upload";
import {
  DECEMBER_03_BIO,
  DECEMBER_03_COLLECTION,
  DECEMBER_03_CREATE,
  DECEMBER_03_PREVIEW,
  DECEMBER_03_SNAPSHOT,
  DECEMBER_03_STORE,
  DECEMBER_03_TRASH,
  DECEMBER_03_VOICE,
  DECEMBER_03_VOICE_CONFIRMATION,
} from "./frontend_dec03";
import { DECEMBER_03_AGENT } from "./frontend_dec03_agent";
import { DECEMBER_03_AGENT_SETTINGS } from "./frontend_dec03_settings";
import { DECEMBER_03_ATTACHMENTS, DECEMBER_03_PAGE } from "./frontend_dec03_upload";
import {
  DECEMBER_04_BIO,
  DECEMBER_04_COLLECTION,
  DECEMBER_04_CREATE,
  DECEMBER_04_PREVIEW,
  DECEMBER_04_SNAPSHOT,
  DECEMBER_04_STORE,
  DECEMBER_04_TRASH,
  DECEMBER_04_VOICE,
  DECEMBER_04_VOICE_CONFIRMATION,
} from "./frontend_dec04";
import { DECEMBER_04_AGENT } from "./frontend_dec04_agent";
import { DECEMBER_04_AGENT_SETTINGS } from "./frontend_dec04_settings";
import { DECEMBER_04_ATTACHMENTS, DECEMBER_04_PAGE } from "./frontend_dec04_upload";
import {
  DECEMBER_04B_BIO,
  DECEMBER_04B_COLLECTION,
  DECEMBER_04B_CREATE,
  DECEMBER_04B_PREVIEW,
  DECEMBER_04B_SNAPSHOT,
  DECEMBER_04B_STORE,
  DECEMBER_04B_TRASH,
  DECEMBER_04B_VOICE,
  DECEMBER_04B_VOICE_CONFIRMATION,
} from "./frontend_dec04b";
import { DECEMBER_04B_AGENT } from "./frontend_dec04b_agent";
import { DECEMBER_04B_AGENT_SETTINGS } from "./frontend_dec04b_settings";
import { DECEMBER_04B_ATTACHMENTS, DECEMBER_04B_PAGE } from "./frontend_dec04b_upload";
import {
  DECEMBER_07_BIO,
  DECEMBER_07_COLLECTION,
  DECEMBER_07_CREATE,
  DECEMBER_07_PREVIEW,
  DECEMBER_07_SNAPSHOT,
  DECEMBER_07_STORE,
  DECEMBER_07_TRASH,
  DECEMBER_07_VOICE,
  DECEMBER_07_VOICE_CONFIRMATION,
} from "./frontend_dec07";
import { DECEMBER_07_AGENT } from "./frontend_dec07_agent";
import { DECEMBER_07_AGENT_SETTINGS } from "./frontend_dec07_settings";
import { DECEMBER_07_ATTACHMENTS, DECEMBER_07_PAGE } from "./frontend_dec07_upload";
import {
  DECEMBER_07B_BIO,
  DECEMBER_07B_COLLECTION,
  DECEMBER_07B_CREATE,
  DECEMBER_07B_PREVIEW,
  DECEMBER_07B_SNAPSHOT,
  DECEMBER_07B_STORE,
  DECEMBER_07B_TRASH,
  DECEMBER_07B_VOICE,
  DECEMBER_07B_VOICE_CONFIRMATION,
} from "./frontend_dec07b";
import { DECEMBER_07B_AGENT } from "./frontend_dec07b_agent";
import { DECEMBER_07B_AGENT_SETTINGS } from "./frontend_dec07b_settings";
import { DECEMBER_07B_ATTACHMENTS, DECEMBER_07B_PAGE } from "./frontend_dec07b_upload";
import {
  DECEMBER_08_BIO,
  DECEMBER_08_COLLECTION,
  DECEMBER_08_CREATE,
  DECEMBER_08_PREVIEW,
  DECEMBER_08_SNAPSHOT,
  DECEMBER_08_STORE,
  DECEMBER_08_TRASH,
  DECEMBER_08_VOICE,
  DECEMBER_08_VOICE_CONFIRMATION,
} from "./frontend_dec08";
import { DECEMBER_08_AGENT } from "./frontend_dec08_agent";
import { DECEMBER_08_AGENT_SETTINGS } from "./frontend_dec08_settings";
import { DECEMBER_08_ATTACHMENTS, DECEMBER_08_PAGE } from "./frontend_dec08_upload";
import {
  DECEMBER_10_BIO,
  DECEMBER_10_COLLECTION,
  DECEMBER_10_CREATE,
  DECEMBER_10_PREVIEW,
  DECEMBER_10_SNAPSHOT,
  DECEMBER_10_STORE,
  DECEMBER_10_TRASH,
  DECEMBER_10_VOICE,
  DECEMBER_10_VOICE_CONFIRMATION,
} from "./frontend_dec10";
import { DECEMBER_10_AGENT } from "./frontend_dec10_agent";
import { DECEMBER_10_AGENT_SETTINGS } from "./frontend_dec10_settings";
import { DECEMBER_10_ATTACHMENTS, DECEMBER_10_PAGE } from "./frontend_dec10_upload";

/** Verified builds from November 29 on, in release order. */
export const RECENT_BUILDS: readonly (readonly [string, FrontendBuild])[] = [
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
  ["boq_labs-ai-sandbox-frontend_20261202.00_p0", {
    projectStore: DECEMBER_02_STORE,
    snapshot: DECEMBER_02_SNAPSHOT,
    voiceConfirmation: DECEMBER_02_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_02_PREVIEW,
    characterVoice: DECEMBER_02_VOICE,
    characterCreate: DECEMBER_02_CREATE,
    projectTitle: { saveEmitter: "k1a", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_02_COLLECTION,
      asset_trash_store: DECEMBER_02_TRASH,
      character_bio: DECEMBER_02_BIO,
      agent_chat: DECEMBER_02_AGENT,
      agent_attachments: DECEMBER_02_ATTACHMENTS,
      project_upload: { page: DECEMBER_02_PAGE, media: DECEMBER_02_ATTACHMENTS },
      agent_settings: DECEMBER_02_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261203.00_p0", {
    projectStore: DECEMBER_03_STORE,
    snapshot: DECEMBER_03_SNAPSHOT,
    voiceConfirmation: DECEMBER_03_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_03_PREVIEW,
    characterVoice: DECEMBER_03_VOICE,
    characterCreate: DECEMBER_03_CREATE,
    projectTitle: { saveEmitter: "Q2a", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_03_COLLECTION,
      asset_trash_store: DECEMBER_03_TRASH,
      character_bio: DECEMBER_03_BIO,
      agent_chat: DECEMBER_03_AGENT,
      agent_attachments: DECEMBER_03_ATTACHMENTS,
      project_upload: { page: DECEMBER_03_PAGE, media: DECEMBER_03_ATTACHMENTS },
      agent_settings: DECEMBER_03_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261204.02_p0", {
    projectStore: DECEMBER_04_STORE,
    snapshot: DECEMBER_04_SNAPSHOT,
    voiceConfirmation: DECEMBER_04_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_04_PREVIEW,
    characterVoice: DECEMBER_04_VOICE,
    characterCreate: DECEMBER_04_CREATE,
    projectTitle: { saveEmitter: "R5a", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_04_COLLECTION,
      asset_trash_store: DECEMBER_04_TRASH,
      character_bio: DECEMBER_04_BIO,
      agent_chat: DECEMBER_04_AGENT,
      agent_attachments: DECEMBER_04_ATTACHMENTS,
      project_upload: { page: DECEMBER_04_PAGE, media: DECEMBER_04_ATTACHMENTS },
      agent_settings: DECEMBER_04_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261204.08_p0", {
    projectStore: DECEMBER_04B_STORE,
    snapshot: DECEMBER_04B_SNAPSHOT,
    voiceConfirmation: DECEMBER_04B_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_04B_PREVIEW,
    characterVoice: DECEMBER_04B_VOICE,
    characterCreate: DECEMBER_04B_CREATE,
    projectTitle: { saveEmitter: "z7a", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_04B_COLLECTION,
      asset_trash_store: DECEMBER_04B_TRASH,
      character_bio: DECEMBER_04B_BIO,
      agent_chat: DECEMBER_04B_AGENT,
      agent_attachments: DECEMBER_04B_ATTACHMENTS,
      project_upload: { page: DECEMBER_04B_PAGE, media: DECEMBER_04B_ATTACHMENTS },
      agent_settings: DECEMBER_04B_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261207.00_p0", {
    projectStore: DECEMBER_07_STORE,
    snapshot: DECEMBER_07_SNAPSHOT,
    voiceConfirmation: DECEMBER_07_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_07_PREVIEW,
    characterVoice: DECEMBER_07_VOICE,
    characterCreate: DECEMBER_07_CREATE,
    projectTitle: { saveEmitter: "z7a", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_07_COLLECTION,
      asset_trash_store: DECEMBER_07_TRASH,
      character_bio: DECEMBER_07_BIO,
      agent_chat: DECEMBER_07_AGENT,
      agent_attachments: DECEMBER_07_ATTACHMENTS,
      project_upload: { page: DECEMBER_07_PAGE, media: DECEMBER_07_ATTACHMENTS },
      agent_settings: DECEMBER_07_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261207.16_p1", {
    projectStore: DECEMBER_07B_STORE,
    snapshot: DECEMBER_07B_SNAPSHOT,
    voiceConfirmation: DECEMBER_07B_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_07B_PREVIEW,
    characterVoice: DECEMBER_07B_VOICE,
    characterCreate: DECEMBER_07B_CREATE,
    projectTitle: { saveEmitter: "z7a", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_07B_COLLECTION,
      asset_trash_store: DECEMBER_07B_TRASH,
      character_bio: DECEMBER_07B_BIO,
      agent_chat: DECEMBER_07B_AGENT,
      agent_attachments: DECEMBER_07B_ATTACHMENTS,
      project_upload: { page: DECEMBER_07B_PAGE, media: DECEMBER_07B_ATTACHMENTS },
      agent_settings: DECEMBER_07B_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261208.18_p0", {
    projectStore: DECEMBER_08_STORE,
    snapshot: DECEMBER_08_SNAPSHOT,
    voiceConfirmation: DECEMBER_08_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_08_PREVIEW,
    characterVoice: DECEMBER_08_VOICE,
    characterCreate: DECEMBER_08_CREATE,
    projectTitle: { saveEmitter: "z7a", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_08_COLLECTION,
      asset_trash_store: DECEMBER_08_TRASH,
      character_bio: DECEMBER_08_BIO,
      agent_chat: DECEMBER_08_AGENT,
      agent_attachments: DECEMBER_08_ATTACHMENTS,
      project_upload: { page: DECEMBER_08_PAGE, media: DECEMBER_08_ATTACHMENTS },
      agent_settings: DECEMBER_08_AGENT_SETTINGS,
    },
  }],
  ["boq_labs-ai-sandbox-frontend_20261210.17_p3", {
    projectStore: DECEMBER_10_STORE,
    snapshot: DECEMBER_10_SNAPSHOT,
    voiceConfirmation: DECEMBER_10_VOICE_CONFIRMATION,
    characterPreview: DECEMBER_10_PREVIEW,
    characterVoice: DECEMBER_10_VOICE,
    characterCreate: DECEMBER_10_CREATE,
    projectTitle: { saveEmitter: "Lbb", stateSignal: "state" },
    operations: {
      collection_write: DECEMBER_10_COLLECTION,
      asset_trash_store: DECEMBER_10_TRASH,
      character_bio: DECEMBER_10_BIO,
      agent_chat: DECEMBER_10_AGENT,
      agent_attachments: DECEMBER_10_ATTACHMENTS,
      project_upload: { page: DECEMBER_10_PAGE, media: DECEMBER_10_ATTACHMENTS },
      agent_settings: DECEMBER_10_AGENT_SETTINGS,
    },
  }],
];
