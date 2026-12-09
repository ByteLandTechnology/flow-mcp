// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261207.16_p1.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261207.16_p1. */
export const DECEMBER_07B_ATTACHMENTS: AgentAttachmentFormat = {
  store: "hb",
  tiles: "ka",
  tileQuery: "Tb",
  dispatcher: "hf",
  injector: "lb",
  consent: "qR",
  exports: {
    reference: "ZP", message: "P$c", text: "lK", id: "LJ", validateFiles: "oR",
    isVideo: "hR", mimeType: "gbc", imageSize: "mR", videoInfo: "mbc", confirmUpload: "rR",
  },
  fields: {
    character: "jc", text: "Lc", references: "qc", accepted: "HF", errors: "It",
    duration: "Ax", workflow: "Zf", media: "Pi", file: "Ep", date: "Yb",
    dimensions: "Kc", completion: "Vo", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261207.16_p1. */
export const DECEMBER_07B_PAGE: ProjectUploadFormat["page"] = {
  page: "tx",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};
