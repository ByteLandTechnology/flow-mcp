// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261204.08.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261204.08. This build does not export three values, so `local` describes them. */
export const DECEMBER_04B_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "ub",
  requestClient: "ka",
  exports: {
    projectService: "$J", projectKey: "SJ", modelService: "lL", modelKey: "-",
    fetchModels: "-", serviceTier: "iI", locale: "Ui", modelOptions: "WQ",
    defaultModel: "SQ", selectModel: "wic", aspectLabels: "PG", videoAspects: "A8b",
    imageAspect: "sic", videoAspect: "tic", request: "OC", settings: "OJ",
    mask: "js", card: "sN", rpc: "iB", updateMethod: "-", finish: "ac",
    message: "$l", maskPaths: "hs", string: "Ts", strings: "Wx", enumValue: "Yv",
    integer: "Rx", boolean: "nv", setCards: "ckc", setMemoryEnabled: "bkc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Rw",
    updateMethod: {
      values: { Za: "Kcr7Ub", nb: false },
      exports: { ob: "PC", tb: "OC" },
      marker: "aB",
    },
  },
  wire: {
    metadata: "Ap", encode: "Hb",
    methods: {
      NL: "hS", PH: "qN", QH: "rN", rR: "BY", sR: "CY", Pg: "Vh", bz: "pD",
      QY: "g7", ZY: "n7", YN: "KU", cO: "NU", ML: "fS", Ww: "VA", xl: "jm",
      Vl: "ho", mB: "dG", KH: "jN", MH: "nN",
    },
    groups: "Ef", imageModels: "Yr", videoModels: "jn", tierDefaults: "Xx",
    families: "Hy", usages: "Nn", modelId: "Ze", preferredModel: "Jma",
  },
};
