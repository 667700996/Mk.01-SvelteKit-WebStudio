/** Signs that are not made of strokes, such as a heart: the pen goes round inside their edge. */
import { loops } from "../ground/outline";
import type { Point } from "../ground/planar";
import { smooth, type Line } from "./lines";
import { spine } from "./web";

/** How far every pixel is from the nearest one that is set, near enough: steps of 3 and 4 thirds. */
export function awayFrom(set: Uint8Array, width: number): Float32Array {
  const away = Float32Array.from(set, (on) => (on ? 0 : 1e6));
  const pass = (i: number, way: 1 | -1) => {
    const beside = Math.min(away[i - way], away[i - way * width]) + 1;
    const corner = Math.min(away[i - way * (width - 1)], away[i - way * (width + 1)]) + 4 / 3;
    // Beyond the rim of the picture there is nothing, and nothing is less than that.
    if (beside < away[i]) away[i] = beside;
    if (corner < away[i]) away[i] = corner;
  };
  for (let i = 0; i < away.length; i++) pass(i, 1);
  for (let i = away.length - 1; i >= 0; i--) pass(i, -1);
  return away;
}

/** Ink farther than so many strokes' widths from the middle line is not of a stroke. */
const FAT = 1.15;
/** And a sign is no stroke if more than this share of it is so far away. */
const MOSTLY = 0.1;
/** How steep the edge of a shape that is drawn from distances is, in opacity for a pixel. */
const EDGE = 64;

/** Line by line the inner side of an edge: what a pen of this width has to follow to fill the rim. */
function rims(ink: Uint8Array, width: number, height: number, stroke: number): Line[] {
  const edge = loops(ink, width, height).flat();
  // Just inside the edge, its nearest point tells how far it is. Farther in, nobody asks.
  const inside = Uint8Array.from(ink, (opaque, i) => {
    if (!opaque) return 0;
    const [x, y] = [i % width, Math.floor(i / width)];
    let least = Infinity;
    for (const [u, v] of edge) least = Math.min(least, (u - x) ** 2 + (v - y) ** 2);
    const deep = opaque > 127 ? Math.sqrt(least) : -Math.sqrt(least);
    return Math.min(255, Math.max(0, 127.5 + EDGE * (deep - stroke / 2)));
  });
  return loops(inside, width, height)
    .filter((loop) => loop.length > 4 * stroke)
    .map((loop) => {
      const points = loop.map(([x, y]): Point => [x + 0.5, y + 0.5]);
      return smooth([...points, points[0]], Math.round(stroke / 4));
    });
}

/** Takes the signs that are no strokes out of the ink, and gives the lines round them. */
export function solids(ink: Uint8Array, width: number, height: number, stroke: number): Line[] {
  const shape = ink.map((opaque) => (opaque > 127 ? 1 : 0));
  const away = awayFrom(spine(shape, width, height), width);
  const around = [-width - 1, -width, 1 - width, -1, 1, width - 1, width, width + 1];
  const lines: Line[] = [];
  const seen = new Uint8Array(ink.length);
  ink.forEach((opaque, start) => {
    if (!opaque || seen[start]) return;
    const own = [start];
    seen[start] = 1;
    for (const i of own)
      for (const by of around)
        if (ink[i + by] && !seen[i + by]) {
          seen[i + by] = 1;
          own.push(i + by);
        }
    if (own.filter((i) => away[i] > FAT * stroke).length < MOSTLY * own.length) return;
    const alone = new Uint8Array(ink.length);
    for (const i of own) [alone[i], ink[i]] = [ink[i], 0];
    lines.push(...rims(alone, width, height, stroke));
  });
  return lines;
}
