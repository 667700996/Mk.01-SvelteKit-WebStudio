/**
 * Which part of the folded sheet lies on which. Paper does not pass through paper, and that is all
 * there is to say about it:
 *
 *   · where a facet lies across a fold, it is above both sides of the fold or below both;
 *   · two folds that lie on each other lie side by side or one inside the other;
 *   · nothing lies above itself, by whatever detour.
 *
 * To find such an order is as hard as any riddle of yes and no (Bern and Hayes, 1996), so a solver of
 * riddles gets it. The first rule says that two answers are the same one. It is used up before the
 * search begins: a word has a hundred thousand pairs of facets, and some thousand answers are left.
 * The third would take millions of clauses. The solver is only told of the circles it walks into.
 */
import { createSolver, not } from "../ground/logic";
import type { Point } from "../ground/planar";
import type { Facet, Flat, Fold } from "./flat";

export type Verdict =
  /** The height of every facet in the stack: 0 is the lowest. */
  | { answer: "yes"; heights: Int32Array }
  /** Proven: there is no such order. */
  | { answer: "no" }
  /** Neither was found in the time there was. */
  | { answer: "open" };

export interface Riddle {
  /** Pairs of facets that lie on each other somewhere. */
  pairs: number;
  conflicts: number;
}

/** Nearer than this is touching, not crossing. */
const TOUCH = 1e-6;

/** From left to right, and from bottom to top. */
type Box = readonly [number, number, number, number];
const boxOf = (points: readonly Point[]): Box => {
  const box: [number, number, number, number] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const [x, y] of points) {
    if (x < box[0]) box[0] = x;
    if (x > box[1]) box[1] = x;
    if (y < box[2]) box[2] = y;
    if (y > box[3]) box[3] = y;
  }
  return box;
};
const near = (a: Box, b: Box) =>
  a[0] <= b[1] + TOUCH && b[0] <= a[1] + TOUCH && a[2] <= b[3] + TOUCH && b[2] <= a[3] + TOUCH;

/** For every facet, those that lie on it or under it somewhere. */
export function meeting(facets: readonly Facet[]): number[][] {
  const boxes = facets.map(({ corners }) => boxOf(corners));
  const lists: number[][] = facets.map(() => []);
  facets.forEach(({ corners }, i) => {
    for (let j = i + 1; j < facets.length; j++) {
      if (!near(boxes[i], boxes[j]) || !overlap(corners, facets[j].corners)) continue;
      lists[i].push(j);
      lists[j].push(i);
    }
  });
  return lists;
}

/** Whether two convex areas have more than an edge in common: no line parts them. */
function overlap(a: readonly Point[], b: readonly Point[]) {
  const isBetween = (p: readonly Point[], q: readonly Point[]) =>
    p.some(([x, y], i) => {
      const [u, v] = p[(i + 1) % p.length];
      const length = Math.hypot(u - x, v - y);
      return q.every(([s, t]) => (u - x) * (t - y) - (v - y) * (s - x) < TOUCH * length);
    });
  return !isBetween(a, b) && !isBetween(b, a);
}

/** Whether a line runs through the inside of a convex area, and not only along its edge. */
export function crosses(area: readonly Point[], from: Point, to: Point) {
  let [first, last] = [0, 1];
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  for (let i = 0; i < area.length; i++) {
    const [[x, y], [u, v]] = [area[i], area[(i + 1) % area.length]];
    const side = Math.hypot(u - x, v - y);
    const inside = ([s, t]: Point) => ((u - x) * (t - y) - (v - y) * (s - x)) / side - TOUCH;
    const [a, b] = [inside(from), inside(to)];
    if (a <= 0 && b <= 0) return false;
    if (a < 0) first = Math.max(first, a / (a - b));
    if (b < 0) last = Math.min(last, a / (a - b));
  }
  return (last - first) * length > TOUCH;
}

