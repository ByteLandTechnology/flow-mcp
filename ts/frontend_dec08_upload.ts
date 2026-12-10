// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261208.18_p0.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261208.18_p0. */
export const DECEMBER_08_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Fb",
  dispatcher: "tf",
  injector: "hb",
  consent: "gR",
  exports: {
    reference: "OP", message: "dcd", text: "aK", id: "zJ", validateFiles: "eR",
    isVideo: "YQ", mimeType: "ucc", imageSize: "cR", videoInfo: "Acc", confirmUpload: "hR",
  },
  fields: {
    character: "jc", text: "Nc", references: "kc", accepted: "SF", errors: "Rt",
    duration: "Kx", workflow: "lg", media: "Vi", file: "Gp", date: "lc",
    dimensions: "Lc", completion: "cp", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261208.18_p0. */
export const DECEMBER_08_PAGE: ProjectUploadFormat["page"] = {
  page: "wx",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};
