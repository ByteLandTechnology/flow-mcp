// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261208.18_p0.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261208.18_p0. This build does not export three values, so `local` describes them. */
export const DECEMBER_08_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "lb",
  requestClient: "ka",
  exports: {
    projectService: "rL", projectKey: "pL", modelService: "GK", modelKey: "-",
    fetchModels: "-", serviceTier: "ZG", locale: "hj", modelOptions: "ZO",
    defaultModel: "YO", selectModel: "f7b", aspectLabels: "EF", videoAspects: "b7b",
    imageAspect: "V8b", videoAspect: "W8b", request: "PB", settings: "wB",
    mask: "Os", card: "fN", rpc: "OA", updateMethod: "-", finish: "ec",
    message: "um", maskPaths: "Ms", string: "ut", strings: "By", enumValue: "Lw",
    integer: "xy", boolean: "Yv", setCards: "kjc", setMemoryEnabled: "jjc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Rx",
    updateMethod: {
      values: { ob: "Kcr7Ub", rb: false },
      exports: { tb: "QB", wb: "PB" },
      marker: "IA",
    },
  },
  wire: {
    metadata: "cq", encode: "Hb",
    methods: {
      NL: "AO", PH: "IO", QH: "JO", rR: "x_", sR: "y_", Pg: "Uh", bz: "qE",
      QY: "G9", ZY: "N9", YN: "FW", cO: "JW", ML: "OT", Ww: "Wu", xl: "Yl",
      Vl: "Mn", mB: "jH", KH: "BO", MH: "FO",
    },
    groups: "Of", imageModels: "Os", videoModels: "yn", tierDefaults: "jx",
    families: "Dz", usages: "io", modelId: "nf", preferredModel: "npa",
  },
};
