// Measures how much each lab page grows when its engine starts: +0 is the goal.
// The README's layout-shift figures (Architecture) come from this script.
//
//   npm run build
//   npm run preview                   # serves the build on :4173; leave it running
//   node docs/tools/layout-shift.mjs  # in a second terminal
//
// For each lab it loads the page twice in Playwright's Chromium with reduced motion: once with
// JavaScript off, which leaves the prerendered page, and once with JavaScript on, after the
// experiment has mounted (the Instrument, or Quantum Docs' document and source panel) and 2.5 s
// more. It prints the growth of the page between header and footer, in CSS pixels, one line per
// viewport. BASE=http://host:port measures another server.
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:4173";
const labs = [
  "caustic-lens",
  "hang-true",
  "one-cut",
  "nine-points",
  "bone-script",
  "holo-cascade",
  "flicker-field",
  "sonic-orbit",
  "glyph-suite",
  "sense-grid",
  "quantum-docs",
  "relay",
  "pieces",
];
const viewports = [
  [1280, 900],
  [1920, 1080],
  [390, 844],
];

const browser = await chromium.launch();
try {
  for (const [width, height] of viewports) {
    const line = [];
    for (const slug of labs) {
      const tall = {};
      try {
        for (const javaScriptEnabled of [false, true]) {
          const context = await browser.newContext({
            viewport: { width, height },
            javaScriptEnabled,
            reducedMotion: "reduce",
          });
          try {
            const page = await context.newPage();
            await page.goto(`${BASE}/labs/${slug}`, { waitUntil: "networkidle" });
            if (javaScriptEnabled) {
              await page.waitForSelector(
                "article.lab .instrument, article.lab .docs, section.relay, .wall article",
              );
            }
            await page.waitForTimeout(javaScriptEnabled ? 2500 : 200);
            tall[javaScriptEnabled] = await page.evaluate(() =>
              Math.round(document.querySelector("#main").getBoundingClientRect().height),
            );
          } finally {
            await context.close();
          }
        }
        const grew = tall[true] - tall[false];
        line.push(`${slug} ${grew >= 0 ? "+" : ""}${grew}`);
      } catch (error) {
        // A lab that fails to load or mount, with JavaScript off or on, is
        // reported, the run goes on, and the script exits non-zero.
        line.push(`${slug} failed (${error.message.split("\n")[0]})`);
        process.exitCode = 1;
      }
    }
    console.log(width, line.join(", "));
  }
} finally {
  await browser.close();
}
