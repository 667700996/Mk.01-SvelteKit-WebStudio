/**
 * Is what the pen wrote the word that was drawn? This asks the drawing itself, and knows nothing of
 * how the lines were found (strokes.ts). Two questions, answered in ways that have nothing in
 * common:
 *
 *   · Ink. A round pen as thick as the strokes follows the line. How much of the letters does it
 *     leave bare, and how much does it put where there is no letter?
 *   · Middle. From every point of the line, how far is it to the edge of the letter on the left, and
 *     on the right? Half the difference is how far the pen was from the true middle of the stroke.
 */
import { loops } from "../ground/outline";
import type { Point } from "../ground/planar";
import { spaced, towards, type Line } from "./lines";

/** A word as it was drawn: how opaque every pixel is, and how thick most strokes are, in pixels. */
export interface Drawn {
  ink: Uint8Array;
  width: number;
  height: number;
  stroke: number;
}

interface Verdict {
  /** Shares of the ink of the word: what the pen left bare, and what it put beside the letters. */
  bare: number;
  over: number;
  /** The farthest that the pen was from the middle of a stroke, and how far it mostly was. In pixels. */
  off: number;
  usual: number;
}

/** What is farther inside than this, in strokes, belongs to a sign that is no stroke: see solids. */
const DEEP = 1;
/** The line is looked at once in so many pixels. */
const EVERY = 1;
/** A stroke is no wider than so many pens. Where it is, strokes meet and there is no middle. */
const WIDE = 1.15;
/** One side is open if its edge is farther than so many pens. Then the other one tells. */
const OPEN = 1.5;
/** A line that turns by more than this at a point (the cosine) has no left and right there. */
const TURNS = Math.cos(0.35);
/** An edge is beside the line if it is no more ahead of a point than this share of how far it is beside. */
const SLANT = 0.5;
/** And it is right abreast of it below this. */
const ABREAST = 0.25;
/** Edges are looked for so many strokes to both sides. */
const REACH = 2;

/** How far every pixel is from a line, as far as it matters. */
function distancesTo(lines: Line[], { width, height }: Drawn, most: number): Float32Array {
  const away = new Float32Array(width * height).fill(Infinity);
  for (const line of lines)
    for (let k = Math.min(1, line.length - 1); k < line.length; k++) {
      const [[ax, ay], [bx, by]] = [line[Math.max(0, k - 1)], line[k]];
      const [dx, dy] = [bx - ax, by - ay];
      const size = dx * dx + dy * dy;
      const from = (a: number, b: number) => Math.max(0, Math.floor(Math.min(a, b) - most));
      const to = (a: number, b: number, end: number) =>
        Math.min(end - 1, Math.ceil(Math.max(a, b) + most));
      for (let y = from(ay, by); y <= to(ay, by, height); y++)
        for (let x = from(ax, bx); x <= to(ax, bx, width); x++) {
          // A pixel stands for its middle.
          const [px, py] = [x + 0.5 - ax, y + 0.5 - ay];
          const part = size ? Math.min(1, Math.max(0, (px * dx + py * dy) / size)) : 0;
          const off = Math.hypot(px - part * dx, py - part * dy);
          if (off < away[y * width + x]) away[y * width + x] = off;
        }
    }
  return away;
}

/** The ink question. Of a sign that is no stroke, only a rim as wide as the pen is asked for. */
function inked(lines: Line[], drawn: Drawn, edges: Line[]) {
  const { ink, stroke } = drawn;
  const pen = distancesTo(lines, drawn, stroke);
  const rim = distancesTo(
    edges.map((edge) => spaced([...edge, edge[0]], stroke / 4)),
    drawn,
    DEEP * stroke,
  );
  let [bare, over, all] = [0, 0, 0];
  ink.forEach((opaque, i) => {
    const wanted = rim[i] < DEEP * stroke ? opaque / 255 : 0;
    // A pixel on the edge of the pen gets as much ink as the pen covers of it.
    const given = Math.min(1, Math.max(0, stroke / 2 - pen[i] + 0.5));
    all += wanted;
    bare += Math.max(0, wanted - given);
    // What is inside a solid sign may have ink: it is no mistake, but no credit either.
    over += Math.max(0, given - opaque / 255);
  });
  return { bare: bare / all, over: over / all };
}

/** The points of all edges, in squares of a size, so that the near ones are found at once. */
function shelves(edges: Line[], size: number) {
  const cells = new Map<string, Point[]>();
  const key = (x: number, y: number) => `${Math.floor(x / size)} ${Math.floor(y / size)}`;
  for (const point of edges.flat()) {
    const at = key(...point);
    const cell = cells.get(at);
    if (cell) cell.push(point);
    else cells.set(at, [point]);
  }
  return ([x, y]: Point) =>
    [-1, 0, 1].flatMap((i) =>
      [-1, 0, 1].flatMap((j) => cells.get(key(x + i * size, y + j * size)) ?? []),
    );
}

/** The middle question: how far off every point of the line is, where that can be said. */
function asides(lines: Line[], { stroke }: Drawn, edges: Line[]): number[] {
  const near = shelves(
    edges.map((edge) => spaced([...edge, edge[0]], 0.5)),
    REACH * stroke,
  );
  return lines.flatMap((line) => {
    const even = spaced(line, EVERY);
    const over = Math.round(stroke / 4 / EVERY);
    return even.flatMap((point, i) => {
      const [before, after] = [
        even[Math.max(0, i - over)],
        even[Math.min(even.length - 1, i + over)],
      ];
      const way = towards(before, after);
      const [came, goes] = [towards(before, point), towards(point, after)];
      const turns = i > 0 && i < even.length - 1 && came[0] * goes[0] + came[1] * goes[1] < TURNS;
      // The nearest edge on the left and on the right, but not the end of the stroke ahead.
      const sides = [
        { off: Infinity, slant: 0 },
        { off: Infinity, slant: 0 },
      ];
      for (const [x, y] of near(point)) {
        const [dx, dy] = [x - point[0], y - point[1]];
        const [ahead, beside] = [dx * way[0] + dy * way[1], dx * way[1] - dy * way[0]];
        const slant = Math.abs(ahead / beside);
        if (slant > SLANT) continue;
        const side = beside > 0 ? 0 : 1;
        const off = Math.hypot(dx, dy);
        if (off < sides[side].off) sides[side] = { off, slant };
      }
      const [less, more] = sides.toSorted((a, b) => a.off - b.off);
      if (
        !turns &&
        Math.max(less.slant, more.slant) < ABREAST &&
        less.off + more.off < WIDE * stroke
      )
        return [(more.off - less.off) / 2];
      // The corner of a crossing is no side to measure from: the nearest place of a side is abreast.
      const open = more.off > OPEN * stroke && less.slant < ABREAST;
      if (!turns && open && less.off < stroke) return [Math.abs(less.off - stroke / 2)];
      // Among crossings nothing is known but that no edge may be nearer than the pen is thick.
      return [Math.max(0, stroke / 2 - less.off)];
    });
  });
}

/** Holds what was written against what was drawn. Both are in pixels of the drawing. */
export function judged(lines: Line[], drawn: Drawn): Verdict {
  const edges = loops(drawn.ink, drawn.width, drawn.height).map((loop) =>
    // A pixel counts from its corner here, and from its middle there.
    loop.map(([x, y]): Point => [x + 0.5, y + 0.5]),
  );
  const off = asides(lines, drawn, edges).sort((a, b) => a - b);
  return {
    ...inked(lines, drawn, edges),
    off: off[off.length - 1] ?? 0,
    usual: off[off.length >> 1] ?? 0,
  };
}
