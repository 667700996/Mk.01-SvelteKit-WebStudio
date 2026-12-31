/**
 * Grows bone for words, weights and wishes in the running lab, and prints what
 * the page itself says of each:
 *
 *   npm run build && npm run preview     # in one terminal
 *   node docs/tools/bone-proof.mjs       # in another
 */
import { chromium } from "@playwright/test";

const LAB = "http://localhost:4173/labs/bone-script";
const WORDS = ["HOLD", "BONE", "MK.01", "Hello", "힘", "LIGHT", "Quartz", "I", "뼈대", "WWWWWWWW"];
const TASKS = [
  ...WORDS.map((word) => ({ word, kilos: 8, may: 0.5, held: "Wall" })),
  { word: "HOLD", kilos: 8, may: 0.5, held: "Ceiling" },
  { word: "HOLD", kilos: 8, may: 0.5, held: "Floor" },
  { word: "HOLD", kilos: 4, may: 0.5, held: "Wall" },
  { word: "HOLD", kilos: 12, may: 0.5, held: "Wall" },
  { word: "HOLD", kilos: 8, may: 0.3, held: "Wall" },
  { word: "HOLD", kilos: 8, may: 1, held: "Wall" },
];

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const rows = [];
for (const { word, kilos, may, held } of TASKS) {
  // Every plate from nothing, on a page of its own.
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${LAB}#word=${encodeURIComponent(word)}`);
  await page.getByText(/^Growing \/ round/).waitFor({ timeout: 30_000 });
  if (held !== "Wall") await page.getByRole("radio", { name: held }).check();
  if (kilos !== 8) await page.getByLabel("Weight", { exact: true }).fill(String(kilos));
  if (may !== 0.5) await page.getByLabel("It may sag").fill(String(may));
  if (held !== "Wall" || kilos !== 8 || may !== 0.5)
    await page.getByRole("button", { name: "Grow it again" }).click();
  const proof = page.getByText(/^Solved on two grids/);
  await proof.waitFor({ timeout: 240_000 });
  const reading = async (name) =>
    parseFloat(
      await page.locator(".telemetry div").filter({ hasText: name }).locator("dd").innerText(),
    );
  const [rough, sag] = (await proof.innerText()).match(/[\d.]+(?= mm)/g).map(Number);
  const [bone, floor] = [await reading("Bone"), await reading("At least")];
  rows.push({
    word,
    held,
    kilos,
    may,
    rough,
    sag,
    bone,
    floor,
    over: Number((bone / floor).toFixed(2)),
    seconds: await reading("Grown in"),
  });
  await page.close();
}
await browser.close();
console.table(rows);
const median = (key) => rows.map((r) => r[key]).sort((a, b) => a - b)[Math.floor(rows.length / 2)];
const apart = Math.max(...rows.map(({ rough, sag }) => Math.abs(rough / sag - 1)));
console.log(
  `${rows.length} plates: the two grids are at most ${(100 * apart).toFixed(1)}% apart; bone is ` +
    `${Math.min(...rows.map((r) => r.over))} to ${Math.max(...rows.map((r) => r.over))} times the floor, ` +
    `median ${median("over")}; grown in a median of ${median("seconds")} s.`,
);
