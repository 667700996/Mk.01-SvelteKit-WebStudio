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
  expect(await structuredData(page)).toMatchObject({
    "@type": "WebSite",
    url: "https://mk1.studio/",
  });

  await page.goto("/about");
  expect(await structuredData(page)).toMatchObject({
    "@type": "WebPage",
    url: "https://mk1.studio/about",
    isPartOf: { "@type": "WebSite", url: "https://mk1.studio/" },
  });

  await page.goto("/blog/expressive-motion");
  expect(await structuredData(page)).toMatchObject({
    "@type": "Article",
    headline: "Expressive Motion Systems for the Modern Web",
  });
});

test("filtered journal views stay out of the index but pass links", async ({ page }) => {
  await page.goto("/blog?search=playbook");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
});
