// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261203.00.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261203.00. This build does not export three values, so `local` describes them. */
export const DECEMBER_03_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "ub",
  requestClient: "ka",
  exports: {
    projectService: "UK", projectKey: "LK", modelService: "gM", modelKey: "-",
    fetchModels: "-", serviceTier: "bJ", locale: "Si", modelOptions: "HR",
    defaultModel: "DR", selectModel: "cgc", aspectLabels: "IH", videoAspects: "z6b",
    imageAspect: "$fc", videoAspect: "agc", request: "HC", settings: "HK",
    mask: "ds", card: "dO", rpc: "XA", updateMethod: "-", finish: "bc",
    message: "Ul", maskPaths: "bs", string: "Ns", strings: "Lx", enumValue: "Pv",
    integer: "Gx", boolean: "gv", setCards: "Ahc", setMemoryEnabled: "zhc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "iw",
    updateMethod: {
      values: { Za: "Kcr7Ub", lb: false },
      exports: { mb: "IC", ob: "HC" },
      marker: "PA",
    },
  },
  wire: {
    metadata: "Yo", encode: "Gb",
    methods: {
      NL: "AQ", PH: "ML", QH: "NL", rR: "KW", sR: "LW", Pg: "Nh", bz: "rC",
      QY: "N4", ZY: "U4", YN: "VS", cO: "YS", ML: "yQ", Ww: "Yz", xl: "Ql",
      Vl: "Hn", mB: "kF", KH: "FL", MH: "JL",
    },
    groups: "If", imageModels: "qw", videoModels: "Nm", tierDefaults: "jx",
    families: "Nx", usages: "un", modelId: "Qe", preferredModel: "Zja",
  },
};
