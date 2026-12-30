import type { PageServerLoad } from "./$types";

import { projects } from "$modules/work";
import { buildSeo } from "$lib/utils/seo";

export const load: PageServerLoad = () => {
  return {
    projects: projects.map(({ slug, title, name, type, tags, year, summary }) => ({
      slug,
      title,
      name,
      type,
      tags,
      year,
      summary,
    })),
    seo: buildSeo({
      title: "Selected systems",
      description:
        "Three projects by Hwan, each built in a different stack to show one kind of engineering end to end.",
      path: "/work",
    }),
  };
};
