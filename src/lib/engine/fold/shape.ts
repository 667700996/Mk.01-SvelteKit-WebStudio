/**
 * What is to be cut out: closed loops of straight edges on a sheet of paper. Letters run
 * anticlockwise and their holes clockwise, so what falls out is always on the left.
 */
import type { Point } from "../ground/planar";

export interface Shape {
  loops: Point[][];
  /** The sheet, from the corner (0, 0). */
  width: number;
  height: number;
}

/** One edge of the outline, with the paper that falls out on its left. */
export interface Line {
  from: Point;
  to: Point;
  /** Along the edge, and across it to the left: both of length 1. */
  along: Point;
  across: Point;
  /** How far the line lies from the origin, measured across. */
  off: number;
  length: number;
}
export interface Side extends Line {
  /** The side that begins where this one ends, by its number. */
  next: number;
}

export function lineOf(from: Point, to: Point): Line {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const along: Point = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const across: Point = [-along[1], along[0]];
  return { from, to, along, across, off: across[0] * from[0] + across[1] * from[1], length };
}
export function sidesOf(loops: readonly Point[][]): Side[] {
  const sides: Side[] = [];
  for (const loop of loops) {
    const base = sides.length;
    loop.forEach((from, i) => {
      const next = (i + 1) % loop.length;
      sides.push({ ...lineOf(from, loop[next]), next: base + next });
    });
  }
  return sides;
}

/** The same outline without corners at which nothing turns. */
export const unbent = (shape: Shape): Shape => ({
  ...shape,
  loops: shape.loops.map((loop) => {
    const turns = sidesOf([loop]);
    return loop.filter((corner, i) => {
      const [before, after] = [turns.at(i - 1)!, turns[i]];
      const back = before.along[0] * after.along[0] + before.along[1] * after.along[1] < 0;
      return back || Math.abs(seenFrom(before, after.to)[1]) > 1e-9;
    });
  }),
});

/** Where a point is, seen from an edge: how far along it, and how far to its left. */
export const seenFrom = ({ from, along, across, off }: Line, [x, y]: Point): Point => [
  (x - from[0]) * along[0] + (y - from[1]) * along[1],
  x * across[0] + y * across[1] - off,
];

/** Whether a point is part of what falls out: a way out of it crosses the outline an odd number of times. */
export const isInside = ({ loops }: Pick<Shape, "loops">, [x, y]: Point) =>
  loops.reduce(
    (odd, loop) =>
      loop.reduce((is, [a, b], i) => {
        const [c, d] = loop[(i + 1) % loop.length];
        return b > y !== d > y && x < a + ((y - b) * (c - a)) / (d - b) ? !is : is;
      }, odd),
    false,
  );

export const areaOf = (loop: readonly Point[]) =>
  loop.reduce((sum, [x, y], i) => {
    const [u, v] = loop[(i + 1) % loop.length];
    return sum + (x * v - y * u) / 2;
  }, 0);

/** How near two pieces of line come to each other: 0 if they cross. */
export function apart(a: Point, b: Point, c: Point, d: Point) {
  const turn = (p: Point, q: Point, r: Point) =>
    Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) return 0;
  const away = ([x, y]: Point, [u, v]: Point, [s, t]: Point) => {
    const [dx, dy] = [s - u, t - v];
    const part = ((x - u) * dx + (y - v) * dy) / (dx * dx + dy * dy || 1);
    const k = Math.min(1, Math.max(0, part));
    return Math.hypot(x - u - k * dx, y - v - k * dy);
  };
  return Math.min(away(a, c, d), away(b, c, d), away(c, a, b), away(d, a, b));
}

/**
 * The edges that are too tight to be cut free: they cross another, or come nearer than this to a corner
 * that is not theirs, to the rim of the sheet, or to their own other end.
 */
export function tight({ loops, width, height }: Shape, near: number): Side[] {
  const sides = sidesOf(loops);
  return sides.filter(({ from, to, next }, i) => {
    const ends = [from, to].flat();
    if (ends.some((v, k) => v < near || v > (k % 2 ? height : width) - near)) return true;
    return sides.some((other, j) => {
      if (j === i) return false;
      // Of two edges that share a corner, only the far ends count.
      if (j === next)
        return (
          Math.min(apart(other.to, other.to, from, to), apart(from, from, to, other.to)) < near
        );
      if (other.next === i)
        return (
          Math.min(apart(other.from, other.from, from, to), apart(to, to, from, other.from)) < near
        );
      return apart(from, to, other.from, other.to) < near;
    });
  });
}
