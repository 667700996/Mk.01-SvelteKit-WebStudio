import { expect, test, type Page } from "@playwright/test";

const structuredData = async (page: Page) =>
  JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "null");

test("error pages are kept out of the index", async ({ page }) => {
  await page.goto("/does-not-exist");
  await expect(page).toHaveTitle("404 · MK.01");
  const robots = page.locator('meta[name="robots"]');
  await expect(robots).toHaveCount(1);
  await expect(robots).toHaveAttribute("content", "noindex, follow");
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test("structured data describes each page as what it is", async ({ page }) => {
  await page.goto("/");
  expect(await structuredData(page)).toMatchObject({ "@type": "WebSite" });

  await page.goto("/about");
  expect(await structuredData(page)).toMatchObject({
    "@type": "WebPage",
    isPartOf: { "@type": "WebSite" },
  });

  await page.goto("/labs/holo-cascade");
  expect(await structuredData(page)).toMatchObject({
    "@type": "Article",
    headline: "Holo Cascade — Labs",
    author: { "@type": "Person", name: "Hwan" },
  });
});

// src/lib/utils/seo.test.ts covers a site that has an address.
test("without an address, nothing claims one", async ({ page, request }) => {
  for (const path of ["/", "/labs/holo-cascade"]) {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"], link[rel="alternate"]')).toHaveCount(0);
    await expect(
      page.locator(
        'meta[property="og:url"], meta[property="og:image"], meta[name="twitter:image"]',
      ),
    ).toHaveCount(0);
    await expect(page.locator('meta[name^="twitter:"][content^="@"]')).toHaveCount(0);
  }
  expect((await request.get("/sitemap.xml")).status()).toBe(404);
  expect((await request.get("/rss.xml")).status()).toBe(404);
  expect(await (await request.get("/robots.txt")).text()).toBe("User-agent: *\nAllow: /\n");
});

test("filtered journal views stay out of the index but pass links", async ({ page }) => {
  await page.goto("/blog?search=playbook");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
});
