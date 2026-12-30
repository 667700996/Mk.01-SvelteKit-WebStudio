import type { PageServerLoad } from "./$types";

import { projects } from "$modules/work";
import { buildSeo } from "$lib/utils/seo";

export const load: PageServerLoad = async () => {
  return {
    projects: projects.map(({ slug, title, name, tags, summary, figures }) => ({
      slug,
      title,
      name,
      tags,
      summary,
      figure: figures[0],
    })),
    seo: buildSeo({
      title: "Creative Technologist & Product Engineer",
      description:
        "MK.01 is a design engineering portfolio for expressive digital products, interactive systems, WebGL, and motion built with production-grade rigor.",
      path: "/",
      image: "/og.png",
    }),
  };
};
