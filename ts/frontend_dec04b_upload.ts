// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Agent attachment and local upload names of Flow build 20261204.08.

import type { AgentAttachmentFormat, ProjectUploadFormat } from "./frontend_builds";

/** Agent attachment and upload format of build 20261204.08. */
export const DECEMBER_04B_ATTACHMENTS: AgentAttachmentFormat = {
  store: "Xa",
  tiles: "ka",
  tileQuery: "Nb",
  dispatcher: "df",
  injector: "lb",
  consent: "qS",
  exports: {
    reference: "UQ", message: "i2c", text: "AK", id: "XJ", validateFiles: "gS",
    isVideo: "dS", mimeType: "pac", imageSize: "cS", videoInfo: "wac", confirmUpload: "pS",
  },
  fields: {
    character: "hc", text: "Pc", references: "tc", accepted: "ME", errors: "dt",
    duration: "Lw", workflow: "Qf", media: "Ji", file: "Uo", date: "Wb",
    dimensions: "Lc", completion: "Co", project: "oa",
  },
};

/** Project page class and lifecycle names of build 20261204.08. */
export const DECEMBER_04B_PAGE: ProjectUploadFormat["page"] = {
  page: "Kw",
  lifecycle: "wa",
  destroyed: "Qa",
  project: "oa",
};
