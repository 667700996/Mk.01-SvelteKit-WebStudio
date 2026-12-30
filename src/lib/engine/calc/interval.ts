/**
 * Bounds that hold for every input at once (Moore, "Interval Analysis", 1966).
 *
 * The tape is read with ranges in place of numbers: each step gives a range that
 * is sure to hold every value the step can take. Every end is pushed outwards by
 * more than the rounding error, so the bound survives floating point. Reading it
 * backwards bounds every slope the same way, and an input whose slope never
 * changes sign puts the extreme at one end of its range, with no search.
 *
 * What is left is split in half, and the halves bounded again: branch and bound.
 * The result is a proof. Outside [low, high] there is no answer to be found.
 */
import { answer, type Op, type Tape } from "./tape";

export type Range = readonly [low: number, high: number];

const ALL: Range = [-Infinity, Infinity];
const ZERO: Range = [0, 0];
const ONE: Range = [1, 1];
const EITHER: Range = [0, 1];

/** Two rounding errors, and the smallest number there is for the ends near nought. */
const SLACK = 2 ** -51;
const MOST = Number.MAX_VALUE;
const wide = (low: number, high: number): Range => [
  Number.isNaN(low) ? -Infinity : Math.min(low, MOST) - Math.abs(low) * SLACK - Number.MIN_VALUE,
  Number.isNaN(high) ? Infinity : Math.max(high, -MOST) + Math.abs(high) * SLACK + Number.MIN_VALUE,
];
/** For sin, exp and the rest, which the language only promises to approximate. */
const wider = (low: number, high: number): Range =>
  wide(low - Math.abs(low) * 1e-14, high + Math.abs(high) * 1e-14);

/** Nought times anything is nought: an endless end stands for "large", not for infinity. */
const times = (a: number, b: number) => (a === 0 || b === 0 ? 0 : a * b);
const hull = (xs: number[]): Range => [Math.min(...xs), Math.max(...xs)];

const add = (a: Range, b: Range): Range => wide(a[0] + b[0], a[1] + b[1]);
const neg = (a: Range): Range => [-a[1], -a[0]];
const mul = (a: Range, b: Range): Range =>
  wide(...hull([times(a[0], b[0]), times(a[0], b[1]), times(a[1], b[0]), times(a[1], b[1])]));
const crosses = (a: Range) => a[0] <= 0 && a[1] >= 0;
/** One over a range. If it only touches nought, it still has a sign. */
const over = (a: Range): Range => {
  if (a[0] > 0 || a[1] < 0) return wide(1 / a[1], 1 / a[0]);
  if (a[0] === 0 && a[1] > 0) return [wide(1 / a[1], 0)[0], Infinity];
  if (a[1] === 0 && a[0] < 0) return [-Infinity, wide(0, 1 / a[0])[1]];
  return ALL;
};
const div = (a: Range, b: Range): Range =>
  crosses(b)
    ? mul(a, over(b))
    : wide(...hull([a[0] / b[0], a[0] / b[1], a[1] / b[0], a[1] / b[1]]));
const fixed = (a: Range) => a[0] === a[1];
const union = (a: Range, b: Range): Range => [Math.min(a[0], b[0]), Math.max(a[1], b[1])];

/** Cosine over a range: ±1 wherever a turning point falls inside it. */
function wave(a: Range): Range {
  if (!(a[1] - a[0] < 2 * Math.PI) || Math.abs(a[0]) > 1e9 || Math.abs(a[1]) > 1e9) return [-1, 1];
  const ends = [Math.cos(a[0]), Math.cos(a[1])];
  // A hair early and late, so a turn on the very edge counts as inside.
  const turn = (phase: number) =>
    Math.floor((a[1] + 1e-6 - phase) / (2 * Math.PI)) >=
    Math.ceil((a[0] - 1e-6 - phase) / (2 * Math.PI));
  const [low, high] = wider(Math.min(...ends), Math.max(...ends));
  return [turn(Math.PI) ? -1 : Math.max(-1, low), turn(0) ? 1 : Math.min(1, high)];
}

