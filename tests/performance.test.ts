import { expect, test, type Page } from "@playwright/test";
import { routes } from "./routes";

/** Records every script the page fetches, with its body. */
function scripts(page: Page) {
  const seen = new Map<string, string>();
  page.on("response", async (response) => {
    if (!response.url().endsWith(".js")) return;
    seen.set(response.url(), await response.text().catch(() => ""));
  });
  return seen;
}

// Fingerprints of each engine that cannot appear in shared code by accident.
const ENGINE_MARKERS = [
  /#version 300 es/, // any GLSL: fluid, reaction, orbits
  /new AudioContext/, // the synthesiser
  /Circular reference/, // the formula sheet
  /transferControlToOffscreen/, // the glyph render thread
];

test("the home page ships no lab engine, and stays inside its script budget", async ({ page }) => {
  const loaded = scripts(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const bodies = [...loaded.values()];
  for (const marker of ENGINE_MARKERS) {
    expect(
      bodies.some((body) => marker.test(body)),
      `home loads ${marker}`,
    ).toBe(false);
  }
  const bytes = bodies.reduce((sum, body) => sum + body.length, 0);
  expect(bytes, "uncompressed JavaScript on /").toBeLessThan(200 * 1024);
});

test("a lab's engine arrives only when the lab is opened", async ({ page }) => {
  const loaded = scripts(page);
  await page.goto("/labs");
  await page.waitForLoadState("networkidle");
  const before = new Set(loaded.keys());

  await page.locator('a[href="/labs/holo-cascade"]').first().click();
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.waitForLoadState("networkidle");

  const fresh = [...loaded].filter(([url]) => !before.has(url)).map(([, body]) => body);
  expect(
    fresh.some((body) => /uDissipation/.test(body)),
    "fluid solver chunk",
  ).toBe(true);
  expect(
    fresh.some((body) => /new AudioContext/.test(body)),
    "synth stays unloaded",
  ).toBe(false);
});

test("lab pages keep the height they were prerendered with", async ({ browser, page }) => {
  test.slow();
  const height = (on: Page) =>
    on.locator("article.lab").evaluate((lab) => Math.round(lab.getBoundingClientRect().height));

  const { viewport, userAgent, deviceScaleFactor, isMobile } = test.info().project.use;
  const inert = await browser.newContext({
    viewport,
    userAgent,
    deviceScaleFactor,
    isMobile,
    javaScriptEnabled: false,
  });
  const prerendered = await inert.newPage();
  for (const route of routes.filter((path) => path.startsWith("/labs/"))) {
    await prerendered.goto(route);
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    expect(await height(page), route).toBe(await height(prerendered));
  }
  await inert.close();
});

test("the largest paint on the home page is fast and stable", async ({ page }) => {
  await page.goto("/");
  const { lcp, cls } = await page.evaluate(
    () =>
      new Promise<{ lcp: number; cls: number }>((resolve) => {
        let lcp = 0;
        let cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) lcp = entry.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number })[])
            cls += entry.value;
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve({ lcp, cls }), 1500);
      }),
  );
  expect(lcp).toBeGreaterThan(0);
  expect(lcp).toBeLessThan(2500);
  expect(cls).toBeLessThan(0.1);
});
