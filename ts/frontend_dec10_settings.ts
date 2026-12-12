// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261210.17_p3.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261210.17_p3. This build does not export three values, so `local` describes them. */
export const DECEMBER_10_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "lb",
  requestClient: "ka",
  exports: {
    projectService: "oK", projectKey: "mK", modelService: "CJ", modelKey: "-",
    fetchModels: "-", serviceTier: "Hv", locale: "ij", modelOptions: "xO",
    defaultModel: "wO", selectModel: "q$b", aspectLabels: "mE", videoAspects: "m$b",
    imageAspect: "Pac", videoAspect: "Qac", request: "wA", settings: "eA",
    mask: "Cs", card: "oM", rpc: "wz", updateMethod: "-", finish: "cc",
    message: "xm", maskPaths: "As", string: "mx", strings: "ox", enumValue: "rv",
    integer: "jx", boolean: "Lu", setCards: "zlc", setMemoryEnabled: "ylc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Nv",
    updateMethod: {
      values: { ob: "Kcr7Ub", tb: false },
      exports: { ub: "xA", yb: "wA" },
      marker: "qz",
    },
  },
  wire: {
    metadata: "Fq", encode: "Hb",
    methods: {
      NL: "dQ", PH: "mQ", QH: "nQ", rR: "R1", sR: "S1", Pg: "Zh", bz: "DF",
      QY: "bba", ZY: "iba", YN: "OY", cO: "SY", ML: "HV", Ww: "Ov", xl: "Bm",
      Vl: "vo", mB: "EI", KH: "eQ", MH: "iQ",
    },
    groups: "Zf", imageModels: "Ct", videoModels: "Vn", tierDefaults: "Wt",
    families: "wA", usages: "No", modelId: "Af", preferredModel: "ysa",
  },
};
