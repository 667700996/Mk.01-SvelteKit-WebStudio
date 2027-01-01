/**
 * Whether paper goes through paper, asked in another way than the search asks it. All that is taken from
 * the search is where the facets lie on the folded sheet, at what height, and what joins them. The sheet
 * is cut into strips, from each of its corners to the next. Within a strip no facet begins and no fold
 * ends: a facet is a band between two straight edges, at its height, and a fold is a line that joins two
 * of them. So two numbers at each side of the strip say all about it.
 */
import type { Point } from "../ground/planar";
import type { Flat } from "./flat";

/** The strips run in these directions. None is one that letters have. */
const TILTS = [0.37, 1.93];
/** Nearer than this is touching. */
const TOUCH = 1e-6;

export interface Strips {
  /** How many were looked at, and in how many of them paper goes through paper. */
  looked: number;
  torn: number;
}

/** Where a line passes the two sides of a strip. */
type Pass = readonly [number, number];
/** A line on the folded sheet, from where it begins across the strips to where it ends. */
interface Run {
  begins: number;
  ends: number;
  /** How far along the strips it begins, and how fast that changes. */
  along: number;
  slope: number;
  /** The height of an edge, or of the two facets that a fold joins. */
  low: number;
  high: number;
}

/** Every facet has a height of its own, from 0 up. */
export function strips({ facets, folds }: Flat, heights: ArrayLike<number>): Strips {
  const found: Strips = { looked: 0, torn: 0 };
  for (const tilt of TILTS) {
    const [c, s] = [Math.cos(tilt), Math.sin(tilt)];
    const runOf = (one: Point, other: Point, a: number, b: number): Run => {
      const [from, to] = [one, other]
        .map(([x, y]): Point => [c * x + s * y, c * y - s * x])
        .sort((p, q) => p[0] - q[0]);
      return {
        begins: from[0],
        ends: to[0],
        along: from[1],
        slope: (to[1] - from[1]) / (to[0] - from[0]),
        low: Math.min(heights[a], heights[b]),
        high: Math.max(heights[a], heights[b]),
      };
    };
    const edges = facets.flatMap(({ corners }, i) =>
      corners.map((corner, k) => runOf(corner, corners[(k + 1) % corners.length], i, i)),
    );
    const bows = folds.map(({ from, to, between: [a, b] }) => runOf(from, to, a, b));
    const places = edges.flatMap(({ begins, ends }) => [begins, ends]).sort((a, b) => a - b);
    const [edgesAt, bowsAt] = [walking(edges), walking(bows)];
    for (let i = 1; i < places.length; i++) {
      const [left, right] = [places[i - 1], places[i]];
      if (right - left < 2 * TOUCH) continue;
      const pass = ({ begins, along, slope }: Run): Pass => [
        along + slope * (left - begins),
        along + slope * (right - begins),
      ];
      const middle = (left + right) / 2;
      const lines = bowsAt(middle).map((bow) => ({ low: bow.low, high: bow.high, at: pass(bow) }));
      // By height, so that a fold need only ask those between the two that it joins.
      const sides = Array.from(facets, (): Pass[] => []);
      const above = Array.from(facets, (): typeof lines => []);
      for (const edge of edgesAt(middle)) sides[edge.low].push(pass(edge));
      for (const line of lines) above[line.low].push(line);
      found.looked += 1;
      const torn = lines.some(({ low, high, at }) => {
        for (let height = low + 1; height < high; height++) {
          if (sides[height].length && enters(at, sides[height])) return true;
          // Of two folds on one line, one lies inside the other, or they lie apart.
          for (const other of above[height])
            if (
              other.high > high &&
              Math.abs(at[0] - other.at[0]) < TOUCH &&
              Math.abs(at[1] - other.at[1]) < TOUCH
            )
              return true;
        }
        return false;
      });
      if (torn) found.torn += 1;
    }
  }
  return found;
}

/** Gives the lines that pass a place. The places have to come from left to right. */
function walking(runs: readonly Run[]) {
  const waiting = runs.toSorted((a, b) => b.begins - a.begins);
  let here: Run[] = [];
  return (place: number) => {
    here = here.filter(({ ends }) => ends > place);
    while (waiting.length && waiting.at(-1)!.begins < place) {
      const next = waiting.pop()!;
      if (next.ends > place) here.push(next);
    }
    return here;
  };
}

/**
 * Whether a line lies between two others anywhere in the strip. How far it is inside each of them changes
 * evenly on the way, so the best place is at a side, or where it is as far inside the one as the other.
 */
function enters(line: Pass, [one, other]: readonly Pass[]) {
  const [near, far] = one[0] + one[1] < other[0] + other[1] ? [one, other] : [other, one];
  const [a, b] = [line[0] - near[0], line[1] - near[1]];
  const [c, d] = [far[0] - line[0], far[1] - line[1]];
  const even = (c - a) / (b - a - (d - c));
  const deep = even > 0 && even < 1 ? a + even * (b - a) : -Infinity;
  return Math.max(Math.min(a, c), Math.min(b, d), deep) > TOUCH;
}
