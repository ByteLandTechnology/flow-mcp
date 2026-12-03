// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261201.00.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261201.00. This build does not export three values, so `local` describes them. */
export const DECEMBER_01_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "Wa",
  requestClient: "ha",
  exports: {
    projectService: "PM", projectKey: "EM", modelService: "SP", modelKey: "-",
    fetchModels: "-", serviceTier: "ZI", locale: "Li", modelOptions: "ZR",
    defaultModel: "UR", selectModel: "ccc", aspectLabels: "cH", videoAspects: "S1b",
    imageAspect: "acc", videoAspect: "bcc", request: "$B", settings: "tM",
    mask: "Pr", card: "$O", rpc: "pA", updateMethod: "-", finish: "bc",
    message: "Kl", maskPaths: "Nr", string: "ws", strings: "lx", enumValue: "sv",
    integer: "gx", boolean: "Ku", setCards: "zdc", setMemoryEnabled: "ydc",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "Cv",
    updateMethod: {
      values: { Xa: "Kcr7Ub", kb: false },
      exports: { lb: "aC", ob: "$B" },
      marker: "hA",
    },
  },
  wire: {
    metadata: "Eo", encode: "Db",
    methods: {
      NL: "sP", PH: "PK", QH: "QK", rR: "nV", sR: "oV", Pg: "zh", bz: "kB",
      QY: "Q2", ZY: "X2", YN: "IR", cO: "LR", ML: "rP", Ww: "ez", xl: "Gm",
      Vl: "ln", mB: "RD", KH: "IK", MH: "MK",
    },
    groups: "Rf", imageModels: "oB", videoModels: "zm", tierDefaults: "jA",
    families: "Qw", usages: "Rm", modelId: "Ze", preferredModel: "Gha",
  },
};
