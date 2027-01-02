/**
 * Measures the engine of Quantum Docs against the plain way to do each of its jobs, on documents of
 * growing size. Needs no browser and no server:
 *
 *   node docs/tools/document-proof.mjs
 *
 * A document here is the page of the lab, over and over, under one sum of all its answers. Times are
 * the median of RUNS, with both ways taking turns, so that a busy machine slows both alike.
 */
import { load } from "./bundle.mjs";

const RUNS = 7;
/** Above this many ms, three runs have to do. */
const LONG = 1000;
const PAGES = [1, 10, 100, 1000];

const { Sheet, compile, run, slopes, open, ask, spread } = await load([
  "calc/sheet",
  "calc/unroll",
  "calc/tape",
  "calc/question",
  "calc/ask",
]);

const INPUTS = [
  ["scripts", 0, 2000, 180],
  ["images", 0, 5000, 420],
  ["fonts", 0, 400, 60],
  ["bandwidth", 0.5, 100, 9],
  ["rtt", 5, 600, 150],
];
/** How many cells one cell of a sum reads. */
const WIDE = 10;

/** So many pages, each a little different, and a tree of sums above them. */
function documentOf(pages) {
  const cells = {};
  let row = [];
  for (let p = 0; p < pages; p++) {
    for (const [name, , , value] of INPUTS) cells[`${name}${p}`] = String(value + (p % 7));
    cells[`weight${p}`] = `scripts${p} + images${p} + fonts${p}`;
    cells[`handshake${p}`] = `rtt${p} * 3`;
    cells[`download${p}`] = `weight${p} * 8 / bandwidth${p}`;
    cells[`parse${p}`] = `scripts${p} * 1.2`;
    cells[`lcp${p}`] = `handshake${p} + download${p} + parse${p} * 0.4`;
    row.push(`lcp${p}`);
  }
  for (let level = 0; row.length > 1; level++)
    row = Array.from({ length: Math.ceil(row.length / WIDE) }, (_, i) => {
      const name = `sum${level}_${i}`;
      cells[name] = row.slice(i * WIDE, (i + 1) * WIDE).join(" + ");
      return name;
    });
  const inputs = Object.keys(cells).filter((name) =>
    /^(scripts|images|fonts|bandwidth|rtt)/.test(name),
  );
  return { cells, inputs, answer: row[0] };
}

const median = (xs) => xs.sort((a, b) => a - b)[xs.length >> 1];
const time = (job) => {
  const began = performance.now();
  job();
  return performance.now() - began;
};
/** The median ms of each job. Each is repeated until it is long enough for the clock. */
function race(...jobs) {
  const times = jobs.map((job) => Math.max(1, Math.ceil(2 / Math.max(1e-4, (job(), time(job))))));
  const all = jobs.map(() => []);
  const runs = Math.max(...jobs.map((job, i) => time(job) * times[i])) > LONG ? 3 : RUNS;
  for (let r = 0; r < runs; r++)
    jobs.forEach((job, i) =>
      all[i].push(
        time(() => {
          for (let n = 0; n < times[i]; n++) job();
        }) / times[i],
      ),
    );
  return all.map(median);
}
const ms = (v) => +v.toPrecision(3);

// One edit: only what depends on it, against everything ------------------------------
console.log("one input is edited");
console.table(
  PAGES.map((pages) => {
    const { cells, inputs } = documentOf(pages);
    const sheet = new Sheet(cells);
    const all = Object.fromEntries(inputs.map((name) => [name, cells[name]]));
    const [one, every] = race(
      () => sheet.set("rtt0", cells.rtt0),
      () => sheet.assign(all),
    );
    return {
      cells: sheet.cells.size,
      "recomputed, dependents": sheet.set("rtt0", cells.rtt0).order.length,
      "recomputed, all": sheet.assign(all).order.length,
      "ms, dependents": ms(one),
      "ms, all": ms(every),
      "times faster": Math.round(every / one),
    };
  }),
);

