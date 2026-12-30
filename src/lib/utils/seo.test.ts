import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siteConfig } from "$lib/config/site";
import { buildSeo } from "./seo";

const article = { title: "Holo Cascade", path: "/labs/holo-cascade", type: "article" } as const;
const names = (list: { property?: string; name?: string }[]) =>
  list.map((tag) => tag.property ?? tag.name);

describe("a site without an address", () => {
  it("leaves out every tag that needs one", () => {
    const seo = buildSeo(article);
    expect(seo.canonical).toBeNull();
    expect(names(seo.openGraph)).not.toContain("og:url");
    expect(names(seo.openGraph)).not.toContain("og:image");
    expect(names(seo.twitter)).not.toContain("twitter:image");
    expect(seo.twitter).toContainEqual({ name: "twitter:card", content: "summary" });
    const written = JSON.stringify([
      seo.jsonLd,
      buildSeo().jsonLd,
      buildSeo({ path: "/about" }).jsonLd,
    ]);
    expect(written.match(/https?:[^"]+/g)?.sort()).toEqual([
      "https://github.com/667700996",
      "https://schema.org",
      "https://schema.org",
      "https://schema.org",
    ]);
  });
});

describe("a site with an address", () => {
  const origin = "https://example.com";
  beforeEach(() => void (siteConfig.url.origin = origin));
  afterEach(() => void (siteConfig.url.origin = ""));

  it("names itself in full wherever a full address belongs", () => {
    const seo = buildSeo(article);
    const page = `${origin}/labs/holo-cascade`;
    expect(seo.canonical).toBe(page);
    expect(seo.openGraph).toContainEqual({ property: "og:url", content: page });
    expect(seo.openGraph).toContainEqual({ property: "og:image", content: `${origin}/og.png` });
    expect(seo.twitter).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
    expect(seo.jsonLd).toMatchObject({ mainEntityOfPage: { "@id": page } });
    expect(buildSeo({ path: "/about" }).jsonLd).toMatchObject({
      url: `${origin}/about`,
      isPartOf: { "@type": "WebSite", url: `${origin}/` },
    });
  });

  it("publishes a sitemap of its own pages, and names it in robots.txt", async () => {
    vi.resetModules();
    const config = await import("$lib/config/site");
    config.siteConfig.url.origin = origin;
    const sitemap = await import("../../routes/sitemap.xml/+server");
    const robots = await import("../../routes/robots.txt/+server");
    expect(sitemap.prerender).toBe(true);
    const xml = await sitemap.GET().text();
    expect(xml).toMatch(/^<\?xml/);
    const pages = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
    expect(pages).toContain(`${origin}/work/mk-03`);
    expect(pages).toContain(`${origin}/labs/holo-cascade`);
    expect(pages.every((page) => page.startsWith(`${origin}/`))).toBe(true);
    expect(pages).not.toContain(`${origin}/blog`);
    expect(await robots.GET().text()).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });
});
