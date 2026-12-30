import type { PageLoad } from "./$types";

import { labExperiments } from "$modules/labs";
import { buildSeo } from "$lib/utils/seo";

export const load: PageLoad = () => {
  return {
    experiments: labExperiments,
    seo: buildSeo({
      title: "Labs — Living web experiments",
      description:
        "Six live experiments in WebGL2, Web Audio, CRDTs and formulas, each on an engine written for it.",
      path: "/labs",
    }),
  };
};
