// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261203.00.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261203.00. */
export const DECEMBER_03_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Ya",
  tiles: "ka",
  tileQuery: "Mb",
  dispatcher: "Ye",
  injector: "tb",
  consent: "aT",
  exports: {
    reference: "FR", message: "sXc", text: "uL", id: "QK", validateFiles: "SS",
    isVideo: "PS", mimeType: "c9b", imageSize: "OS", videoInfo: "j9b", confirmUpload: "$S",
  },
  fields: {
    character: "nc", text: "Oc", references: "qc", accepted: "UD", errors: "Js",
    duration: "bw", workflow: "Of", media: "Bi", file: "Ho", date: "Vb",
    dimensions: "Lc", completion: "eo", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261203.00. */
export const DECEMBER_03_PAGE: ProjectUploadFormat["page"] = {
  page: "Aw",
  lifecycle: "wa",
  destroyed: "Pa",
  project: "oa",
};
