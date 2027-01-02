/**
 * Does a word really grow out of its seeds? The page's own code finds them. Then this file, with nothing
 * of the engine, lets the reaction run again in double precision, and says how much of each letter stands
 * after 450 steps: from the seeds that were found, and from those that one would lay by rule, in the
 * middle of every piece. macOS Vision reads both words, and the seeds alone.
 *
 *   npm run preview                                  # in one terminal
 *   node docs/tools/reaction-proof.mjs [word ...]    # in another
 */
import { chromium } from "@playwright/test";
import { join } from "node:path";
import { bundle, load } from "./bundle.mjs";
import { alike, folderFor, savePgm, vision } from "./vision.mjs";

const WORDS =
  process.argv.length > 2
    ? process.argv.slice(2)
    : ["Mk.01", "Seeds", "Alive", "WAVE", "Quartz", "Turing", "산호", "봄물"];
/** The rates, the time and the size of a letter on the page. The rest is from the equations. */
const [FEED, KILL, TERM, LINE, FINE_LINE] = [0.068, 0.0626, 450, 58, 92];
const SEEN = 0.15;

/** Gray and Scott in double precision, as the README has it: food implicit, nine-point spread, step 2. */
function grown({ width, height }, seeds) {
  let [u, v] = [new Float64Array(width * height).fill(1), new Float64Array(width * height)];
  let [p, q] = [u.slice(), v.slice()];
  for (let y = 1; y < height - 1; y++)
    for (let x = 1; x < width - 1; x++) {
      // A seed is a line 1.4 cells to each side, with an edge 1.6 wide.
      let bare = 1;
      for (const [ax, ay, bx, by] of seeds) {
        const [dx, dy] = [bx - ax, by - ay];
        const along = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
        const part = Math.min(1, Math.max(0, along));
        const inside = (1.4 + 0.8 - Math.hypot(x - ax - part * dx, y - ay - part * dy)) / 1.6;
        const t = Math.min(1, Math.max(0, inside));
        bare *= 1 - t * t * (3 - 2 * t);
      }
      const i = y * width + x;
      v[i] = (1 - bare) / 2;
      u[i] = 1 - v[i];
    }
  const mean = (f, i) =>
    (f[i - 1] + f[i + 1] + f[i - width] + f[i + width]) / 5 +
    (f[i - width - 1] + f[i - width + 1] + f[i + width - 1] + f[i + width + 1]) / 20;
  const first = v.slice();
  for (let t = 0; t < TERM; t++) {
    for (let y = 1; y < height - 1; y++)
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        const eats = 2 * v[i] * v[i];
        p[i] = (mean(u, i) + 2 * FEED) / (1 + eats + 2 * FEED);
        q[i] = v[i] + (mean(v, i) - v[i]) / 2 + eats * p[i] - 2 * (FEED + KILL) * v[i];
      }
    [u, v, p, q] = [p, q, u, v];
  }
  return { first, last: v };
}
/** How much of both together is in both. */
function shared(one, other) {
  let [both, any] = [0, 0];
  one.forEach((a, i) => {
    both += a > SEEN && other[i] > SEEN;
    any += a > SEEN || other[i] > SEEN;
  });
  return any ? both / any : 1;
}

const { search, wantedOf, profileOf, byRule } = await load(["reaction/search"]);
const browser = await chromium.launch({ channel: "chromium" });
const page = await browser.newPage();
await page.goto("http://localhost:4173/labs/flicker-field");
await page.addScriptTag({ content: await bundle(["writer/drawing", "reaction/letters"], "parts") });
const folder = folderFor("reaction");
const percent = (v) => `${(100 * v).toFixed(1)}%`;
const mean = (all) => all.reduce((a, b) => a + b, 0) / all.length;
const recipe = { feed: FEED, kill: KILL };
const wanting = profileOf(recipe, TERM);
const sums = { found: [], rule: [], apart: 0, reads: [0, 0, 0] };

for (const word of WORDS) {
  const { letters, width, height } = await page.evaluate(
    async ([word, plain, fine]) => {
      const family = getComputedStyle(document.body).fontFamily;
      await document.fonts.load(`700 100px ${family}`, word);
      const drawing = globalThis.parts.drawn(word, family);
      const line = drawing.thick > 12 ? fine : plain;
      return globalThis.parts.lettersOf(drawing, (15 * drawing.thick) / line);
    },
    [word, LINE, FINE_LINE],
  );
  const sheets = ["seeds", "found", "rule"].map(() => ({
    width,
    height,
    ink: new Float32Array(width * height),
  }));
  const likes = letters.map((letter) => {
    const wanted = wantedOf(letter, wanting);
    let best;
    for (const one of search(letter, wanted, recipe, TERM)) best = one;
    const found = grown(letter, best.seeds);
    const rule = grown(letter, byRule(letter, TERM));
    sums.apart = found.last.reduce(
      (a, v, i) => Math.max(a, Math.abs(v - best.grown[i])),
      sums.apart,
    );
    [found.first, found.last, rule.last].forEach((field, k) =>
      field.forEach((v, i) => {
        const x = Math.round(letter.left) + (i % letter.width);
        const y = Math.round(letter.top) + Math.floor(i / letter.width);
        if (x >= 0 && y >= 0 && x < width && y < height)
          sheets[k].ink[y * width + x] = Math.max(sheets[k].ink[y * width + x], 3 * v);
      }),
    );
    return [shared(found.last, wanted), shared(rule.last, wanted)];
  });
  sums.found.push(...likes.map(([a]) => a));
  sums.rule.push(...likes.map(([, b]) => b));
  const files = ["seeds", "found", "rule"].map((kind, k) => {
    const path = join(folder, `${word}-${kind}.pgm`);
    savePgm(path, sheets[k], 4);
    return path;
  });
  const reads = vision(files, word);
  reads.forEach((text, k) => (sums.reads[k] += alike(text, word)));
  console.log(
    `${word.padEnd(8)} found ${percent(mean(likes.map(([a]) => a)))} (${likes.map(([a]) => percent(a)).join(" ")}), by rule ${percent(mean(likes.map(([, b]) => b)))}` +
      (reads[0] === null
        ? ""
        : `   Vision: seeds "${reads[0]}", found "${reads[1]}", by rule "${reads[2]}"`),
  );
}
await browser.close();
console.log(
  `all letters: found ${percent(mean(sums.found))}, by rule ${percent(mean(sums.rule))}; of ${WORDS.length} words Vision reads ${sums.reads[1]} found, ${sums.reads[2]} by rule, ${sums.reads[0]} from the seeds alone`,
);
console.log(`single precision against double, most in any cell: ${sums.apart.toExponential(1)}`);
console.log("pictures in", folder);
