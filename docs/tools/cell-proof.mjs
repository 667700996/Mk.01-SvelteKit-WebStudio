/**
 * Two proofs of Flicker Field's cells.
 *
 * The slopes: one lesson on the GPU, and the same lesson in float64 on the CPU, by code written
 * apart from it. It prints how far apart the two sums of slopes are, sort by sort.
 *
 * The words: every sign the rule was taught, then words, then signs it was not taught, all in the
 * running lab. It prints what the page itself measures: how far each is from its drawing once it
 * has grown, just after three holes were cut into it, and once they had healed.
 *
 * It fails if the slopes disagree or the alphabet is worse than it was when it was taught.
 *
 *   npm run build && npm run preview     # in one terminal
 *   node docs/tools/cell-proof.mjs       # in another
 */
import { chromium } from "@playwright/test";
import { build } from "vite";

const SIGNS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.!?-"];
const WORDS = ["LIGHT", "ALIVE", "CELL", "QUARTZ", "WWWWWWWW", "2026"];
const STRANGE = ["Hello", "Mk.01", "새싹", "★", "木"];

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const [{ output }] = await build({
  configFile: false,
  logLevel: "warn",
  build: {
    write: false,
    lib: { entry: "src/lib/engine/tissue/teach.ts", formats: ["iife"], name: "teach" },
  },
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(600_000);

await page.goto("http://localhost:4173/labs");
await page.addScriptTag({ content: output[0].code });
const slopes = await page.evaluate(async () => {
  const { teach } = window;
  const { RULE_SIZE, HELD, BIAS_AT, OUT_AT } = teach;
  const cells = teach.createCells(teach.createGL(document.createElement("canvas")));
  const plan = teach.planWord("LI", getComputedStyle(document.body).fontFamily);
  const random = teach.mulberry32(3);
  const rule = teach.blankRule(random);
  for (let i = BIAS_AT; i < RULE_SIZE; i++) rule[i] = 0.03 * (random() - 0.5);
  cells.setRule(rule);

  // The lesson draws its lots from here, so the same ones can be used again.
  const drawn = [];
  const lots = teach.mulberry32(11);
  const school = cells.school(plan, () => (drawn.push(lots()), drawn.at(-1)));
  for (const _ of school.lesson(0));
  const found = await school.slopes();

  const { width, height } = plan;
  const lot = drawn[Symbol.iterator]();
  const next = () => lot.next().value;
  const taken = new Set();
  while (taken.size < 8) taken.add(Math.floor(next() * 32));
  const holes = [4, 5, 6, 7].map(() => [
    next() * width,
    next() * height,
    height * (0.15 + 0.3 * next()),
  ]);
  const time = Math.floor(next() * 1e6);
  const sum = new Float64Array(RULE_SIZE);
  for (let dish = 0; dish < 8; dish++) {
    const from = teach.planted(plan);
    const [x, y, radius] = holes[dish - 4] ?? [0, 0, -1];
    for (let cell = 0; cell < width * height; cell++)
      if (Math.hypot((cell % width) + 0.5 - x, Math.floor(cell / width) + 0.5 - y) < radius)
        from.fill(0, cell * HELD, (cell + 1) * HELD);
    const at = { left: (dish % 2) * width, below: (dish >> 1) * height };
    const lesson = teach.teachOnce(rule, from, { ...plan, ...at }, 48, time);
    lesson.slopes.forEach((slope, i) => (sum[i] += slope));
  }
  const apart = (from, to) => {
    const size = (of) => Math.sqrt(of.reduce((total, v) => total + v * v, 0));
    const part = sum.subarray(from, to);
    return size(part.map((v, i) => v - found[from + i])) / size(part);
  };
  return [apart(0, BIAS_AT), apart(BIAS_AT, OUT_AT), apart(OUT_AT, RULE_SIZE)];
});
console.log(
  `slopes on the GPU and in float64: ${slopes.map((s) => s.toExponential(1)).join(", ")} apart`,
);

await page.goto("http://localhost:4173/labs/flicker-field#word=%20");
const field = page.getByRole("textbox", { name: "Word" });
const said = page.locator(".stage [aria-live]");
const off = async () => parseFloat(/([\d.]+)% off/.exec(await said.innerText())[1]);

async function grow(word, cuts) {
  await field.fill(" ");
  await said.filter({ hasText: "Type a word" }).waitFor();
  const began = Date.now();
  await field.fill(word);
  await said.filter({ hasText: `“${word}” is grown` }).waitFor();
  const took = (Date.now() - began) / 1000;
  const grown = await off();
  const lessons = Number(/after (\d+) lessons/.exec(await said.innerText())?.[1] ?? 0);
  let [wound, healed] = [null, null];
  if (cuts) {
    for (let i = 0; i < cuts; i++) await page.getByRole("button", { name: "Cut a hole" }).click();
    await said.filter({ hasText: "Healing" }).waitFor();
    await said.filter({ hasText: "is grown" }).waitFor();
    healed = await off();
    const row = page.locator(".telemetry dl > div").filter({ hasText: "Just after the cut" });
    wound = parseFloat(await row.locator("dd").innerText());
  }
  return { word, grown, wound, healed, lessons, took: took.toFixed(1) };
}

const alone = [];
for (const sign of SIGNS) alone.push(await grow(sign, 0));
alone.sort((a, b) => a.grown - b.grown);
const at = (share) => alone[Math.round(share * (alone.length - 1))].grown;
console.log(`${alone.length} signs alone: median ${at(0.5)}% off, worst ${at(1)}%`);
console.log(alone.map(({ word, grown }) => `${word} ${grown}`).join("  "));
const rows = [];
for (const word of [...WORDS, ...STRANGE]) rows.push(await grow(word, 3));
console.table(rows);
await browser.close();
if (slopes.some((s) => s > 2e-3) || at(0.5) > 10 || at(1) > 30) process.exitCode = 1;
