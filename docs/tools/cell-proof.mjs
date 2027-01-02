/**
 * Four proofs of Flicker Field's cells.
 *
 * The slopes: one lesson on the GPU, and the same lesson in float64 on the CPU, by code written
 * apart from it. It prints how far apart the two sums of slopes are, sort by sort.
 *
 * The alphabet: every sign the rule was taught, alone. How far it is from its drawing, and whether
 * it is that sign at all: no opening closed, no eye filled up, no piece missing.
 *
 * The words, three ways: by the rule with the genes of each letter, by the same rule without them,
 * and by plain diffusion, for which every cell is given the drawing. Each word grows, has the same
 * three holes cut into it, and heals. Beside the error stands what an independent reader makes of
 * the picture: the text recognition of macOS, which was told nothing of what it should find.
 *
 * The page: the same words and signs it was never taught, as somebody sees them on the stage, read
 * by the same reader, with the lessons that each took and the seconds.
 *
 * It fails if the slopes disagree, if the alphabet is worse than it was when it was taught, or if
 * the reader takes more than one of the known words for something else.
 *
 *   npm run build && npm run preview     # in one terminal
 *   node docs/tools/cell-proof.mjs       # in another, on a Mac
 *   SITE=http://localhost:5173 node docs/tools/cell-proof.mjs words    # one part: slopes, words, page
 *   node docs/tools/cell-proof.mjs page CELL 세포    # only these words
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { bundle } from "./bundle.mjs";
import { vision } from "./vision.mjs";

const SITE = process.env.SITE ?? "http://localhost:4173";
const PART = process.argv[2];
const SIGNS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.!?-"];
// prettier-ignore
const WORDS = [
  "LIGHT", "CELL", "ALIVE", "QUARTZ", "GROW", "BOX", "OCEAN", "CODE",
  "GLASS", "WAVES", "2026", "3864", "MK.01", "SEED?",
];
/** Small letters, Hangul, and signs of other sorts: the page teaches them when they are typed. */
const STRANGE = ["Hello", "seed", "Mk.01", "새싹", "세포", "한글", "★", "木", "WWWWWWWW", "-"];
const WAYS = ["genes", "nothing", "drawing"];

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const folder = mkdtempSync(join(tmpdir(), "cells-"));
/** What the reader makes of pictures, in their order, without the spaces it puts between letters. */
function read(pictures) {
  const files = pictures.map((png, i) => {
    const path = join(folder, `${i}.png`);
    writeFileSync(path, png);
    return path;
  });
  const ask = (word) => vision(files, word).map((line) => (line ?? "").replaceAll(" ", ""));
  const [korean, latin] = [ask("한글"), ask("Latin")];
  // Hangul wins where it is found: the English reader has no letters for it.
  return pictures.map((_, i) => (/\p{Script=Hangul}/u.test(korean[i]) ? korean[i] : latin[i]));
}
const percent = (share) => `${(100 * share).toFixed(1)}%`;
const median = (all) => all.toSorted((a, b) => a - b)[all.length >> 1];

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.setDefaultTimeout(600_000);

/** The engine in a page that does nothing else: only the type of the site is needed. */
async function engine() {
  await page.route("**/*", (route) =>
    route.request().resourceType() === "script" ? route.abort() : route.continue(),
  );
  await page.goto(`${SITE}/labs`);
  await page.unroute("**/*");
  await page.addScriptTag({ content: await bundle(["tissue/teach"], "teach") });
}

