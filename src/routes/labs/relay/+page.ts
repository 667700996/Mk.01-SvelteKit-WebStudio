import type { PageLoad } from "./$types";

import { buildSeo } from "$lib/utils/seo";

export const load: PageLoad = () => ({
  seo: buildSeo({
    title: "Relay — One word through six engines",
    description:
      "Cams, marbles, a sound, a pane of glass, the Game of Life and a solid pass a word on, each from the picture that the one before it made.",
    path: "/labs/relay",
  }),
});