/** Pairs of folds that lie on each other for more than a point, and join four different facets. */
export function* nested(folds: readonly Fold[]): Generator<[Fold, Fold]> {
  for (let i = 0; i < folds.length; i++) {
    const { from, to, between } = folds[i];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [dx, dy] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
    for (let j = 0; j < i; j++) {
      const other = folds[j];
      const [a, b] = [other.from, other.to].map(([x, y]) => [
        (x - from[0]) * dx + (y - from[1]) * dy,
        (x - from[0]) * dy - (y - from[1]) * dx,
      ]);
      if (Math.abs(a[1]) > TOUCH || Math.abs(b[1]) > TOUCH) continue;
      const shared = Math.min(length, Math.max(a[0], b[0])) - Math.max(0, Math.min(a[0], b[0]));
      if (shared < TOUCH || between.some((facet) => other.between.includes(facet))) continue;
      yield [folds[i], other];
    }
  }
}

/**
 * Whether paper goes through paper with the facets at these heights: how often a facet lies between the
 * two sides of a fold that it lies across, or a fold is caught in another. None is a proof.
 */
export function clashes({ facets, folds }: Flat, heights: ArrayLike<number>): number {
  const boxes = facets.map(({ corners }) => boxOf(corners));
  let count = 0;
  for (const {
    between: [f, g],
    from,
    to,
  } of folds) {
    const box = boxOf([from, to]);
    const [low, high] = [Math.min(heights[f], heights[g]), Math.max(heights[f], heights[g])];
    facets.forEach(({ corners }, other) => {
      if (heights[other] <= low || heights[other] >= high || !near(boxes[other], box)) return;
      if (crosses(corners, from, to)) count += 1;
    });
  }
  for (const [{ between: a }, { between: b }] of nested(folds)) {
    const [low, high] = [
      Math.min(heights[a[0]], heights[a[1]]),
      Math.max(heights[a[0]], heights[a[1]]),
    ];
    const [first, second] = b.map((facet) => heights[facet] > low && heights[facet] < high);
    if (first !== second) count += 1;
  }
  return count;
}

/** Orders were found for up to 81,000 pairs. A sheet with many times that takes a minute, and says no. */
const MOST_PAIRS = 250_000;