function pow(a: Range, b: Range): Range {
  if (fixed(b) && Number.isInteger(b[0]) && a[0] <= 0) {
    const n = b[0];
    if (n < 0) return crosses(a) ? ALL : over(pow(a, [-n, -n]));
    const ends = wider(...hull([a[0] ** n, a[1] ** n]));
    return n % 2 === 0 && n > 0 && crosses(a) ? [0, ends[1]] : ends;
  }
  // x^y rises or falls steadily along each axis, so its extremes are at the corners.
  const [near, far] = BOUND.abs(a, a, a);
  const size = wider(...hull([near ** b[0], near ** b[1], far ** b[0], far ** b[1]]));
  // Below nought only whole powers have a value, odd ones and even ones: either sign.
  return a[0] >= 0 ? size : [-size[1], size[1]];
}

/**
 * Whether a remainder only climbs over the range. A remainder is exact, so if it ends higher than
 * it began, in less than one divisor, it has not started again on the way.
 */
const calm = (a: Range, b: Range) =>
  fixed(b) &&
  b[0] !== 0 &&
  (a[0] >= 0 || a[1] <= 0) &&
  a[1] - a[0] < Math.abs(b[0]) * (1 - 1e-9) &&
  a[0] % b[0] <= a[1] % b[0];

const truth = (sure: boolean, never: boolean): Range => (sure ? ONE : never ? ZERO : EITHER);
const undecided = (a: Range) => a[0] !== a[1];

const BOUND: Record<Op, (a: Range, b: Range, c: Range) => Range> = {
  input: () => ALL,
  const: () => ALL,
  add,
  sub: (a, b) => add(a, neg(b)),
  mul,
  div,
  mod: (a, b) => {
    if (calm(a, b)) return [a[0] % b[0], a[1] % b[0]];
    const size = Math.max(Math.abs(b[0]), Math.abs(b[1]));
    return [a[0] < 0 ? -size : 0, a[1] > 0 ? size : 0];
  },
  pow,
  neg,
  abs: (a) => [crosses(a) ? 0 : Math.min(...a.map(Math.abs)), Math.max(...a.map(Math.abs))],
  min: (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1])],
  max: (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1])],
  sqrt: (a) => {
    const [low, high] = wide(Math.sqrt(Math.max(0, a[0])), Math.sqrt(Math.max(0, a[1])));
    return [Math.max(0, low), high];
  },
  exp: (a) => {
    const [low, high] = wider(Math.exp(a[0]), Math.exp(a[1]));
    return [Math.max(0, low), high];
  },
  ln: (a) => wider(Math.log(Math.max(0, a[0])), Math.log(Math.max(0, a[1]))),
  log: (a) => wider(Math.log10(Math.max(0, a[0])), Math.log10(Math.max(0, a[1]))),
  sin: (a) => wave(add(a, neg(wide(Math.PI / 2, Math.PI / 2)))),
  cos: wave,
  floor: (a) => [Math.floor(a[0]), Math.floor(a[1])],
  ceil: (a) => [Math.ceil(a[0]), Math.ceil(a[1])],
  round: (a) => [Math.round(a[0]), Math.round(a[1])],
  le: (a, b) => truth(a[1] <= b[0], a[0] > b[1]),
  lt: (a, b) => truth(a[1] < b[0], a[0] >= b[1]),
  eq: (a, b) => truth(fixed(a) && fixed(b) && a[0] === b[0], a[1] < b[0] || b[1] < a[0]),
  both: (a, b) => [a[0] && b[0], a[1] && b[1]],
  either: (a, b) => [a[0] || b[0], a[1] || b[1]],
  flip: (a) => [1 - a[1], 1 - a[0]],
  pick: (test, a, b) => (test[0] ? a : test[1] ? union(a, b) : b),
  cell: (a) => a,
};

/** Whether a step may have no value somewhere in the box: then a slope proves nothing. */
const HOLES: Partial<Record<Op, (a: Range, b: Range) => boolean>> = {
  div: (_a, b) => crosses(b),
  mod: (_a, b) => crosses(b),
  sqrt: (a) => a[0] < 0,
  ln: (a) => a[0] <= 0,
  log: (a) => a[0] <= 0,
  pow: (a, b) => (a[0] <= 0 && !(fixed(b) && Number.isInteger(b[0]) && b[0] >= 0)) || a[1] < 0,
};

