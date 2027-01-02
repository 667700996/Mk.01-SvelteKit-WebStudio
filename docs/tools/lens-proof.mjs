/**
 * Shapes a glass for each word in the running lab, and prints what the page's
 * own rays found, for the glass of the lab and for one that is made the plain
 * way, curved as much as the word is bright:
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
const compared = page.getByText(/^Checked with[\s\S]*The plain way/);
await compared.waitFor({ timeout: 120_000 });
const reading = (name) => page.locator(".telemetry div").filter({ hasText: name }).locator("dd");
const rows = [];
for (const word of WORDS) {
  await page.getByLabel("Word", { exact: true }).fill("");
  await page.getByText("Type a word for the glass to throw.").waitFor({ state: "attached" });
  await page.getByLabel("Word", { exact: true }).fill(word);
  await compared.waitFor({ timeout: 120_000 });
  const said = await compared.innerText();
  const [landed, asked, flat, plain] = said.match(/[\d.]+(?=%)/g).map(Number);
  rows.push({
    word,
    correlation: Number(await reading("Correlation").innerText()),
    landed,
    asked,
    flat,
    plain,
    "plain correlation": Number(said.match(/correlation of (-?[\d.]+) against/)[1]),
    seconds: parseFloat(await reading("Shaped in").innerText()),
    relief: parseFloat(await reading("Relief").innerText()),
    share: Math.round((100 * (plain - flat)) / (asked - flat)),
  });
}
await browser.close();
console.table(rows);
const median = (key) => rows.map((r) => r[key]).sort((a, b) => a - b)[Math.floor(rows.length / 2)];
const worst = Math.max(...rows.map(({ landed, asked }) => Math.abs(landed - asked)));
console.log(
  `${rows.length} words: correlation median ${median("correlation")}, lowest ${Math.min(...rows.map((r) => r.correlation))}; ` +
    `light on the letters off by at most ${worst.toFixed(1)} points; shaped in a median of ${median("seconds")} s. ` +
    `The plain way: correlation median ${median("plain correlation")}, highest ${Math.max(...rows.map((r) => r["plain correlation"]))}; ` +
    `of the light that is missing from the letters under a flat pane it brings a median of ${median("share")}%.`,
);
