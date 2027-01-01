/**
 * A drawing with a broad pen: lines on a grid, and the outline of what a pen of one width leaves on
 * them. The pen has square ends and sharp corners.
 *
 * It is not only a matter of looks. Inside a stroke of one width, the folds are the line itself. Every
 * ledge where a stroke gets wider or narrower would add folds of its own, and paper that gets in the
 * way of itself. Letters drawn like this can be folded much more often than those of a typeface.
 */
import { plan, type Point } from "../ground/planar";

/** A line from point to point: x, y, x, y, and so on. */
export type Stroke = readonly number[];

/** Half the width of the pen. */
export const PEN = 1.25;

/** The outline, with holes the other way round. Null if a corner is too tight for this pen. */
export function outlined(strokes: readonly Stroke[], half = PEN): Point[][] | null {
  const lines = parted(
    strokes.flatMap((stroke) =>
      Array.from({ length: stroke.length / 2 - 1 }, (_, i) => ({
        from: [stroke[2 * i], stroke[2 * i + 1]] as Point,
        to: [stroke[2 * i + 2], stroke[2 * i + 3]] as Point,
        kind: "pen",
      })),
    ),
  );
  // Lines that do not hang together are drawn one after the other.
  return hanging(lines).reduce<Point[][] | null>((loops, group) => {
    const { points, faces } = plan(group, ["pen"]);
    for (const face of faces) {
      const loop =
        loops &&
        beside(
          face.map((corner) => points[corner]),
          half,
        );
      if (!loop) return null;
      loops!.push(loop);
    }
    return loops;
  }, []);
}

/** The way around a field between lines, so far away from them, with the pen on its left. */
function beside(corners: readonly Point[], half: number): Point[] | null {
  const loop: Point[] = [];
  const n = corners.length;
  const ways = corners.map(([x, y], i): Point => {
    const [u, v] = corners[(i + 1) % n];
    const length = Math.hypot(u - x, v - y);
    return [(u - x) / length, (v - y) / length];
  });
  const from: number[] = [];
  corners.forEach(([x, y], i) => {
    const [[a, b], [c, d]] = [ways.at(i - 1)!, ways[i]];
    const [turn, ahead] = [a * d - b * c, a * c + b * d];
    if (Math.abs(turn) > 1e-9) {
      const back = ((1 - ahead) / turn) * half;
      loop.push([x - b * half - a * back, y + a * half - b * back]);
      from.push(i);
    } else if (ahead < 0) {
      // The end of a line: around it, and back on its other side.
      loop.push([x + (a - b) * half, y + (a + b) * half], [x + (a + b) * half, y + (b - a) * half]);
      from.push(-1, i);
    }
  });
  const fits = loop.every(([x, y], i) => {
    if (from[i] < 0) return true;
    const [u, v] = loop[(i + 1) % loop.length];
    const [a, b] = ways[from[i]];
    return (u - x) * a + (v - y) * b > 0.1;
  });
  // The field is on the left of its way around, and the pen has to be.
  return fits ? loop.reverse() : null;
}

/** Lines that cross are cut in two there. */
export function parted<L extends { from: Point; to: Point }>(lines: readonly L[]): L[] {
  const done: L[] = [];
  const left = [...lines];
  for (let line = left.pop(); line; line = left.pop()) {
    const [[a, b], [c, d]] = [line.from, line.to];
    let [cut, other] = [null as Point | null, -1];
    for (let i = 0; i < done.length && !cut; i++) {
      const [[p, q], [r, s]] = [done[i].from, done[i].to];
      const across = (c - a) * (s - q) - (d - b) * (r - p);
      if (Math.abs(across) < 1e-9) continue;
      const k = ((p - a) * (s - q) - (q - b) * (r - p)) / across;
      const l = ((p - a) * (d - b) - (q - b) * (c - a)) / across;
      if (Math.min(k, l) < 1e-6 || Math.max(k, l) > 1 - 1e-6) continue;
      [cut, other] = [[a + k * (c - a), b + k * (d - b)], i];
    }
    if (!cut) {
      done.push(line);
      continue;
    }
    const [crossed] = done.splice(other, 1);
    for (const one of [line, crossed]) left.push({ ...one, to: cut }, { ...one, from: cut });
  }
  return done;
}

/** Lines that touch, in groups. */
function hanging<L extends { from: Point; to: Point }>(lines: readonly L[]): L[][] {
  const groups: L[][] = [];
  const on = ([x, y]: Point, { from: [a, b], to: [c, d] }: L) =>
    Math.abs((c - a) * (y - b) - (d - b) * (x - a)) < 1e-9 &&
    (x - a) * (x - c) + (y - b) * (y - d) < 1e-9;
  const touch = (p: L, q: L) => on(p.from, q) || on(p.to, q) || on(q.from, p) || on(q.to, p);
  for (const line of lines) {
    const own = groups.filter((group) => group.some((one) => touch(one, line)));
    for (const group of own) groups.splice(groups.indexOf(group), 1);
    groups.push([...own.flat(), line]);
  }
  return groups;
}
