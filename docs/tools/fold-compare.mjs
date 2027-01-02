/**
 * What the three ideas behind One Cut are worth, each against doing without it, with the page's own code:
 *
 *   · the layers of a folded word, read off the sheet, against a solver that knows nothing of sheets;
 *   · the way to the fold, with the folds that clasp most of the stack opened first, against all at once:
 *     how much paper goes through paper, and how much it gives;
 *   · the folds of an outline that is drawn freely: by the skeleton alone, against disks as a second way.
 *
 *   node docs/tools/fold-compare.mjs
 *
 * Every time is the median of three runs. No browser is needed.
 */
import { load } from "./bundle.mjs";
import { inItself } from "./crossings.mjs";

const WORDS = [
  "CUT",
  "FOLD",
  "HOUSE",
  "LIGHT",
  "GLASS",
  "PAPER",
  "WATER",
  "MATTER",
  "SIGNAL",
  "STAR",
];
/** Where the page gives up on a riddle too: dead ends times pairs. */
const WORK = 8e7;
const OUTLINES = 200;

const engine = await load([
  ...["fold/letters", "fold/corridors", "fold/creases", "fold/flat", "fold/layers"],
  ...["fold/stack", "fold/work", "fold/shape", "fold/search", "fold/motion", "random"],
]);

const median = (values) => [...values].sort((a, b) => a - b)[values.length >> 1];
const timed = (work) => {
  let result;
  const times = [0, 1, 2].map(() => {
    const start = performance.now();
    result = work();
    return performance.now() - start;
  });
  return { result, ms: Math.round(median(times)) };
};

/** The solver alone, until it has the layers or has done as much as the page would let it. */
const solve = (lying) => {
  const search = engine.layers(lying);
  let step = search.next();
  while (!step.done && step.value.conflicts * step.value.pairs < WORK) step = search.next();
  return step.done ? step.value.answer : "gives up";
};
for (const word of WORDS) {
  const [sheet] = engine.sheetsFor(word, "");
  const found = engine.survey(engine.linesOf(sheet));
  const [choice] = engine.choices(found);
  const creased = engine.creased(found.lines, choice.folded);
  const lying = engine.flat(creased);
  const read = timed(() => engine.heightsOf(found, choice, lying, creased));
  const right = read.result && engine.clashes(lying, read.result) === 0;
  const solved = timed(() => solve(lying));
  console.log(
    `${word}: ${lying.facets.length} facets, read ${right ? `in ${read.ms} ms` : "not at all"}, ` +
      `solver ${solved.result} in ${solved.ms} ms`,
  );
}

/** Paper in paper, as the mean length over all moments, in widths of the sheet. */
for (const word of WORDS) {
  let found = null;
  for (const sheet of engine.sheetsFor(word, "")) {
    const search = engine.fold(engine.survey(engine.linesOf(sheet)));
    let step = search.next();
    while (!step.done) step = search.next();
    if ((found = step.value)) break;
  }
  const { creased, flat, heights } = found;
  const [apart, together] = [undefined, 0].map((spread) => {
    const way = engine.motion(creased, flat, heights, spread);
    let step = way.next();
    while (!step.done) step = way.next();
    const lengths = inItself(creased, flat.facetOf, step.value);
    const mean = lengths.reduce((sum, v) => sum + v, 0) / lengths.length / creased.shape.width;
    return `${mean.toFixed(1)} widths in itself, gives ${(100 * step.value.stretch.whole).toFixed(1)} %`;
  });
  console.log(`${word}: opened from the outside ${apart}; all at once ${together}`);
}

/** Outlines with 5 to 12 corners, drawn by lot around the middle of the sheet. */
const random = engine.mulberry32(16);
const drawn = [];
while (drawn.length < OUTLINES) {
  const corners = 5 + Math.floor(8 * random());
  const loop = Array.from({ length: corners }, (_, i) => {
    const [angle, far] = [(2 * Math.PI * (i + 0.8 * random())) / corners, 2 + 8 * random()];
    return [Math.cos(angle), Math.sin(angle)].map((v) => Math.round(2 * (12 + far * v)) / 2);
  });
  const shape = { loops: [loop], width: 24, height: 24 };
  if (engine.areaOf(loop) > 0 && !engine.tight(shape, 0.8).length) drawn.push(shape);
}
const ways = { read: 0, solved: 0, packed: 0 };
for (const shape of drawn)
  for (const news of engine.folder(shape))
    if (news.type === "folded") {
      ways[news.sheet.facts.how] += 1;
      break;
    }
const alone = ways.read + ways.solved;
console.log(
  `${OUTLINES} outlines: ${alone} by the skeleton alone, ${alone + ways.packed} with disks`,
);
