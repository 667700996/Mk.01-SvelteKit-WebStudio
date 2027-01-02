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
import { bundle } from "./bundle.mjs";

const SITE = process.env.SITE ?? "http://localhost:4173";
const LESSONS = Number(process.argv[2] ?? 20_000);
const OUT = process.env.OUT ?? "src/lib/engine/tissue/alphabet.rule";
const RATE = Number(process.env.RATE ?? 0.003);
/** So much is added to the mark of a letter that is not that letter: an opening closed, a piece lost. */
const ASTRAY = 0.2;
/** Paper in the narrowest gaps counts this much more, twice what it does in the page: there is time. */
const CARE = 8;
const from = process.argv[3] && existsSync(process.argv[3]) ? readFileSync(process.argv[3]) : null;

const teach = await bundle(["tissue/teach"], "teach");

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
page.on("pageerror", (error) => console.error(error.message));
await page.exposeFunction("report", (line) => console.log(line));
await page.exposeFunction("save", (numbers) => writeFileSync(OUT, Uint8Array.from(numbers)));
// Any page of the site will do: what is needed of it is its type.
// Its scripts stay out: nothing but the lessons may use the GPU, or load the page again.
await page.route("**/*", (route) =>
  route.request().resourceType() === "script" ? route.abort() : route.continue(),
);
await page.goto(`${SITE}/labs`);
await page.addScriptTag({ content: teach });
await page.evaluate(
  async ({ LESSONS, RATE, ASTRAY, CARE, from }) => {
    const {
      createGL,
      createCells,
      planWord,
      careOf,
      judge,
      mulberry32,
      blankRule,
      pack,
      unpack,
      ALPHABET,
    } = window.teach;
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
        const all = [];
        for (const { dish, plan } of dishes) all.push(judge(await dish.solid(), plan));
        return all.map(({ off, right }) => ({
          off: Number.isFinite(off) ? Math.min(1, off) : 1,
          right,
        }));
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
      // A letter that came out as another one needs more than its error says.
      marks = grown.map(({ off, right }, i) => (off + healed[i].off) / 2 + (right ? 0 : ASTRAY));
      const middle = (of) => of.map(({ off }) => off).sort((a, b) => a - b)[of.length >> 1];
      return {
        grown: middle(grown),
        healed: middle(healed),
        astray: [...ALPHABET].filter((_, i) => !grown[i].right),
        worst: [...ALPHABET].map((letter, i) => [letter, marks[i]]).sort((a, b) => b[1] - a[1]),
      };
    };
    const letter = () => {
      let at = random() * marks.reduce((sum, off) => sum + off + 0.05, 0);
      return [...ALPHABET].find((_, i) => (at -= marks[i] + 0.05) <= 0) ?? "A";
    };
    const next = () => {
      const plan = planWord(Array.from({ length: 3 }, letter).join(""), fontFamily, 72);
      return { ...plan, care: careOf(plan.target, plan.width, plan.height, CARE) };
    };
    const school = cells.school(next, random);
    let [sum, count] = [0, 0];
    const began = performance.now();
    for (let i = 1; i <= LESSONS; i++) {
      const done = i / LESSONS;
      const rate = RATE * Math.min(1, i / 100) * (done < 0.5 ? 1 : Math.max(0.03, 2 * (1 - done)));
      Array.from(school.lesson(rate));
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
          `${i} lessons, ${off}% off, ${each} ms each; exam ${grown}%, healed ${healed}%, worst ${worst.join(", ")}; not that sign: ${results.astray.join(" ") || "none"}`,
        );
        await window.save([...new Uint8Array(pack(await cells.rule()))]);
        [sum, count] = [0, 0];
      }
    }
  },
  { LESSONS, RATE, ASTRAY, CARE, from: from && [...from] },
);
await browser.close();