const UP: Range = [0, Infinity];
const DOWN: Range = [-Infinity, 0];

/** Bounds on every slope. A jump counts as endlessly steep, in the direction it goes. */
const STEEP: Partial<Record<Op, (a: Range, b: Range, v: Range, c: Range) => Range[]>> = {
  add: () => [ONE, ONE],
  sub: () => [ONE, neg(ONE)],
  mul: (a, b) => [b, a],
  div: (a, b) => [over(b), neg(div(a, mul(b, b)))],
  mod: (a, b) => (calm(a, b) ? [ONE, ALL] : [ALL, ALL]),
  pow: (a, b, v) => [
    fixed(b) && b[0] === 0 ? ZERO : mul(b, pow(a, add(b, neg(ONE)))),
    a[0] > 0 ? mul(v, BOUND.ln(a, a, a)) : ALL,
  ],
  neg: () => [neg(ONE)],
  abs: (a) => [a[0] >= 0 ? ONE : a[1] <= 0 ? neg(ONE) : [-1, 1]],
  min: (a, b) => (a[1] < b[0] ? [ONE, ZERO] : b[1] < a[0] ? [ZERO, ONE] : [EITHER, EITHER]),
  max: (a, b) => (a[0] > b[1] ? [ONE, ZERO] : b[0] > a[1] ? [ZERO, ONE] : [EITHER, EITHER]),
  sqrt: (_a, _b, v) => [v[0] > 0 ? div([0.5, 0.5], v) : UP],
  exp: (_a, _b, v) => [v],
  ln: (a) => [a[0] > 0 ? over(a) : UP],
  log: (a) => [a[0] > 0 ? div(wide(Math.LOG10E, Math.LOG10E), a) : UP],
  sin: (a) => [wave(a)],
  cos: (a) => [neg(BOUND.sin(a, a, a))],
  floor: (_a, _b, v) => [fixed(v) ? ZERO : UP],
  ceil: (_a, _b, v) => [fixed(v) ? ZERO : UP],
  round: (_a, _b, v) => [fixed(v) ? ZERO : UP],
  le: (_a, _b, v) => (undecided(v) ? [DOWN, UP] : [ZERO, ZERO]),
  lt: (_a, _b, v) => (undecided(v) ? [DOWN, UP] : [ZERO, ZERO]),
  eq: (_a, _b, v) => (undecided(v) ? [ALL, ALL] : [ZERO, ZERO]),
  both: () => [UP, UP],
  either: () => [UP, UP],
  flip: () => [DOWN],
  // Which branch is taken matters by as much as the two differ.
  pick: (test, a, _v, b) =>
    undecided(test)
      ? [add(a, neg(b)), EITHER, EITHER]
      : test[0]
        ? [ZERO, ONE, ZERO]
        : [ZERO, ZERO, ONE],
  cell: () => [ONE],
};

/** The range of every step over a box of inputs, and whether some of it may have no value. */
export function enclose(tape: Tape, box: readonly Range[]) {
  const v: Range[] = [];
  let holes = false;
  for (const { op, args, k } of tape.steps) {
    const [a, b, c] = [v[args[0]], v[args[1]], v[args[2]]];
    const range = op === "input" ? box[k] : op === "const" ? ([k, k] as const) : BOUND[op](a, b, c);
    if (HOLES[op]?.(a, b) || range[0] === -Infinity || range[1] === Infinity) holes = true;
    v.push(range);
  }
  return { v, holes };
}

/** Bounds on the slope against every input, over the whole box. */
export function encloseSlopes(tape: Tape, v: readonly Range[]): Range[] {
  const pull: Range[] = v.map(() => ZERO);
  pull[v.length - 1] = ONE;
  const slope: Range[] = tape.inputs.map(() => ZERO);
  for (let i = v.length - 1; i >= 0; i--) {
    const { op, args, k } = tape.steps[i];
    if (pull[i][0] === 0 && pull[i][1] === 0) continue;
    if (op === "input") slope[k] = add(slope[k], pull[i]);
    STEEP[op]?.(v[args[0]], v[args[1]], v[i], v[args[2]]).forEach((steep, n) => {
      pull[args[n]] = add(pull[args[n]], mul(pull[i], steep));
    });
  }
  return slope;
}

