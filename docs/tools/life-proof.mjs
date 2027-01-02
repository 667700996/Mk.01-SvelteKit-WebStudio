/**
 * Life in the Flicker Field lab: what the page finds, and whether the plain way would have done.
 *
 * In Node, with the modules the page is made of. For each word the same search three times over:
 * by the solver alone, by the plain search through all pasts, column by column, alone, and mixed as
 * the lab has it, the plain one where a pattern is narrow. It prints processor time, medians of
 * three runs, how many generations back each gets and how many cells are alive in the oldest. Every
 * line of pasts is run forwards again.
 *
 * Then every garden the lab can grow: a plain search written down here in a few lines, and the
 * solver's proof with the program that checks it, have to agree that nothing becomes it.
 *
 * At last the running lab itself, with the same words and more.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/life-proof.mjs         # in another
 *   SITE=http://localhost:5173 node docs/tools/life-proof.mjs page    # one part: ways, gardens, page
 *
 * It fails if a cell is wrong, if a garden is none, or if a word of the page has no past.
 */
import { chromium } from "@playwright/test";
import { load } from "./bundle.mjs";

const SITE = process.env.SITE ?? "http://localhost:4173";
const PART = process.argv[2];
const WORDS = ["LIGHT", "ALIVE", "HELLO", "MK.01", "2026", "QUARTZ", "BONES", "WHAT?"];
/** Signs that the lab has no drawing of its own for: a browser has to draw them. */
const OTHERS = ["빛", "שלום"];
const RUNS = 3;
/** Rows gone through column by column: none, as many as ever, and as many as the lab does. */
const WAYS = { solver: 0, plain: 11, lab: undefined };
const ms = (v) => `${Math.round(v).toLocaleString("en")} ms`;
const median = (all) => all.toSorted((a, b) => a - b)[all.length >> 1];
const alive = ({ cells }) => cells.reduce((sum, on) => sum + on, 0);
let wrong = 0;

const life = await load(["life/letters", "life/past", "life/columns", "life/rule", "life/eden"]);
/** Runs a search to its end, and says how much processor time it took. */
function timed(work) {
  const began = process.cpuUsage().user;
  let next = work.next();
  while (!next.done) next = work.next();
  return { value: next.value, took: (process.cpuUsage().user - began) / 1000 };
}

/** One word, so many generations back, one way. */
function search(word, far, narrow) {
  const sum = { took: 0, far: Infinity, oldest: 0 };
  life.plotsOf(life.sow(word, "", { x: 10, y: 10 })).forEach(({ goal }, k) => {
    const effort = 40_000 * Math.max(1, far - 3);
    const { value, took } = timed(life.past(goal, { far, effort, seed: 65 + k, narrow }));
    const { line } = value;
    for (let back = 1; back < line.length; back++) {
      const next = life.step(line[back]).cells;
      wrong += next.filter((on, i) => on !== line[back - 1].cells[i]).length;
    }
    sum.took += took;
    sum.far = Math.min(sum.far, line.length - 1);
    sum.oldest += alive(line.at(-1));
  });
  return sum;
}

function ways() {
  // Once before the clock counts: the first run of a program is the slowest.
  for (const narrow of Object.values(WAYS)) search("I", 2, narrow);
  for (const far of [1, 2, 3, 4]) {
    const rows = {};
    for (const word of WORDS) {
      rows[word] = {};
      const found = {};
      for (let run = 0; run < RUNS; run++)
        for (const [name, narrow] of Object.entries(WAYS))
          (found[name] ??= []).push(search(word, far, narrow));
      for (const [name, all] of Object.entries(found)) {
        const took = ms(median(all.map((one) => one.took)));
        rows[word][name] = `${took}, ${all[0].far} back, ${all[0].oldest} alive`;
      }
    }
    console.log(`${far} generation${far > 1 ? "s" : ""} back`);
    console.table(rows);
  }
  console.log(`${wrong} cells wrong when all of these have run forwards again`);
}

