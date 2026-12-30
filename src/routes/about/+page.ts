import { buildSeo } from "$lib/utils/seo";

export const load = () => {
  return {
    seo: buildSeo({
      title: "Profile — Creative developer and designer",
      description:
        "The profile, principles, and working range of Hwan, the design engineer behind MK.01.",
      path: "/about",
      image: "/og.png",
    }),
  };
};
