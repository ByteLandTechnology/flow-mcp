// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261207.16_p1.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261207.16_p1. This build does not export three values, so `local` describes them. */
export const DECEMBER_07B_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "nb",
  requestClient: "ka",
  exports: {
    projectService: "HL", projectKey: "FL", modelService: "WK", modelKey: "-",
    fetchModels: "-", serviceTier: "kH", locale: "gj", modelOptions: "jP",
    defaultModel: "hP", selectModel: "P5b", aspectLabels: "QF", videoAspects: "L5b",
    imageAspect: "F7b", videoAspect: "G7b", request: "dC", settings: "LB",
    mask: "Is", card: "oN", rpc: "cB", updateMethod: "-", finish: "ec",
    message: "om", maskPaths: "Gs", string: "ot", strings: "Gy", enumValue: "Gw",
    integer: "By", boolean: "Sv", setCards: "Mhc", setMemoryEnabled: "Lhc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Gx",
    updateMethod: {
      values: { mb: "Kcr7Ub", rb: false },
      exports: { tb: "eC", wb: "dC" },
      marker: "XA",
    },
  },
  wire: {
    metadata: "Wp", encode: "Hb",
    methods: {
      NL: "pO", PH: "yO", QH: "zO", rR: "XZ", sR: "YZ", Pg: "Vh", bz: "hE",
      QY: "Z8", ZY: "i9", YN: "gW", cO: "kW", ML: "zT", Ww: "Ou", xl: "Rl",
      Vl: "In", mB: "YG", KH: "rO", MH: "vO",
    },
    groups: "Gf", imageModels: "Js", videoModels: "wn", tierDefaults: "Uw",
    families: "rz", usages: "Zn", modelId: "df", preferredModel: "Doa",
  },
};
