/**
 * Has the running lab make a machine for each of a list of words, turns it once, and reads how far
 * its pen was from the word. Then it cuts the cams with a poor saw, and reads that again.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/machine-proof.mjs      # in another
 */
import { chromium } from "@playwright/test";

const WORDS = [
  "Hello",
  "WRITE",
  "Mk.01",
  "Quartz",
  "IMPOSSIB",
  "Ünïcödé",
  "안녕",
  "שלום",
  "I♥한글",
  "😀★",
];
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto(
  `http://localhost:4173/labs/bone-script#word=${encodeURIComponent(WORDS[0])}&machine`,
);
const reading = (name) =>
  page.locator(".telemetry dl > div").filter({ hasText: name }).locator("dd").innerText();
const ready = (word) =>
  page.waitForFunction(
    (start) => document.querySelector(".stage [aria-live]")?.textContent.startsWith(start),
    `The machine for “${word}” is ready`,
    { timeout: 120_000 },
  );

for (const word of WORDS) {
  await page.getByLabel("Word", { exact: true }).fill(word);
  await ready(word);
  const facts = ["Off by", "Cams", "Strokes", "Ink", "Written twice", "Made in"];
  const [off, cams, strokes, ink, twice, took] = await Promise.all(facts.map(reading));
  const saw = page.getByRole("slider", { name: "The saw is off by" });
  await saw.fill("0.1");
  await page.waitForTimeout(3000);
  const poor = await reading("Off by");
  await saw.fill("0");
  await page.waitForTimeout(3000);
  console.log(
    `${word}: off by ${off}; cams ${cams}, ${strokes} strokes, ${ink} of ink, ${twice} twice; ${took}; with a saw off by 0.1 mm, ${poor}`,
  );
}
await browser.close();