/**
 * The plain search: every pair of columns, two cells higher than the field, that some past of the
 * columns so far can end in. Whatever stands around the field is left open. None left: no past.
 */
function* plain({ width, height, cells }) {
  const rows = height + 2;
  let [from, to] = [0, 1].map(() => new Uint32Array(2 ** (2 * rows - 3)).fill(life.ANY));
  for (let x = 0; x < width; x++)
    for (let row = 0; row < rows; row++) {
      const wanted = (at) => (at > 0 && at <= height ? cells[(at - 1) * width + x] : life.EITHER);
      // The first two cells of a column settle nothing yet: the ends of a field are open.
      life.advance(from, to, rows, life.gate(rows, row, wanted), life.ANY);
      [from, to] = [to, from];
      if (from.every((ends) => !ends)) return x + 1;
    }
  yield;
  return 0;
}

function gardens() {
  const all = { growing: [], plain: [], solver: [], checking: [], steps: [], columns: [] };
  let none = 0;
  for (let seed = 0; seed < life.GARDENS; seed++) {
    let last;
    const grown = timed(
      (function* () {
        for (last of life.grow(seed)) yield;
      })(),
    );
    const field = life.fieldOf(last);
    const searched = timed(plain(field));
    const proof = timed(life.eden(field, 400_000));
    const checked = proof.value && timed(life.verify(proof.value));
    if (!searched.value || !checked?.value) none += 1;
    all.growing.push(grown.took);
    all.plain.push(searched.took);
    all.solver.push(proof.took);
    all.checking.push(checked?.took ?? 0);
    all.columns.push(field.width);
  }
  console.log(
    `${life.GARDENS} gardens, ${Math.min(...all.columns)} to ${Math.max(...all.columns)} columns wide; ${none} of them with a past or without a proof`,
  );
  for (const name of ["growing", "plain", "solver", "checking"])
    console.log(`  ${name}: ${ms(median(all[name]))}, at most ${ms(Math.max(...all[name]))}`);
  return none;
}

/** What the page says and shows for each word, and for a garden. */
async function visit() {
  const browser = await chromium.launch({
    channel: "chromium",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto(`${SITE}/labs/flicker-field#word=I&life`);
  const reading = (name) =>
    page.locator(".telemetry dl > div").filter({ hasText: name }).locator("dd").innerText();
  const says = (text) =>
    page.waitForFunction(
      (text) => document.querySelector(".stage [aria-live]")?.textContent.includes(text),
      text,
      { timeout: 180_000 },
    );
  // Whatever is typed before the page has come to life is lost.
  await says("becomes “I”");
  const rows = {};
  let bad = 0;
  for (const word of [...WORDS, ...OTHERS]) {
    await page.getByLabel("Word", { exact: true }).fill(word);
    await says(`becomes “${word}”`);
    rows[word] = {};
    for (const name of ["Generations back", "Alive in the word", "Alive in the oldest"])
      rows[word][name] = Number(await reading(name));
    rows[word].wrong = Number(await reading("Cells wrong"));
    for (const name of ["Dead ends", "Found in"]) rows[word][name] = await reading(name);
    if (rows[word].wrong || !rows[word]["Generations back"]) bad += 1;
  }
  console.table(rows);
  await page.goto(`${SITE}/labs/flicker-field#life=eden-3`);
  await says("Proven");
  const names = ["Size", "Alive", "Steps of the proof", "Checked", "Found in"];
  const [size, cells, steps, checked, took] = await Promise.all(names.map(reading));
  console.log(
    `garden 3: ${size}, ${cells} alive; a proof of ${steps} steps, ${checked} checked; ${took}`,
  );
  await browser.close();
  return bad;
}

let bad = 0;
if (!PART || PART === "ways") ways();
if (!PART || PART === "gardens") bad += gardens();
if (!PART || PART === "page") bad += await visit();
if (wrong || bad) process.exitCode = 1;
