// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261210.17_p3.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261210.17_p3. */
export const DECEMBER_10_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Ya",
  tiles: "ka",
  tileQuery: "Gb",
  dispatcher: "Df",
  injector: "hb",
  consent: "vQ",
  exports: {
    reference: "eP", message: "Smd", text: "WI", id: "sI", validateFiles: "tQ",
    isVideo: "mQ", mimeType: "Qec", imageSize: "rQ", videoInfo: "Xec", confirmUpload: "wQ",
  },
  fields: {
    character: "lc", text: "Oc", references: "jc", accepted: "oH", errors: "Au",
    duration: "qx", workflow: "Bg", media: "lj", file: "lq", date: "nc",
    dimensions: "Jc", completion: "Np", project: "projectId",
  },
};

/** Project page class and lifecycle names of build 20261210.17_p3. */
export const DECEMBER_10_PAGE: ProjectUploadFormat["page"] = {
  page: "ew",
  lifecycle: "wa",
  destroyed: "Pa",
  project: "projectId",
};