/** How far the slopes of one lesson are from those of the reference, by sort of number. */
async function slopesApart() {
  await engine();
  return page.evaluate(async () => {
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
    Array.from(school.lesson(0));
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
}

/** Grows signs and words away from the page, and draws each as plain grey cells. */
async function grow() {
  await engine();
  const rule = [...(await readFile(here("../../src/lib/engine/tissue/alphabet.rule")))];
  return page.evaluate(
    async ({ rule, SIGNS, WORDS, STRANGE, WAYS }) => {
      const { teach } = window;
      const { fontFamily } = getComputedStyle(document.body);
      await document.fonts.load(`800 26px ${fontFamily}`);
      const cells = teach.createCells(teach.createGL(document.createElement("canvas")));
      cells.setRule(teach.unpack(Uint8Array.from(rule).buffer));
      const sheet = document.createElement("canvas");
      const g = sheet.getContext("2d");
      /** Eight pixels to a cell, ink on white, with some white around. */
      const picture = async (solid, { width, height }) => {
        [sheet.width, sheet.height] = [width, height];
        const grey = g.createImageData(width, height);
        solid.forEach((v, i) => {
          const at = (height - 1 - Math.floor(i / width)) * width + (i % width);
          grey.data.set([0, 0, 0, 255 * Math.min(1, Math.max(0, v))], 4 * at);
        });
        const small = await createImageBitmap(grey);
        [sheet.width, sheet.height] = [8 * width + 128, 8 * height + 128];
        g.fillStyle = "#fff";
        g.fillRect(0, 0, sheet.width, sheet.height);
        g.imageSmoothingQuality = "high";
        g.drawImage(small, 64, 64, 8 * width, 8 * height);
        return sheet.toDataURL().split(",")[1];
      };
      const look = async (dish, plan, steps) => {
        for (let i = 0; i < steps; i++) dish.step();
        const solid = await dish.solid();
        return { ...teach.judge(solid, plan), png: await picture(solid, plan) };
      };
      const alone = [];
      for (const sign of SIGNS) {
        const plan = teach.planWord(sign, fontFamily);
        const dish = cells.dish(plan);
        alone.push({ sign, ...(await look(dish, plan, 96)) });
        dish.release();
      }
      const words = [];
      for (const word of WORDS) {
        const plan = teach.planWord(word, fontFamily);
        const ink = [...plan.target.keys()].filter((i) => plan.target[i] > 0.5);
        const drawn = await picture(plan.target, plan);
        for (const told of WAYS) {
          const dish = cells.dish(plan, told);
          const grown = await look(dish, plan, 96);
          // The same three holes for every way, as large as the button of the lab makes them.
          const random = teach.mulberry32(7);
          for (let i = 0; i < 3; i++) {
            const at = ink[Math.floor(random() * ink.length)];
            dish.cut(at % plan.width, Math.floor(at / plan.width), 5);
          }
          const wound = await dish.miss();
          const healed = await look(dish, plan, 96);
          words.push({ word, told, drawn, grown, wound, healed });
          dish.release();
        }
      }
      const strange = [];
      for (const word of STRANGE) {
        await document.fonts.load(`800 26px ${fontFamily}`, word);
        const plan = teach.planWord(word, fontFamily);
        strange.push(await picture(plan.target, plan));
      }
      return { alone, words, strange };
    },
    { rule, SIGNS, WORDS, STRANGE, WAYS },
  );
}

/** Prints what grew away from the page. Gives how many things are not as they should be. */
async function growing() {
  const { alone, words, strange } = await grow();
  const off = alone.map((one) => one.off);
  console.log(
    `${alone.length} signs alone: median ${percent(median(off))} off, worst ${percent(Math.max(...off))}`,
  );
  alone.sort((a, b) => a.off - b.off);
  console.log(alone.map(({ sign, off }) => `${sign} ${percent(off)}`).join("  "));
  const wrong = alone.filter((one) => !one.right).map(({ sign }) => sign);
  console.log(`not that sign: ${wrong.join(" ") || "none"}`);

  const png = (one) => Buffer.from(one, "base64");
  // What the reader cannot read in the drawing, no growth can teach it.
  const drawn = read(strange.map(png)).map((text, i) => `${STRANGE[i]} ${text || "nothing"}`);
  console.log(`drawings of the signs the page teaches, as read: ${drawn.join(", ")}`);
  const texts = read(words.flatMap((one) => [one.drawn, one.grown.png, one.healed.png].map(png)));
  const rows = {};
  const sums = Object.fromEntries(WAYS.map((way) => [way, []]));
  words.forEach(({ word, told, grown, wound, healed }, i) => {
    const [drawn, first, last] = texts.slice(3 * i, 3 * i + 3);
    rows[word] ??= { "as drawn": drawn };
    rows[word][told] =
      `${percent(grown.off)} ${first || "nothing"}, healed ${percent(healed.off)} ${last || "nothing"}`;
    sums[told].push({ grown, wound, healed, first: first === word, last: last === word });
  });
  console.table(rows);
  const table = {};
  for (const [told, all] of Object.entries(sums))
    table[told] = {
      "off, median": percent(median(all.map((one) => one.grown.off))),
      "read as typed": `${all.filter((one) => one.first).length} of ${all.length}`,
      "after the cut": percent(median(all.map((one) => one.wound))),
      healed: percent(median(all.map((one) => one.healed.off))),
      "read after that": `${all.filter((one) => one.last).length} of ${all.length}`,
    };
  console.table(table);
  const missed = sums.genes.filter((one) => !one.first).length;
  return (median(off) > 0.1) + (Math.max(...off) > 0.25) + (missed > 1);
}

/** Types each word into the lab, and reads the stage. */
async function visit() {
  await page.goto(`${SITE}/labs/flicker-field#word=%20`);
  const field = page.getByRole("textbox", { name: "Word" });
  const said = page.locator(".stage [aria-live]");
  const rows = [];
  const pictures = [];
  // The readout lies over a corner of the stage, and has words of its own.
  const style = ".hud { visibility: hidden }";
  // What is taught takes minutes: its lines come as it goes.
  const asked = process.argv.slice(3);
  const known = asked.length ? asked.filter((word) => WORDS.includes(word)) : WORDS;
  const strange = asked.length ? asked.filter((word) => !WORDS.includes(word)) : STRANGE;
  for (const word of [...known, ...strange]) {
    await field.fill(" ");
    await said.filter({ hasText: "Type a word" }).waitFor();
    const began = Date.now();
    await field.fill(word);
    await said.filter({ hasText: /is grown|has not come out/ }).waitFor();
    // A word that came out badly goes to school in the same moment.
    await page.waitForTimeout(200);
    await said.filter({ hasText: /is grown|has not come out/ }).waitFor();
    const text = await said.innerText();
    const lessons = Number(/after (\d+) lessons/.exec(text)?.[1] ?? 0);
    pictures.push(await page.locator(".stage canvas").screenshot({ style }));
    console.log(`${word}: ${text}`);
    rows.push({
      word,
      grown: text.includes("is grown"),
      off: `${/([\d.]+)% off/.exec(text)[1]}%`,
      lessons,
      seconds: ((Date.now() - began) / 1000).toFixed(1),
    });
  }
  const texts = read(pictures);
  rows.forEach((row, i) => (row.read = texts[i] || "nothing"));
  console.table(rows);
  const typed = (words) =>
    rows.filter(({ word, read }) => words.includes(word) && read === word).length;
  console.log(
    `read as typed: ${typed(known)} of ${known.length} known words, ${typed(strange)} of ${strange.length} taught here`,
  );
  return known.length - typed(known) > 1;
}

let bad = 0;
if (!PART || PART === "slopes") {
  const slopes = await slopesApart();
  console.log(
    `slopes on the GPU and in float64: ${slopes.map((s) => s.toExponential(1)).join(", ")} apart`,
  );
  bad += slopes.some((s) => s > 2e-3);
}
if (!PART || PART === "words") bad += await growing();
if (!PART || PART === "page") bad += await visit();
await browser.close();
rmSync(folder, { recursive: true });
if (bad) process.exitCode = 1;
