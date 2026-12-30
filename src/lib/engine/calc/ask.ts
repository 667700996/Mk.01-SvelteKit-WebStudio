/**
 * A sheet asked backwards: say what an answer should be, and find the inputs.
 *
 * Many inputs would do, so the question needs a second half: change the numbers
 * as little as possible. "Little" is measured in shares of what each number was,
 * squared and summed. The answer is found by projecting onto the tangent of the
 * formulas, again and again (Gauss–Newton), and each projection stays inside the
 * inputs' ranges by solving its dual, which has one unknown per goal however many
 * inputs there are.
 */
import { slopes, type Tape } from "./tape";
import type { Range } from "./interval";

export interface Goal {
  tape: Tape;
  /** What the answer should be. */
  want: number;
  /** How far off it may be and still count, such as half of the last digit shown. */
  within: number;
  /** Has the last word, where being near is not enough. */
  met?: (x: readonly number[]) => boolean;
}

export interface Change {
  x: number[];
  /** Root of the summed squares of the changes, each a share of its input's size. */
  size: number;
}

/**
 * The least change from `start` that meets every goal, or null if none was found. That is not
 * a proof that there is none: interval.ts gives those.
 */
export function leastChange(
  goals: readonly Goal[],
  start: readonly number[],
  box: readonly Range[],
  sizes: readonly number[],
  starts = 12,
  seeds: readonly (readonly number[])[] = [],
): Change | null {
  // One step of u is the whole size of an input, so equal steps are equal shares.
  const low = box.map((range, i) => (range[0] - start[i]) / sizes[i]);
  const high = box.map((range, i) => (range[1] - start[i]) / sizes[i]);
  const at = (u: readonly number[]) =>
    u.map((step, i) => Math.min(box[i][1], Math.max(box[i][0], start[i] + step * sizes[i])));

  const measure = (u: readonly number[]) => {
    const x = at(u);
    let miss = 0;
    const rows = goals.map(({ tape, want, within }) => {
      const { value, slope } = slopes(tape, x);
      const off = want - value;
      miss = Math.max(miss, Number.isFinite(off) ? Math.abs(off) / within : Infinity);
      const row = Array.from(slope, (s, i) => (Number.isFinite(s) ? s * sizes[i] : 0));
      const length = Math.hypot(...row) || 1;
      const unit = row.map((r) => r / length);
      return { row: unit, aim: off / length + dot(unit, u) };
    });
    return { miss, rows };
  };

  const settle = (from: number[]): number[] | null => {
    let u = from;
    let here = measure(u);
    let stuck = 0;
    for (let round = 0; round < 60 && here.miss < Infinity; round++) {
      const next = project(here.rows, low, high);
      const step = Math.hypot(...next.map((v, i) => v - u[i]));
      if (here.miss <= 1e-3 && step < 1e-7) return u;
      // A full step, or a shorter one if that overshoots.
      let share = 1;
      let tried = next;
      let there = measure(tried);
      while (there.miss > Math.max(here.miss, 1e-3) && share > 1e-3) {
        share /= 2;
        tried = u.map((v, i) => v + share * (next[i] - v));
        there = measure(tried);
      }
      if (step * share < 1e-9 || there.miss > Math.max(here.miss, 1e-3)) break;
      // Goals that pull against each other bring it no closer, round after round.
      stuck = here.miss > 1 && there.miss > here.miss * 0.99 ? stuck + 1 : 0;
      if (stuck > 4) break;
      [u, here] = [tried, there];
    }
    return here.miss <= 1 ? u : null;
  };

  let best: number[] | null = null;
  // From where the inputs are, then from points spread over all they could be, then from the
  // seeds, which may stand on a step that no slope leads to.
  for (let n = 0; n < starts + seeds.length; n++) {
    const from =
      n === 0
        ? start.map(() => 0)
        : n < starts
          ? low.map((l, i) => l + ((n * SPREAD[i % SPREAD.length] + 0.5) % 1) * (high[i] - l))
          : seeds[n - starts].map((v, i) => (v - start[i]) / sizes[i]);
    const u = settle(from);
    if (u && (!best || Math.hypot(...u) < Math.hypot(...best) - 1e-9)) best = u;
  }
  return best && { x: at(best), size: Math.hypot(...best) };
}