export interface Reach {
  /** Proven: no choice of inputs gives an answer below or above these. */
  low: number;
  high: number;
  /** Seen: these choices of inputs give these. */
  found: Range;
  at: [low: number[], high: number[]];
  /** Boxes bounded on the way. */
  boxes: number;
}

/** What is known beforehand of a question with conditions: which boxes break them, and how far others got. */
export interface Hint {
  ruledOut: (box: readonly Range[]) => boolean;
  found: Range;
  at: Reach["at"];
}

/** Everything the answer can be while every input stays within its range. */
export function reach(tape: Tape, box: readonly Range[], hint?: Hint, budget = 400): Reach {
  const top = climb(tape, box, 1, budget, hint);
  const bottom = climb(tape, box, -1, budget, hint);
  return {
    low: -bottom.bound,
    high: top.bound,
    found: hint ? hint.found : [-bottom.found, top.found],
    at: hint ? hint.at : [bottom.at, top.at],
    boxes: top.boxes + bottom.boxes,
  };
}

/** Branch and bound for the largest value of the answer (of its negative, with `sign` −1). */
function climb(tape: Tape, start: readonly Range[], sign: 1 | -1, budget: number, hint?: Hint) {
  const last = tape.steps.length - 1;
  const queue: { box: Range[]; bound: number; steep: Range[] }[] = [];
  let found = hint ? sign * hint.found[sign > 0 ? 1 : 0] : -Infinity;
  let settled = -Infinity;
  let boxes = 0;

  let at = start.map(([low]) => low);
  const look = (x: number[]) => {
    const value = sign * answer(tape, x);
    if (value > found) [found, at] = [value, x];
  };

  const file = (whole: Range[]) => {
    if (hint?.ruledOut(whole)) return;
    let box = whole;
    let steep: Range[] = [];
    let bound = Infinity;
    // Each input pinned to an end narrows the rest, which may pin another.
    for (let round = 0; round <= box.length; round++) {
      boxes++;
      const { v, holes } = enclose(tape, box);
      bound = Math.min(bound, sign > 0 ? v[last][1] : -v[last][0]);
      steep = encloseSlopes(tape, v);
      if (holes) break;
      let pinned = false;
      box = box.map((range, i) => {
        if (fixed(range)) return range;
        const [down, up] = sign > 0 ? steep[i] : neg(steep[i]);
        if (down < 0 && up > 0) return range;
        pinned = true;
        const end = range[down >= 0 ? 1 : 0];
        return [end, end];
      });
      if (!pinned) break;
    }
    // The end an input is pinned to may break a condition that the rest of the box keeps, so
    // with conditions the bound stands but the whole box is what gets halved.
    if (hint) return void queue.push({ box: whole, bound, steep });
    look(box.map(([low, high]) => (low + high) / 2));
    if (box.every(fixed)) settled = Math.max(settled, bound);
    else queue.push({ box, bound, steep });
  };

  if (!hint) {
    look(start.map(([low]) => low));
    look(start.map(([, high]) => high));
  }
  file([...start]);

  while (queue.length && boxes < budget) {
    let best = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].bound > queue[best].bound) best = i;
    const { box, bound, steep } = queue[best];
    // Within a thousandth of a value that was seen: near enough to stop.
    if (bound <= Math.max(found, settled) + 1e-3 * Math.abs(found)) break;
    queue.splice(best, 1);
    // Halve the input that the answer could move furthest along.
    let axis = 0;
    let furthest = -1;
    box.forEach((range, i) => {
      const reachable = Math.max(Math.abs(steep[i][0]), Math.abs(steep[i][1]));
      const far = Math.min(1e300, reachable) * (range[1] - range[0]);
      if (!fixed(range) && far > furthest) [axis, furthest] = [i, far];
    });
    const [low, high] = box[axis];
    const middle = (low + high) / 2;
    if (middle <= low || middle >= high) {
      settled = Math.max(settled, bound);
      continue;
    }
    file(box.with(axis, [low, middle]));
    file(box.with(axis, [middle, high]));
  }
  return { bound: Math.max(settled, found, ...queue.map((q) => q.bound)), found, at, boxes };
}
