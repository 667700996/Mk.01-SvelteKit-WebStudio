/**
 * Grows bone for words, weights and wishes in the running lab, and prints what the page itself says of
 * each. Then it holds the same letters in plainer ways, and prints how heavy those are for the same
 * sag: see bone-rivals.mjs for what they are.
 *
 *   npm run build && npm run preview     # in one terminal
 *   node docs/tools/bone-proof.mjs       # in another
 *
 * With `lab` or `rivals` after it, it does only the one or the other. LAB=http://… asks another server.
 */
import { chromium } from "@playwright/test";
import { compare, lettersOf } from "./bone-rivals.mjs";
import { bundle } from "./bundle.mjs";

const LAB = `${process.env.LAB ?? "http://localhost:4173"}/labs/bone-script`;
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

/** What the plainer ways are asked to hold: kilos from a wall, sagging no more than half a millimetre. */
const RIVALS = [
  ["HOLD", 8],
  ["HOLD", 4],
  ["HOLD", 12],
  ["BONE", 8],
  ["MK.01", 8],
  ["Hello", 8],
  ["힘", 8],
  ["LIGHT", 8],
];
/** The holds and the place of the weight when the page is opened. */
const WALL = {
  feet: [
    { x: 6, y: 16 },
    { x: 6, y: 144 },
  ],
  weight: { x: 246, y: 44 },
};
/** Pixels of a letter to a millimetre, as in the lab. */
const FINER = 4;

const median = (values) => values.toSorted((a, b) => a - b)[values.length >> 1];

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
async function grown() {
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
  console.table(rows);
  const apart = Math.max(...rows.map(({ rough, sag }) => Math.abs(rough / sag - 1)));
  const over = rows.map((row) => row.over);
  console.log(
    `${rows.length} plates: the two grids are at most ${(100 * apart).toFixed(1)}% apart; bone is ` +
      `${Math.min(...over)} to ${Math.max(...over)} times the floor, median ${median(over)}; ` +
      `grown in a median of ${median(rows.map((row) => row.seconds))} s.`,
  );
}

/** The letters of every word as the lab draws them, by its own hand in the page. */
async function letters(words) {
  const page = await browser.newPage();
  await page.goto(LAB);
  await page.locator(".stage canvas").waitFor();
  await page.addScriptTag({ content: await bundle(["word", "bone/sheet"], "engine") });
  const drawn = await page.evaluate(
    async ([words, finer]) => {
      /* global engine */
      const canvas = document.querySelector(".stage canvas");
      const font = (px) => `700 ${px}px ${getComputedStyle(canvas).fontFamily}`;
      const size = [engine.WIDE * finer, engine.HIGH * finer];
      const all = [];
      for (const word of words) {
        await engine.typeReady(canvas, word);
        all.push([word, Array.from(engine.rasteriseWord(word, ...size, font, 1).coverage)]);
      }
      return all;
    },
    [words, FINER],
  );
  await page.close();
  return new Map(drawn.map(([word, coverage]) => [word, lettersOf(coverage, FINER)]));
}

async function plainer() {
  const drawn = await letters([...new Set(RIVALS.map(([word]) => word))]);
  const all = [];
  for (const [word, kilos] of RIVALS) {
    const { row, times } = compare({ ...WALL, letters: drawn.get(word) }, kilos, 0.5);
    console.log({ word, kilos, ...row });
    all.push(times);
  }
  for (const way of Object.keys(all[0])) {
    const each = all.map((times) => times[way]);
    const [least, most] = [Math.min(...each).toFixed(2), Math.max(...each).toFixed(2)];
    console.log(
      `${way}: ${least} to ${most} times the lab's bone, median ${median(each).toFixed(2)}`,
    );
  }
}

const only = process.argv[2];
if (only !== "rivals") await grown();
if (only !== "lab") await plainer();
await browser.close();