/** Irrational steps, so that no two starting points line up. */
const SPREAD = [0.8566748838545029, 0.733891856627126, 0.6287067210378087, 0.5385972572236101];

const dot = (a: readonly number[], b: readonly number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

interface Row {
  row: number[];
  aim: number;
}

/**
 * The point nearest to nought with row · u = aim for every row and low ≤ u ≤ high.
 *
 * That point is always clamp(Σ λ·row): each input moves by its pull until it meets an end. The
 * λ that fits maximises a concave function, which Newton's method climbs.
 */
export function project(rows: readonly Row[], low: readonly number[], high: readonly number[]) {
  const pulled = (lambda: readonly number[]) =>
    low.map((_, i) => rows.reduce((s, { row }, j) => s + lambda[j] * row[i], 0));
  const clamp = (v: number, i: number) => Math.min(high[i], Math.max(low[i], v));
  const height = (lambda: readonly number[]) =>
    rows.reduce((s, { aim }, j) => s + lambda[j] * aim, 0) -
    pulled(lambda).reduce((s, v, i) => {
      const c = clamp(v, i);
      return s + c * v - (c * c) / 2;
    }, 0);

  let lambda = rows.map(() => 0);
  let top = height(lambda);
  for (let round = 0; round < 50; round++) {
    const pull = pulled(lambda);
    const u = pull.map(clamp);
    const gap = rows.map(({ row, aim }) => aim - dot(row, u));
    if (Math.max(...gap.map(Math.abs)) < 1e-12) break;
    // At an end counts as free: the next step may lead away from it.
    const free = pull.map((v, i) => v >= low[i] && v <= high[i]);
    const curve = rows.map((a, j) =>
      rows.map(
        (b, k) =>
          a.row.reduce((s, v, i) => (free[i] ? s + v * b.row[i] : s), 0) + (j === k ? 1e-13 : 0),
      ),
    );
    const step = solve(curve, gap);
    let share = 1;
    let next = lambda;
    let there = -Infinity;
    // The curve changes where an input meets an end, so a full step can go too far.
    while (share > 1e-12) {
      next = lambda.map((l, j) => l + share * step[j]);
      there = height(next);
      if (there > top) break;
      share /= 4;
    }
    if (!(there > top)) break;
    [lambda, top] = [next, there];
  }
  return pulled(lambda).map(clamp);
}

/** Gaussian elimination with pivoting: one row for each goal, so it is tiny. */
export function solve(a: number[][], b: number[]): number[] {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let pivot = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[pivot][c])) pivot = r;
    [m[c], m[pivot]] = [m[pivot], m[c]];
    for (let r = c + 1; r < n; r++) {
      const share = m[r][c] / m[c][c];
      for (let k = c; k <= n; k++) m[r][k] -= share * m[c][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--)
    x[r] = (m[r][n] - m[r].slice(r + 1, n).reduce((s, v, k) => s + v * x[r + 1 + k], 0)) / m[r][r];
  return x;
}

/** The same change in the fewest digits that still meet the goals. */
export function tidy(goals: readonly Goal[], start: readonly number[], x: readonly number[]) {
  const near = ({ tape, want, within, met }: Goal, short: number[]) =>
    Math.abs(slopes(tape, short).value - want) <= within && (!met || met(short));
  for (let digits = 2; digits < 12; digits++) {
    const short = x.map((v, i) =>
      Math.abs(v - start[i]) <= 1e-9 * Math.abs(start[i]) ? start[i] : +v.toPrecision(digits),
    );
    if (goals.every((goal) => near(goal, short))) return short;
  }
  return [...x];
}
