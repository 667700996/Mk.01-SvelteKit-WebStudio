import type { PageLoad } from "./$types";

import { buildSeo } from "$lib/utils/seo";

export const load: PageLoad = () => ({
  seo: buildSeo({
    title: "Pieces — Posters that hold the cause",
    description:
      "Six posters of one word, and none of them shows it. In the file of each is only what causes it: a gas, a pane of glass, a sound. Open one, and it happens.",
    path: "/labs/pieces",
  }),
});
