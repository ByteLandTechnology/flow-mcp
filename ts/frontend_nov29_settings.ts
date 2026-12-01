// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

// Names of the Agent project settings in build 20261129.06.

import type { AgentSettingsFormat } from "./frontend_builds";

/** Agent settings format of build 20261129.06. This build does not export three values, so `local` describes them. */
export const NOVEMBER_29_AGENT_SETTINGS: AgentSettingsFormat = {
  queryClient: "Wa",
  requestClient: "ha",
  exports: {
    projectService: "ZP", projectKey: "sO", modelService: "OJ", modelKey: "-",
    fetchModels: "-", serviceTier: "uI", locale: "mh", modelOptions: "xS",
    defaultModel: "tS", selectModel: "o9b", aspectLabels: "DG", videoAspects: "kZb",
    imageAspect: "m9b", videoAspect: "n9b", request: "TA", settings: "YL",
    mask: "xr", card: "GO", rpc: "dz", updateMethod: "-", finish: "ac",
    message: "gl", maskPaths: "vr", string: "ds", strings: "Ww", enumValue: "bv",
    integer: "Sw", boolean: "wu", setCards: "L$b", setMemoryEnabled: "K$b",
  },
  local: {
    modelKey: ["MODEL_CONFIG"],
    fetchModels: "gv",
    updateMethod: {
      values: { Va: "Kcr7Ub", lb: false },
      exports: { Za: "UA", nb: "TA" },
      marker: "Sy",
    },
  },
  wire: {
    metadata: "lo", encode: "Eb",
    methods: {
      NL: "DO", PH: "jK", QH: "kK", rR: "tU", sR: "uU", Pg: "rh", bz: "GA",
      QY: "I1", ZY: "Q1", YN: "QQ", cO: "TQ", ML: "CO", Ww: "Cy", xl: "um",
      Vl: "Um", mB: "jD", KH: "cK", MH: "gK",
    },
    groups: "Rf", imageModels: "KA", videoModels: "Jm", tierDefaults: "Fz",
    families: "ww", usages: "Gm", modelId: "Xe", preferredModel: "oga",
  },
};
