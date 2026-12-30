import { expect, test } from "@playwright/test";
import { routes } from "./routes";

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const route of routes) {
  test(`${route} renders cleanly`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });

    const response = await page.goto(route);
    expect(response?.status()).toBe(200);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "no horizontal scroll").toBeLessThanOrEqual(0);

    expect(problems).toEqual([]);
  });
}

test("unknown routes render the 404 page", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("not found");
});

test("the search index holds every linked page, and only pages that answer", async ({
  request,
}) => {
  const index = await request.get("/search.json");
  const entries: { href: string }[] = await index.json();
  const hrefs = entries.map((entry) => entry.href);
  expect(hrefs.sort()).toEqual(routes.filter((route) => route !== "/blog").sort());
});
