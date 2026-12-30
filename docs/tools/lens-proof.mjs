/**
 * Shapes a glass for each word in the running lab, and prints what the page's
 * own rays found:
 *
 *   npm run build && npm run preview     # in one terminal
 *   node docs/tools/lens-proof.mjs       # in another
 */
import { chromium } from "@playwright/test";

const LAB = "http://localhost:4173/labs/caustic-lens";
const WORDS =
  "LIGHT GLASS Mk.01 Hello 빛 MOON Prism wave Silence 2026 & I WWWWWWWW 그림자 quartz GRID".split(
    " ",
  );

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.emulateMedia({ reducedMotion: "reduce" });
await page.goto(LAB);
await page.getByText(/^Checked with/).waitFor({ timeout: 60_000 });
const reading = (name) => page.locator(".telemetry div").filter({ hasText: name }).locator("dd");
const rows = [];
for (const word of WORDS) {
  await page.getByLabel("Word", { exact: true }).fill("");
  await page.getByText("Type a word for the glass to throw.").waitFor({ state: "attached" });
  await page.getByLabel("Word", { exact: true }).fill(word);
  const checked = page.getByText(/^Checked with/);
  await checked.waitFor({ timeout: 60_000 });
  const [landed, asked] = (await checked.innerText()).match(/[\d.]+(?=%)/g).map(Number);
  rows.push({
    word,
    correlation: Number(await reading("Correlation").innerText()),
    landed,
    asked,
    seconds: parseFloat(await reading("Shaped in").innerText()),
    relief: parseFloat(await reading("Relief").innerText()),
  });
}
await browser.close();
console.table(rows);
const median = (key) => rows.map((r) => r[key]).sort((a, b) => a - b)[Math.floor(rows.length / 2)];
const worst = Math.max(...rows.map(({ landed, asked }) => Math.abs(landed - asked)));
console.log(
  `${rows.length} words: correlation median ${median("correlation")}, lowest ${Math.min(...rows.map((r) => r.correlation))}; ` +
    `light on the letters off by at most ${worst.toFixed(1)} points; shaped in a median of ${median("seconds")} s.`,
);
