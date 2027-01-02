/**
 * A word for the dish: the middle lines of its strokes, so far apart that no letter disturbs the
 * next, and cut into a piece for each seed.
 */
import type { Point } from "../ground/planar";
import { type Line, spaced } from "../writer/lines";
import { straightened } from "../writer/middle";
import { parts, spine, trace } from "../writer/web";
import type { Box } from "./grow";

/** Shoots shorter than so many strokes come from the corners of a stroke, and are none. */
const STUB = 1.15;
/** How much lies free around the lines of a letter in its box, in cells. Farther off nothing grows in time. */
const FREE = 14;
/** Two letters are at least so far apart. Nearer than that their ends would feel each other. */
const APART = 16;
/** A dot grows round, and needs so much room from its middle to the next line. */
const ROOM = 15;
/** So long a piece may be that one seed is for, in cells, and so far its line may run beside a straight one. */
const PIECE = 24;
const BEND = 3;
/** A line that is shorter than this between two others is theirs to close. */
const SHORT = 6;

/** A line in cells, and whether another one goes on at its start and at its end. */
interface Piece {
  line: Line;
  joined: readonly [boolean, boolean];
}
export interface Letter extends Box {
  /** Where its box lies on the dish, for a word that begins at nought. */
  left: number;
  top: number;
  /** The middle lines, and the pieces of them, in cells of the box. */
  lines: Line[];
  dots: boolean[];
  pieces: Piece[];
}
export interface Word extends Box {
  letters: Letter[];
}

export interface Ink {
  ink: Uint8Array;
  width: number;
  height: number;
  /** How thick a stroke mostly is, in pixels. */
  thick: number;
}

/** The lines in the middle of the strokes, one point to a cell, for everything that hangs together.
 * `fine` is how many pixels a cell has. */
function strokesOf({ ink, width, height, thick }: Ink, fine: number): Piece[][] {
  const shape = ink.map((opaque) => (opaque > 127 ? 1 : 0));
  const rough = trace(spine(shape, width, height), width, height, STUB * thick);
  return parts(straightened(rough, ink, width, height, thick).web).map(({ nodes, edges }) => {
    const ends = nodes.map(() => 0);
    for (const { from, to } of edges) {
      ends[from] += 1;
      ends[to] += 1;
    }
    return edges.map(({ from, to, line }) => ({
      line: spaced(
        line.map(([x, y]): Point => [x / fine, y / fine]),
        1,
      ),
      joined: [ends[from] > 1, ends[to] > 1] as const,
    }));
  });
}

const spanOf = (all: Piece[], side: 0 | 1) => {
  const at = all.flatMap(({ line }) => line.map((point) => point[side]));
  return [at.reduce((a, b) => Math.min(a, b)), at.reduce((a, b) => Math.max(a, b))] as const;
};

/** Cuts a line where it is farthest from straight, and in the middle where it is only long. */
function cut({ line, joined }: Piece): Piece[] {
  const last = line.length - 1;
  const [[ax, ay], [bx, by]] = [line[0], line[last]];
  const size = Math.hypot(bx - ax, by - ay);
  // For a ring there is no line between its ends, and the point that is farthest from both has to do.
  const beside = line.map(([x, y]) =>
    size > 1
      ? Math.abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / size
      : Math.hypot(x - ax, y - ay),
  );
  const far = beside.reduce((best, v, n) => (v > beside[best] ? n : best), 0);
  const at = beside[far] > BEND ? far : last > PIECE ? last >> 1 : 0;
  if (!at || at === last) return [{ line, joined }];
  return [
    ...cut({ line: line.slice(0, at + 1), joined: [joined[0], true] }),
    ...cut({ line: line.slice(at), joined: [true, joined[1]] }),
  ];
}

/** Something round and small, be it a point, a short line or a ring around nothing. */
const isDot = ({ line, joined }: Piece) =>
  !joined[0] &&
  !joined[1] &&
  line.every(([x, y]) => Math.hypot(x - line[0][0], y - line[0][1]) <= SHORT);

/** Moves every dot away from the line that it would grow together with. */
function roomFor(all: Piece[]): Piece[] {
  const others = all.filter((piece) => !isDot(piece)).flatMap(({ line }) => line);
  return all.map((piece) => {
    if (!isDot(piece) || !others.length) return piece;
    const [x, y] = piece.line[piece.line.length >> 1];
    const off = ([a, b]: Point) => Math.hypot(a - x, b - y);
    const near = others.reduce((a, b) => (off(b) < off(a) ? b : a));
    const more = Math.max(0, ROOM / off(near) - 1);
    const [dx, dy] = [more * (x - near[0]), more * (y - near[1])];
    return { ...piece, line: piece.line.map(([a, b]): Point => [a + dx, b + dy]) };
  });
}

/** The word on the dish. `fine` is how many pixels of the drawing make a cell. */
export function lettersOf(drawing: Ink, fine: number): Word {
  // What stands above or below something else belongs to it: the dot of an i, the parts of a syllable.
  const groups: { all: Piece[]; from: number; to: number }[] = [];
  const found = strokesOf(drawing, fine).map((all) => ({ all, span: spanOf(all, 0) }));
  for (const { all, span } of found.sort((a, b) => a.span[0] - b.span[0])) {
    const last = groups[groups.length - 1];
    if (last && span[0] <= last.to) {
      last.all.push(...all);
      last.to = Math.max(last.to, span[1]);
    } else groups.push({ all: [...all], from: span[0], to: span[1] });
  }
  for (const group of groups) group.all = roomFor(group.all);
  const spans = groups.map(({ all }) => spanOf(all, 1));
  const high = Math.min(...spans.map(([top]) => top));
  const low = Math.max(...spans.map(([, bottom]) => bottom));
  let [end, before] = [-APART, (groups[0]?.from ?? 0) - APART];
  const letters = groups.map(({ all, from, to }, n): Letter => {
    // No nearer to the letter before than it has to be, and no nearer than it was.
    const at = end + Math.max(APART, from - before);
    [end, before] = [at + to - from, to];
    const [top, bottom] = spans[n];
    const own = all.map((piece) => ({
      ...piece,
      line: piece.line.map(([x, y]): Point => [x - from + FREE, y - top + FREE]),
    }));
    const long = own.filter(
      ({ line, joined }) => line.length > SHORT || !(joined[0] && joined[1]) || own.length === 1,
    );
    return {
      left: Math.round(at) - FREE,
      top: Math.round(top - high) - FREE,
      width: Math.ceil(to - from) + 2 * FREE + 1,
      height: Math.ceil(bottom - top) + 2 * FREE + 1,
      lines: own.map(({ line }) => line),
      dots: own.map(isDot),
      pieces: long.flatMap(cut),
    };
  });
  return { letters, width: Math.ceil(end), height: Math.ceil(low - high) };
}
