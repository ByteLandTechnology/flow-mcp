// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Report browser work that can outlive an MCP response.

import { mediaReadCount } from "./fetch_media";
import { projectUploadPending } from "./project_upload";

/** Returns pending work counts without prompt text, media URLs, or account data. */
export function runtimeIdleState(): { upload_pending: boolean; media_transfers: number } {
  return { upload_pending: projectUploadPending(), media_transfers: mediaReadCount() };
}
