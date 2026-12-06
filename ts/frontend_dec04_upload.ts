// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261204.02.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261204.02. */
export const DECEMBER_04_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Ya",
  tiles: "ka",
  tileQuery: "Nb",
  dispatcher: "Ve",
  injector: "lb",
  consent: "BS",
  exports: {
    reference: "hR", message: "f0c", text: "KK", id: "gK", validateFiles: "sS",
    isVideo: "pS", mimeType: "J$b", imageSize: "oS", videoInfo: "Q$b", confirmUpload: "AS",
  },
  fields: {
    character: "Zb", text: "Oc", references: "uc", accepted: "BE", errors: "Xs",
    duration: "zw", workflow: "Qf", media: "Ii", file: "To", date: "Wb",
    dimensions: "Lc", completion: "Ao", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261204.02. */
export const DECEMBER_04_PAGE: ProjectUploadFormat["page"] = {
  page: "Kw",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};
