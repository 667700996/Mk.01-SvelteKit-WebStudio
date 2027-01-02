/**
 * Where a letter touches itself. Gel is wet: it slides, and only pushes. Two letters never meet, as
 * each hangs in a plane of its own.
 */
import type { Body } from "./body";

/** One corner that is pushed, softly at first and then harder: along n, by `push`, and by `firm` more
 * for each millimetre further. */
interface Touch {
  corner: number;
  nx: number;
  ny: number;
  push: number;
  firm: number;
}

/** Skins keep so far apart, in millimetres. */
const GAP = 0.8;
/** What is deeper behind a skin than this is not in it by mistake, but on the other side. */
const DEEP = 9;
/** Nearer than this along the letter it is the same skin. */
const SAME = 30;

/** The rim of one floor as short lines: ax, ay, bx, by, with the gel on their left. */
export function fenceOf({ mesh, flat }: Body, now: Float64Array, floor: number): Float64Array {
  const from = 3 * floor * flat;
  return Float64Array.from(
    mesh.rim.flatMap(([a, middle, b]) =>
      [a, middle, middle, b].flatMap((p) => [now[from + 3 * p], now[from + 3 * p + 1]]),
    ),
  );
}

/** So far the gel goes on straight up into the clamp, at least, in millimetres. */
const NECK = 20;
/** The sides of what goes on into the clamp, as short lines: one at each end of all that is held. */
export function necksOf({ mesh: { points, rim } }: Body): Float64Array {
  const top = points.reduce((most, [, y]) => Math.max(most, y), -Infinity);
  const held = rim.filter((side) => side.every((p) => points[p][1] > top - 1e-6));
  const begins = held.map(([a]) => a);
  const stops = held.map(([, , b]) => b);
  const ends = [
    ...begins.filter((p) => !stops.includes(p)),
    ...stops.filter((p) => !begins.includes(p)),
  ];
  return Float64Array.from(
    ends.flatMap((p) => [points[p][0], points[p][1], points[p][0], points[p][1] + NECK]),
  );
}

/** Whether a line that closes on itself goes through itself anywhere. */
export function crossed(fence: Float64Array): boolean {
  const side = (a: number, b: number, c: number) =>
    (fence[b] - fence[a]) * (fence[c + 1] - fence[a + 1]) -
    (fence[b + 1] - fence[a + 1]) * (fence[c] - fence[a]);
  for (let i = 0; i < fence.length; i += 4)
    for (let j = 0; j < i; j += 4) {
      const [a, b, c, d] = [i, i + 2, j, j + 2];
      const joined = [a, b].some((p) =>
        [c, d].some((q) => fence[p] === fence[q] && fence[p + 1] === fence[q + 1]),
      );
      if (joined) continue;
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
    }
  return false;
}

/** All pushes on a letter, where it is now, floor by floor. `firm`: in N/mm for each corner. */
export function touches(body: Body, now: Float64Array, firm: number): Touch[] {
  const { mesh, flat, floors, wish } = body;
  const found: Touch[] = [];
  const ends = mesh.rim.flatMap(([a, middle, b]) => [a, middle, middle, b]);
  for (let floor = 0; floor < floors; floor++) {
    const from = floor * flat;
    const fence = fenceOf(body, now, floor);
    // The skin at a corner looks away from the gel: to the right of the way along the rim.
    const skins = mesh.rim.flatMap(([a, middle, b], k) => {
      const way = (at: number) => [fence[at + 2] - fence[at], fence[at + 3] - fence[at + 1]];
      const [first, second] = [way(8 * k), way(8 * k + 4)];
      return [
        { p: a, out: [first[1], -first[0]] },
        { p: middle, out: [first[1] + second[1], -first[0] - second[0]] },
        { p: b, out: [second[1], -second[0]] },
      ];
    });
    for (let s = 0; s < fence.length; s += 4) {
      const [ax, ay] = [fence[s], fence[s + 1]];
      const [dx, dy] = [fence[s + 2] - ax, fence[s + 3] - ay];
      const long = Math.hypot(dx, dy);
      const [nx, ny] = [dy / long, -dx / long];
      const [a, b] = [ends[s / 2], ends[s / 2 + 1]];
      for (const { p, out } of skins) {
        const at = 3 * (from + p);
        const [x, y] = [now[at] - ax, now[at + 1] - ay];
        const off = x * nx + y * ny;
        if (off > GAP || off < -DEEP) continue;
        const t = (x * dx + y * dy) / long ** 2;
        if (t < 0 || t > 1 || out[0] * nx + out[1] * ny > 0) continue;
        if (Math.hypot(wish[3 * p] - wish[3 * a], wish[3 * p + 1] - wish[3 * a + 1]) < SAME)
          continue;
        // Every corner is there twice, at the end of one line and the beginning of the next.
        const near = (GAP - off) / GAP;
        const push = (firm / 4) * GAP * near ** 2;
        const more = (firm / 2) * near;
        found.push({ corner: from + p, nx, ny, push, firm: more });
        for (const [q, share] of [
          [a, 1 - t],
          [b, t],
        ])
          found.push({
            corner: from + q,
            nx: -nx,
            ny: -ny,
            push: push * share,
            firm: more * share ** 2,
          });
      }
    }
  }
  return found;
}
