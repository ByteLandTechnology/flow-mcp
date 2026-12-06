// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261204.02.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261204.02. This build does not export three values, so `local` describes them. */
export const DECEMBER_04_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "ub",
  requestClient: "ka",
  exports: {
    projectService: "jK", projectKey: "bK", modelService: "yL", modelKey: "-",
    fetchModels: "-", serviceTier: "rI", locale: "Ui", modelOptions: "jR",
    defaultModel: "fR", selectModel: "Mhc", aspectLabels: "YG", videoAspects: "V7b",
    imageAspect: "Ihc", videoAspect: "Jhc", request: "UC", settings: "YJ",
    mask: "js", card: "BN", rpc: "hB", updateMethod: "-", finish: "ac",
    message: "Zl", maskPaths: "hs", string: "Ts", strings: "Wx", enumValue: "Zv",
    integer: "Rx", boolean: "ov", setCards: "rjc", setMemoryEnabled: "qjc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Fw",
    updateMethod: {
      values: { Za: "Kcr7Ub", nb: false },
      exports: { ob: "VC", tb: "UC" },
      marker: "$A",
    },
  },
  wire: {
    metadata: "yp", encode: "Gb",
    methods: {
      NL: "LR", PH: "UM", QH: "VM", rR: "fY", sR: "gY", Pg: "Uh", bz: "cD",
      QY: "C6", ZY: "J6", YN: "oU", cO: "rU", ML: "JR", Ww: "IA", xl: "dm",
      Vl: "Zn", mB: "QF", KH: "NM", MH: "RM",
    },
    groups: "Df", imageModels: "Sr", videoModels: "jn", tierDefaults: "Jx",
    families: "sy", usages: "Ln", modelId: "Te", preferredModel: "Wla",
  },
};
