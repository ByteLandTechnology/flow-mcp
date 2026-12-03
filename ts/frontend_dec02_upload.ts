// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261202.00.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261202.00. */
export const DECEMBER_02_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Ug",
  tiles: "ka",
  tileQuery: "rc",
  dispatcher: "Ve",
  injector: "rb",
  consent: "nT",
  exports: {
    reference: "TR", message: "aUc", text: "eM", id: "VO", validateFiles: "eT",
    isVideo: "bT", mimeType: "q6b", imageSize: "aT", videoInfo: "y6b", confirmUpload: "mT",
  },
  fields: {
    character: "tc", text: "Mc", references: "oc", accepted: "AD", errors: "ws",
    duration: "Jv", workflow: "Gf", media: "ni", file: "Yo", date: "Vb",
    dimensions: "Jc", completion: "Wn", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261202.00. */
export const DECEMBER_02_PAGE: ProjectUploadFormat["page"] = {
  page: "tw",
  lifecycle: "ya",
  destroyed: "Pa",
  project: "oa",
};
