/** Ways in the plane, from a grain to its place, and where two of them cross. */
import type { Places } from "./pairs";

/** On which side of the line from a to b a point is: above nought for the one, below for the other. */
const side = (ax: number, ay: number, bx: number, by: number, x: number, y: number) =>
  (bx - ax) * (y - ay) - (by - ay) * (x - ax);

/** All pairs of ways that cross, each inside of the other one. Everybody is looked at with everybody. */
export function* crossed(
  from: Places,
  to: Places,
  pairs: Int32Array,
): Generator<[one: number, other: number]> {
  const count = pairs.length;
  const ends = Float64Array.from({ length: 4 * count }, (_, n) => {
    const i = n >> 2;
    return n & 2 ? to[2 * pairs[i] + (n & 1)] : from[2 * i + (n & 1)];
  });
  for (let i = 0; i < count; i++) {
    const [ax, ay, bx, by] = ends.subarray(4 * i, 4 * i + 4);
    const [left, right] = ax < bx ? [ax, bx] : [bx, ax];
    const [top, bottom] = ay < by ? [ay, by] : [by, ay];
    for (let j = i + 1; j < count; j++) {
      const [cx, dx] = [ends[4 * j], ends[4 * j + 2]];
      if ((cx < left && dx < left) || (cx > right && dx > right)) continue;
      const [cy, dy] = [ends[4 * j + 1], ends[4 * j + 3]];
      if ((cy < top && dy < top) || (cy > bottom && dy > bottom)) continue;
      if (side(ax, ay, bx, by, cx, cy) * side(ax, ay, bx, by, dx, dy) >= 0) continue;
      if (side(cx, cy, dx, dy, ax, ay) * side(cx, cy, dx, dy, bx, by) >= 0) continue;
      yield [i, j];
    }
  }
}
export function crossings(from: Places, to: Places, pairs: Int32Array): number {
  const all = crossed(from, to, pairs);
  let met = 0;
  while (!all.next().done) met++;
  return met;
}
