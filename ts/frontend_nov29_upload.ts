// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261129.06.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261129.06. */
export const NOVEMBER_29_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Hg",
  tiles: "la",
  tileQuery: "mc",
  dispatcher: "Je",
  injector: "ob",
  consent: "IT",
  exports: {
    reference: "vS", message: "nLc", text: "SK", id: "UP", validateFiles: "AT",
    isVideo: "xT", mimeType: "F0b", imageSize: "wT", videoInfo: "M0b", confirmUpload: "HT",
  },
  fields: {
    character: "vc", text: "Mc", references: "rc", accepted: "gC", errors: "Er",
    duration: "Zu", workflow: "wf", media: "Sh", file: "vo", date: "Yb",
    dimensions: "Gc", completion: "vn", project: "oa", upsampled: "bo",
  },
};

/** Project page class and lifecycle names of build 20261129.06. */
export const NOVEMBER_29_PAGE: ProjectUploadFormat["page"] = {
  page: "Kv",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};
