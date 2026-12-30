export const siteConfig = {
  name: "MK.01 — Creative Technologist & Product Engineer",
  shortName: "MK.01",
  description:
    "A design engineering portfolio exploring digital products, interactive systems, WebGL, and motion with production-grade rigor.",
  url: {
    /**
     * Where the site is deployed, such as "https://example.com". While it is empty,
     * whatever needs a full address is left out: canonical links, og:url and images,
     * the addresses in structured data, the sitemap and the feed.
     */
    origin: "",
    basePath: "",
  },
  keywords: [
    "creative technologist",
    "design engineer",
    "product engineer",
    "interactive design",
    "WebGL",
    "SvelteKit",
    "motion systems",
    "digital product design",
  ],
  author: { name: "Hwan", url: "https://github.com/667700996" },
  contactEmail: "hwan@onnuripg.com",
  language: "en",
  locale: "en_US",
};

/** The full address of a path, or null while the site has no address. */
export function absoluteUrl(path = "/"): string | null {
  if (!siteConfig.url.origin) return null;
  const trimmed = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url.origin}${siteConfig.url.basePath}${trimmed}`;
}