// The slope against every input: one sweep backwards, against a nudge of each -------------
console.log("the slope of the sum against every input");
console.table(
  PAGES.map((pages) => {
    const { cells, inputs, answer } = documentOf(pages);
    const sheet = new Sheet(cells);
    const tape = compile(sheet, answer, inputs);
    const x = inputs.map((name) => sheet.get(name));
    const last = tape.steps.length - 1;
    const nudged = () => {
      const here = run(tape, x)[last];
      return x.map((v, i) => {
        // The step that balances the error of the slope and the error of the rounding.
        const step = Math.sqrt(Number.EPSILON) * Math.abs(v);
        const moved = x.with(i, v + step);
        return (run(tape, moved)[last] - here) / (moved[i] - v);
      });
    };
    const exact = slopes(tape, x).slope;
    const off = Math.max(...nudged().map((v, i) => Math.abs(v / exact[i] - 1)));
    const [back, nudges] = race(() => slopes(tape, x), nudged);
    return {
      inputs: inputs.length,
      "ms, backwards": ms(back),
      "ms, nudges": ms(nudges),
      "times faster": Math.round(nudges / back),
      "readings of the document": `1 and back / ${inputs.length + 1}`,
      "largest error of a nudge": off.toExponential(1),
    };
  }),
);

// The least change, against a search, and against one input alone -----------------------
/** Summed squares of the shares that the inputs have changed by, under a root. */
const sizeOf = (x, start) => Math.hypot(...x.map((v, i) => v / start[i] - 1));
/** How near a search by trial has to come, as a share of what was asked. */
const NEAR = 0.01;

/** The least change among these points that comes near. */
function best(points, tape, start, want) {
  const last = tape.steps.length - 1;
  let least = Infinity;
  for (const x of points)
    if (Math.abs(run(tape, x)[last] - want) <= NEAR * want)
      least = Math.min(least, sizeOf(x, start));
  return least;
}
/** A grid over all that the inputs can be. */
function* grid(box, steps) {
  const count = steps ** box.length;
  for (let n = 0; n < count; n++) {
    let rest = n;
    yield box.map(([low, high]) => {
      const at = rest % steps;
      rest = (rest - at) / steps;
      return low + ((high - low) * at) / (steps - 1);
    });
  }
}
/** As many points spread evenly, each input anywhere from nought to twice what it was. */
function* around(start, box, count) {
  const steps = spread(1, start.length)[0].map((share) => share - 0.5);
  for (let n = 1; n <= count; n++)
    yield start.map((v, i) => {
      const share = (((0.5 + n * steps[i]) % 1) + 1) % 1;
      return Math.min(box[i][1], Math.max(box[i][0], 2 * share * v));
    });
}
/** The least change that one input can manage alone. */
function alone(tape, start, box, want) {
  const last = tape.steps.length - 1;
  let least = Infinity;
  start.forEach((v, i) => {
    const miss = (to) => run(tape, start.with(i, to))[last] - want;
    for (const end of box[i]) {
      let [near, far] = [v, end];
      if (miss(near) * miss(far) > 0) continue;
      for (let n = 0; n < 60; n++) {
        const middle = (near + far) / 2;
        if (miss(near) * miss(middle) <= 0) far = middle;
        else near = middle;
      }
      least = Math.min(least, sizeOf(start.with(i, far), start));
    }
  });
  return least;
}

const STEPS = 15;
const share = (v) => (Number.isFinite(v) ? `${(100 * v).toFixed(1)}%` : "none");
console.log(
  `the least change for an answer (${STEPS ** 5} points of a grid, or as many spread around the start, within ${NEAR * 100}% of it)`,
);
const rows = [];
for (const [pages, goals] of [
  [1, [0.5, 0.7, 1.5, 3]],
  [2, [0.7]],
  [4, [0.7]],
  [10, [0.7]],
]) {
  const { cells, inputs, answer } = documentOf(pages);
  const sheet = new Sheet(cells);
  const limits = inputs.map((name, i) => ({ name, min: INPUTS[i % 5][1], max: INPUTS[i % 5][2] }));
  const question = open(sheet, answer, limits);
  const { tape, start, box } = question;
  for (const goal of goals) {
    const want = sheet.get(answer) * goal;
    let reply;
    const took = median(
      Array.from({ length: RUNS }, () =>
        time(() => (reply = ask(sheet, question, want, want * 1e-4))),
      ),
    );
    const found = inputs.map((name) => Number(reply[name]));
    const row = {
      inputs: inputs.length,
      goal: `× ${goal}`,
      asked: share(sizeOf(found, start)),
      ms: ms(took),
    };
    row["one input"] = share(alone(tape, start, box, want));
    let least;
    row["spread ms"] = ms(
      time(() => (least = best(around(start, box, STEPS ** 5), tape, start, want))),
    );
    row.spread = share(least);
    if (inputs.length === 5) {
      row["grid ms"] = ms(time(() => (least = best(grid(box, STEPS), tape, start, want))));
      row.grid = share(least);
    } else row.grid = `${STEPS}^${inputs.length} points`;
    rows.push(row);
  }
}
console.table(rows);
