/** The letters of a word, each in one piece, with a flat top for the clamp, in mm, y upwards. */
import type { Point } from "../ground/mesh";
import { loops } from "../ground/outline";
import { partsOf } from "../word";

/** One piece of a letter. An i has two. */
export interface Piece {
  /** Closed lines with the gel on their left: the outside, and then the holes. */
  outline: Point[][];
  /** Where the clamp is, and where what it holds begins and ends, one after the other. */
  top: number;
  ends: Point[];
  letter: number;
}

/** How high a capital letter is, in millimetres, and how many pixels it is drawn with. */
const CAPITAL = 150;
const FINE = 300;
const EACH = CAPITAL / FINE;
/** Between two letters, besides what the typeface puts there: they need room to swing. */
const ROOM = 14;
/** What a clamp takes hold of is at least so wide, in millimetres, if there is so much near the top. */
const GRIP = 60;
/** A clamp does not reach down farther than this share of the letter. */
const DEEP = 0.12;
/** What is so much of the widest place that a clamp can reach is wide enough. */
const ENOUGH = 0.75;

/** Everything that hangs together, each with its number: what is opaque and touches by a side. */
function parted(ink: Uint8Array, width: number, height: number) {
  const part = new Int32Array(ink.length);
  let count = 0;
  for (let from = 0; from < ink.length; from++) {
    if (ink[from] < 128 || part[from]) continue;
    part[from] = ++count;
    const open = [from];
    for (let at = open.pop(); at !== undefined; at = open.pop()) {
      const x = at % width;
      for (const next of [x ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width])
        if (next >= 0 && next < width * height && ink[next] > 127 && !part[next]) {
          part[next] = count;
          open.push(next);
        }
    }
  }
  return { part, count };
}

/** Takes the top off a picture of one piece, until what is left is wide enough there for a clamp.
 * Gives the first row that stays. */
export function topOff(ink: Uint8Array, width: number, height: number): number {
  const wide = Array.from({ length: height }, (_, y) =>
    ink.subarray(y * width, (y + 1) * width).reduce((sum, v) => sum + (v > 127 ? 1 : 0), 0),
  );
  const first = wide.findIndex((v) => v > 0);
  const last = wide.findLastIndex((v) => v > 0);
  const reach = wide.slice(first, first + 1 + Math.round(DEEP * (last - first)));
  const row =
    first + reach.findIndex((v) => v >= Math.min(GRIP / EACH, ENOUGH * Math.max(...reach)));
  ink.fill(0, 0, row * width);
  return row;
}

/** What a closed line goes around, above nought if it runs against the clock. */
export const area = (loop: readonly Point[]) =>
  loop.reduce((sum, [x, y], i) => {
    const [u, v] = loop[(i + 1) % loop.length];
    return sum + (x * v - u * y) / 2;
  }, 0);

/** The pieces in one picture of a letter. Its ink is used up. */
export function piecesIn(
  ink: Uint8Array,
  width: number,
  height: number,
  place: (x: number, y: number) => Point,
  letter: number,
): Piece[] {
  const { part, count } = parted(ink, width, height);
  return Array.from({ length: count }, (_, k): Piece | null => {
    const own = ink.map((v, i) => (part[i] === k + 1 ? v : 0));
    const row = topOff(own, width, height);
    // Pixels are counted downwards, so upwards the ink is on the left of every line.
    const around = loops(own, width, height).map((loop) => loop.map(([x, y]) => place(x, y)));
    const outer = around.find((loop) => Math.abs(area(loop)) > 20 ** 2);
    if (!outer) return null;
    // The first row that stays is cut half way to the one that went.
    const top = place(0, row - 0.5)[1];
    const held = ([, y]: Point) => y > top - 1.5 * EACH;
    const ends = around.flatMap((loop) =>
      loop.filter(
        (p, i) => held(p) && !(held(loop.at(i - 1)!) && held(loop[(i + 1) % loop.length])),
      ),
    );
    const flat = around.map((loop) => loop.map((p): Point => (held(p) ? [p[0], top] : p)));
    return { outline: flat, top, ends: ends.map(([x]): Point => [x, top]), letter };
  }).filter((piece) => piece !== null);
}

/** The letters of a word as they are written, in the order of their numbers, and its pieces. */
interface Hangable {
  names: readonly string[];
  pieces: Piece[];
  wide: number;
}

/** The word, side by side, from 0 to `wide`. Its letters stand on y = 0. */
export function hangable(word: string, family: string): Hangable {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const set = (px: number) => (g.font = `800 ${px}px ${family}`);
  set(1000);
  // A capital of this typeface is so high, and a syllable or an ideograph nearly so.
  const px = (1000 * FINE) / g.measureText("H").actualBoundingBoxAscent;
  const pieces: Piece[] = [];
  let across = 0;
  const names = partsOf(word);
  names.forEach((part, letter) => {
    set(px);
    const wide = g.measureText(part).width;
    const [width, height] = [Math.ceil(wide) + FINE, 3 * FINE];
    if (part.trim()) {
      [canvas.width, canvas.height] = [width, height];
      set(px);
      g.fillText(part, FINE / 2, 2 * FINE);
      const { data } = g.getImageData(0, 0, width, height);
      const ink = Uint8Array.from({ length: width * height }, (_, i) => data[4 * i + 3]);
      const from = across - (FINE / 2) * EACH;
      const place = (x: number, y: number): Point => [
        from + (x + 0.5) * EACH,
        (2 * FINE - y - 0.5) * EACH,
      ];
      pieces.push(...piecesIn(ink, width, height, place, letter));
    }
    across += wide * EACH + ROOM;
  });
  const xs = pieces.flatMap(({ outline }) => outline.flat()).map(([x]) => x);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  for (const piece of pieces) {
    const back = ([x, y]: Point): Point => [x - left, y];
    piece.outline = piece.outline.map((loop) => loop.map(back));
    piece.ends = piece.ends.map(back);
  }
  return { names, pieces, wide: pieces.length ? right - left : 0 };
}