/** Looks for an order, for so many conflicts at most, and says from time to time how far it is. */
export function* layers(
  { facets, folds }: Flat,
  effort = 60_000,
): Generator<Riddle, Verdict & { riddle: Riddle }> {
  const n = facets.length;
  const riddle: Riddle = { pairs: 0, conflicts: 0 };

  const boxes = facets.map(({ corners }) => boxOf(corners));
  // One question for each pair that meets: is the first above the second?
  const neighbours = meeting(facets);
  const met = new Uint8Array(n * n);
  neighbours.forEach((list, i) => {
    for (const j of list) met[i * n + j] = 1;
    riddle.pairs += list.length / 2;
  });
  if (riddle.pairs > MOST_PAIRS) return { answer: "open", riddle };

  // Literals of pairs. Each points to one that it always agrees with, and in the end to itself.
  const same = Int32Array.from({ length: n * n }, (_, i) => 2 * i);
  const root = (literal: number) => {
    let [pair, flips] = [literal >> 1, literal & 1];
    while (same[pair] >> 1 !== pair) [pair, flips] = [same[pair] >> 1, flips ^ (same[pair] & 1)];
    return 2 * pair + flips;
  };
  const above = (i: number, j: number) => (i < j ? 2 * (i * n + j) : 2 * (j * n + i) + 1);
  for (const { between, from, to } of folds) {
    const [f, g] = between;
    const box = boxOf([from, to]);
    for (const other of neighbours[f]) {
      if (other === g || !near(boxes[other], box)) continue;
      if (!crosses(facets[other].corners, from, to)) continue;
      const [a, b] = [root(above(f, other)), root(above(g, other))];
      if (a === not(b)) return { answer: "no", riddle };
      if (a !== b) same[a >> 1] = b ^ (a & 1);
    }
  }

  const names = new Map<number, number>();
  const literal = (i: number, j: number) => {
    const found = root(above(i, j));
    const name = names.get(found >> 1) ?? names.size;
    names.set(found >> 1, name);
    return 2 * name + (found & 1);
  };
  const clauses: number[][] = [];
  /** Not all of these at once. */
  const forbid = (...all: number[]) => {
    const some = new Set(all);
    // It cannot happen anyway if one of them is another's opposite.
    if (![...some].some((one) => some.has(not(one)))) clauses.push([...some].map(not));
  };
  for (const [{ between: a }, { between: b }] of nested(folds))
    for (const [f, g] of [a, a.toReversed()])
      for (const [h, k] of [b, b.toReversed()]) {
        forbid(literal(f, h), literal(h, g), literal(g, k));
        forbid(literal(h, f), literal(f, k), literal(k, g));
      }
  const lists = facets.map((_, i) => neighbours[i].map((j) => ({ j, above: literal(i, j) })));

  const solver = createSolver(names.size);
  const told = new Set<string>();
  const tell = () => {
    for (const clause of clauses.splice(0)) {
      const key = clause.sort((a, b) => a - b).join();
      if (told.has(key)) continue;
      told.add(key);
      solver.add(clause);
    }
  };
  tell();
  for (;;) {
    const answer = solver.search(500);
    riddle.conflicts = solver.conflicts;
    if (answer === "no") return { answer, riddle };
    if (answer === "open") {
      if (solver.conflicts > effort) return { answer, riddle };
      yield riddle;
      continue;
    }
    const isTrue = (one: number) => (solver.values[one >> 1] ^ (one & 1)) === 1;
    const below = lists.map((list) => list.filter(({ above: a }) => isTrue(a)).map(({ j }) => j));
    const heights = ordered(below);
    if (heights) return { answer: "yes", heights, riddle };
    for (const circle of circles(below, met))
      forbid(...circle.map((one, k) => literal(one, circle[(k + 1) % circle.length])));
    tell();
    yield riddle;
  }
}

/** Heights, if nothing lies above itself (Kahn, 1962). */
export function ordered(below: readonly number[][]): Int32Array | null {
  const over = new Int32Array(below.length);
  for (const list of below) for (const one of list) over[one] += 1;
  const heights = new Int32Array(below.length);
  const free = below.flatMap((_, i) => (over[i] ? [] : [i]));
  let height = below.length;
  for (let one = free.pop(); one !== undefined; one = free.pop()) {
    heights[one] = --height;
    for (const next of below[one]) if (!--over[next]) free.push(next);
  }
  return height ? null : heights;
}

/** Enough circles at a time to be worth a search. */
const AT_ONCE = 3000;

/** Short ways from something back to itself: of three where there are some, or else any. */
function* circles(below: readonly number[][], met: Uint8Array): Generator<number[]> {
  const n = below.length;
  const under = below.map((list) => {
    const flags = new Uint8Array(n);
    for (const one of list) flags[one] = 1;
    return flags;
  });
  let found = 0;
  for (let i = 0; i < n; i++)
    for (const j of below[i])
      if (j > i)
        for (const k of below[j])
          if (k > i && met[k * n + i] && under[k][i]) {
            yield [i, j, k];
            if (++found >= AT_ONCE) return;
          }
  if (found) return;
  // None of three: walk down until a place comes again.
  const state = new Uint8Array(n);
  for (let first = 0; first < n; first++) {
    if (state[first]) continue;
    const way = [{ at: first, next: 0 }];
    state[first] = 1;
    while (way.length) {
      const step = way.at(-1)!;
      const next = below[step.at][step.next++];
      if (next === undefined) {
        state[step.at] = 2;
        way.pop();
      } else if (state[next] === 1) {
        yield way.slice(way.findIndex(({ at }) => at === next)).map(({ at }) => at);
        if (++found >= AT_ONCE) return;
      } else if (!state[next]) {
        state[next] = 1;
        way.push({ at: next, next: 0 });
      }
    }
  }
}
