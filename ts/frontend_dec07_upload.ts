// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261207.00.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261207.00. */
export const DECEMBER_07_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Vb",
  dispatcher: "Ze",
  injector: "kb",
  consent: "AR",
  exports: {
    reference: "iQ", message: "Y8c", text: "vK", id: "UJ", validateFiles: "yR",
    isVideo: "rR", mimeType: "S$b", imageSize: "wR", videoInfo: "Y$b", confirmUpload: "BR",
  },
  fields: {
    character: "hc", text: "Pc", references: "qc", accepted: "iF", errors: "vt",
    duration: "nx", workflow: "Uf", media: "Oi", file: "qp", date: "Xb",
    dimensions: "Kc", completion: "Qo", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261207.00. */
export const DECEMBER_07_PAGE: ProjectUploadFormat["page"] = {
  page: "ox",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};
