// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261207.00.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261207.00. This build does not export three values, so `local` describes them. */
export const DECEMBER_07_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "ob",
  requestClient: "ka",
  exports: {
    projectService: "PL", projectKey: "NL", modelService: "eL", modelKey: "-",
    fetchModels: "-", serviceTier: "AH", locale: "gj", modelOptions: "rP",
    defaultModel: "pP", selectModel: "F4b", aspectLabels: "fG", videoAspects: "B4b",
    imageAspect: "t6b", videoAspect: "u6b", request: "uC", settings: "bC",
    mask: "Fs", card: "wN", rpc: "jB", updateMethod: "-", finish: "ec",
    message: "om", maskPaths: "Ds", string: "lt", strings: "By", enumValue: "Bw",
    integer: "wy", boolean: "Ov", setCards: "xgc", setMemoryEnabled: "wgc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "vx",
    updateMethod: {
      values: { mb: "Kcr7Ub", rb: false },
      exports: { tb: "vC", wb: "uC" },
      marker: "dB",
    },
  },
  wire: {
    metadata: "Op", encode: "Hb",
    methods: {
      NL: "RN", PH: "ZN", QH: "bO", rR: "oZ", sR: "pZ", Pg: "Vh", bz: "JD",
      QY: "X7", ZY: "g8", YN: "uV", cO: "yV", ML: "VS", Ww: "yu", xl: "Kl",
      Vl: "En", mB: "zG", KH: "SN", MH: "WN",
    },
    groups: "Ff", imageModels: "ws", videoModels: "rn", tierDefaults: "Fw",
    families: "dz", usages: "Un", modelId: "Ye", preferredModel: "Hna",
  },
};
