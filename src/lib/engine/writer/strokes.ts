/** How a word is written: lines in the middle of its strokes, and one way along them all. */
import { extentOf, far, type Line } from "./lines";
import { straightened } from "./middle";
import { route } from "./route";
import { awayFrom, solids } from "./solids";
import { parts, spine, trace } from "./web";
import type { Point } from "../ground/planar";

/** Side shoots shorter than so many strokes' widths come from the corners of a stroke, not from a hand. */
const STUB = 1.15;

/** About how wide most strokes are: twice as far as from their middle line to the nearest edge. */
function roughly(ink: Uint8Array, width: number, height: number): number {
  const shape = ink.map((opaque) => (opaque > 127 ? 1 : 0));
  const middle = spine(shape, width, height);
  const away = awayFrom(
    shape.map((on) => 1 - on),
    width,
  );
  const halves = away.filter((_, i) => middle[i]).sort();
  // From the middle of a pixel in the line to the middle of one outside is half a pixel too far.
  return halves.length ? Math.max(1, 2 * halves[halves.length >> 1] - 1) : 1;
}

interface Written {
  lines: Line[];
  /** How much of them is gone over twice, and how wide most strokes are, in pixels. */
  twice: number;
  stroke: number;
}

/** The whole word as lines, from left to right. `ink` says how opaque every pixel is, up to 255.
 * `type` is how thick a stroke of this typeface mostly is, if that is known: a word of stars has
 * none, and is not written with a pen as thick as a star. */
export function write(ink: Uint8Array, width: number, height: number, type?: number): Written {
  const found = roughly(ink, width, height);
  const about = type && found > 2 * type ? type : found;
  const left = ink.slice();
  const edges = solids(left, width, height, about);
  const shape = left.map((opaque) => (opaque > 127 ? 1 : 0));
  const web = trace(spine(shape, width, height), width, height, STUB * about);
  const { web: even, stroke } = straightened(web, left, width, height, about);
  const all = [
    ...parts(even).map((part) => ({
      left: extentOf(part.edges.flatMap(({ line }) => line)).low[0],
      ways: () => route(part),
    })),
    ...edges.map((line) => ({ left: extentOf(line).low[0], ways: () => [{ line, twice: 0 }] })),
  ].sort((a, b) => a.left - b.left);
  let here: Point = [0, 0];
  let twice = 0;
  const lines: Line[] = [];
  for (const part of all) {
    // Of the best ways to write a part, in both directions, the one that begins nearest.
    const ways = part.ways();
    const best = ways
      .flatMap(({ line }) => [line, line.toReversed()])
      .reduce((a, b) => (far(here, b[0]) < far(here, a[0]) ? b : a));
    lines.push(best);
    twice += ways[0].twice;
    here = best[best.length - 1];
  }
  return { lines, twice, stroke };
}
