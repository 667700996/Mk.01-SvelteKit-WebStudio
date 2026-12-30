import { buildSeo } from "$lib/utils/seo";

export function load() {
  return {
    seo: buildSeo({
      title: "Privacy",
      description:
        "What MK.01 keeps: two settings and your scroll position, all in your own browser.",
      path: "/privacy",
    }),
  };
}
