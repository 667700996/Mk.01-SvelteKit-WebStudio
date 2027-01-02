/**
 * What a line leaves out. The writer goes along the middle of every stroke, and takes a short shoot
 * for a corner: the bar of a small t is two such shoots. So it looks once more, and where a good
 * part of the ink is still bare, the pen goes there from the nearest place on its way, and back.
 */
import type { Point } from "../../ground/planar";
import { HIGH, pictureOf, stroke, WIDE } from "../picture";

/** Ink this close to the line that was drawn is its edge, in widths of the pen. */
const EDGE = 0.12;
/** What is left bare counts from this share of the pen's square. The corner of a stroke has less. */
const BARE = 0.25;

/** The pieces of ink that the lines do not cover, each as its points. */
function bare(lines: Point[][], seen: Uint8Array, thick: number): Point[][] {
  const drawn = pictureOf(new Uint8Array(WIDE * HIGH));
  for (const line of lines) stroke(drawn, line, thick * (1 + 2 * EDGE));
  const left = seen.map((on, i) => (on && drawn.ink[i] < 0.5 ? 1 : 0));
  const pieces: Point[][] = [];
  for (let i = 0; i < left.length; i++) {
    if (!left[i]) continue;
    left[i] = 0;
    const stack = [i];
    const piece: Point[] = [];
    while (stack.length) {
      const at = stack.pop()!;
      const [x, y] = [at % WIDE, Math.floor(at / WIDE)];
      piece.push([x + 0.5, y + 0.5]);
      for (const [u, v] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]) {
        const to = v * WIDE + u;
        if (u < 0 || v < 0 || u >= WIDE || v >= HIGH || !left[to]) continue;
        left[to] = 0;
        stack.push(to);
      }
    }
    if (piece.length > BARE * thick ** 2) pieces.push(piece);
  }
  return pieces;
}

/** The same lines, with a way there and back to everything that they would leave bare. */
export function thorough(lines: Point[][], seen: Uint8Array, thick: number): Point[][] {
  const to = lines.map((line) => [...line]);
  for (const piece of bare(lines, seen, thick)) {
    // The point of the piece that is farthest from all lines, and the place on them next to it.
    let best = { far: 0, tip: piece[0], line: 0, at: 0 };
    for (const tip of piece) {
      let near = { far: Infinity, tip, line: 0, at: 0 };
      to.forEach((line, k) =>
        line.forEach(([x, y], at) => {
          const far = Math.hypot(tip[0] - x, tip[1] - y);
          if (far < near.far) near = { far, tip, line: k, at };
        }),
      );
      if (near.far > best.far) best = near;
    }
    const { far, tip, line, at } = best;
    const from = to[line][at];
    // The pen is round, and its edge, not its middle, ends where the ink ends.
    const part = Math.max(0, far - thick / 2) / far;
    const end: Point = [from[0] + part * (tip[0] - from[0]), from[1] + part * (tip[1] - from[1])];
    to[line].splice(at + 1, 0, end, from);
  }
  return to;
}
