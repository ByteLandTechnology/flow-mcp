// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261202.00.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261202.00. This build does not export three values, so `local` describes them. */
export const DECEMBER_02_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "tb",
  requestClient: "ha",
  exports: {
    projectService: "EL", projectKey: "tL", modelService: "RM", modelKey: "-",
    fetchModels: "-", serviceTier: "uJ", locale: "Mi", modelOptions: "VR",
    defaultModel: "RR", selectModel: "Mdc", aspectLabels: "zH", videoAspects: "P3b",
    imageAspect: "Kdc", videoAspect: "Ldc", request: "uC", settings: "lL",
    mask: "Zr", card: "FO", rpc: "LA", updateMethod: "-", finish: "cc",
    message: "Ol", maskPaths: "Xr", string: "Ks", strings: "Dx", enumValue: "Jv",
    integer: "yx", boolean: "av", setCards: "ifc", setMemoryEnabled: "hfc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Qv",
    updateMethod: {
      values: { Xa: "Kcr7Ub", hb: false },
      exports: { kb: "vC", mb: "uC" },
      marker: "DA",
    },
  },
  wire: {
    metadata: "To", encode: "Fb",
    methods: {
      NL: "XP", PH: "rL", QH: "sL", rR: "jW", sR: "kW", Pg: "Fh", bz: "UB",
      QY: "W3", ZY: "f4", YN: "xS", cO: "AS", ML: "VP", Ww: "Cz", xl: "Ol",
      Vl: "Dn", mB: "JE", KH: "jL", MH: "oL",
    },
    groups: "Wf", imageModels: "Jz", videoModels: "Km", tierDefaults: "PA",
    families: "wx", usages: "pn", modelId: "Ye", preferredModel: "Zia",
  },
};
