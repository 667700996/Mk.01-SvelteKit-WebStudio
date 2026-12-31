/**
 * Teaches one rule a whole alphabet, with the same code the page teaches a word with, and writes
 * it to src/lib/engine/tissue/alphabet.rule: what Flicker Field begins from.
 *
 *   npm run build && npm run preview                     # in one terminal
 *   node docs/tools/teach-alphabet.mjs [lessons] [from]  # in another; hours, even on a fast GPU
 *
 * Every dish gets letters drawn by lot. With `from`, a file with a rule, it goes on from there.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { build } from "vite";

const LESSONS = Number(process.argv[2] ?? 20_000);
const OUT = process.env.OUT ?? "src/lib/engine/tissue/alphabet.rule";
const RATE = Number(process.env.RATE ?? 0.003);
const from = process.argv[3] && existsSync(process.argv[3]) ? readFileSync(process.argv[3]) : null;

const [{ output }] = await build({
  configFile: false,
  logLevel: "warn",
  build: {
    write: false,
    lib: { entry: "src/lib/engine/tissue/teach.ts", formats: ["iife"], name: "teach" },
  },
});

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
page.on("pageerror", (error) => console.error(error.message));
await page.exposeFunction("report", (line) => console.log(line));
await page.exposeFunction("save", (numbers) => writeFileSync(OUT, Uint8Array.from(numbers)));
// Any page of the site will do: what is needed of it is its type.
await page.goto("http://localhost:4173/labs");
await page.addScriptTag({ content: output[0].code });
await page.evaluate(
  async ({ LESSONS, RATE, from }) => {
    const { createGL, createCells, planWord, mulberry32, blankRule, pack, unpack, ALPHABET } =
      window.teach;
    const { fontFamily } = getComputedStyle(document.body);
    await document.fonts.load(`800 26px ${fontFamily}`);
    const cells = createCells(createGL(document.createElement("canvas")));
    const random = mulberry32(LESSONS);
    cells.setRule(from ? unpack(Uint8Array.from(from).buffer) : blankRule(random));

    // Letters it is bad at come up more often. Every so often an exam finds out which: each grows
    // alone, loses a side, and grows it again.
    let marks = [...ALPHABET].map(() => 1);
    const exam = async () => {
      const dishes = [...ALPHABET].map((letter) => {
        const plan = planWord(letter, fontFamily);
        return { plan, dish: cells.dish(plan) };
      });
      const grade = async () => {
        for (const { dish } of dishes) for (let i = 0; i < 96; i++) dish.step();
        const off = await Promise.all(dishes.map(({ dish }) => dish.miss()));
        return off.map((v) => (Number.isFinite(v) ? Math.min(1, v) : 1));
      };
      const grown = await grade();
      dishes.forEach(({ plan, dish }) => {
        const side = Math.floor(4 * random());
        const [x, y] = [
          [0.36, 0.5],
          [0.64, 0.5],
          [0.5, 0.26],
          [0.5, 0.74],
        ][side];
        dish.cut(x * plan.width, y * plan.height, 0.24 * plan.height);
      });
      const healed = await grade();
      for (const { dish } of dishes) dish.release();
      marks = grown.map((off, i) => (off + healed[i]) / 2);
      const middle = (of) => [...of].sort((a, b) => a - b)[of.length >> 1];
      return {
        grown: middle(grown),
        healed: middle(healed),
        worst: [...ALPHABET].map((letter, i) => [letter, marks[i]]).sort((a, b) => b[1] - a[1]),
      };
    };
    const letter = () => {
      let at = random() * marks.reduce((sum, off) => sum + off + 0.05, 0);
      return [...ALPHABET].find((_, i) => (at -= marks[i] + 0.05) <= 0) ?? "A";
    };
    const next = () => planWord(Array.from({ length: 3 }, letter).join(""), fontFamily, 72);
    const school = cells.school(next, random);
    let [sum, count] = [0, 0];
    const began = performance.now();
    for (let i = 1; i <= LESSONS; i++) {
      const done = i / LESSONS;
      const rate = RATE * Math.min(1, i / 100) * (done < 0.5 ? 1 : Math.max(0.03, 2 * (1 - done)));
      for (const _ of school.lesson(rate));
      if (i % 5 === 0) {
        sum += await school.miss();
        count++;
      }
      const results = i % 250 === 0 || i === LESSONS ? await exam() : null;
      if (results && (i % 500 === 0 || i === LESSONS)) {
        const each = ((performance.now() - began) / i).toFixed(0);
        const off = ((100 * sum) / count).toFixed(1);
        const [grown, healed] = [results.grown, results.healed].map((v) => (100 * v).toFixed(1));
        const worst = results.worst
          .slice(0, 5)
          .map(([sign, mark]) => `${sign} ${(100 * mark).toFixed(0)}`);
        await window.report(
          `${i} lessons, ${off}% off, ${each} ms each; exam ${grown}%, healed ${healed}%, worst ${worst.join(", ")}`,
        );
        await window.save([...new Uint8Array(pack(await cells.rule()))]);
        [sum, count] = [0, 0];
      }
    }
  },
  { LESSONS, RATE, from: from && [...from] },
);
await browser.close();
