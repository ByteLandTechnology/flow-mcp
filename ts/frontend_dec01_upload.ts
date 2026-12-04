// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261201.00.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261201.00. */
export const DECEMBER_01_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Pg",
  tiles: "la",
  tileQuery: "vc",
  dispatcher: "Qe",
  injector: "tb",
  consent: "pT",
  exports: {
    reference: "WR", message: "jRc", text: "sL", id: "sP", validateFiles: "hT",
    isVideo: "eT", mimeType: "v4b", imageSize: "dT", videoInfo: "D4b", confirmUpload: "oT",
  },
  fields: {
    character: "tc", text: "Mc", references: "oc", accepted: "MC", errors: "Zr",
    duration: "wv", workflow: "Cf", media: "bi", file: "Lo", date: "Xb",
    dimensions: "Jc", completion: "Jn", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261201.00. */
export const DECEMBER_01_PAGE: ProjectUploadFormat["page"] = {
  page: "aw",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};
