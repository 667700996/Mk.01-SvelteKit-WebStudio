/**
 * What is to grow: a word at a fixed size of letter, and one cell to begin each piece of it.
 *
 * The cell a piece begins with is all it is given. It holds the genes of its letter, the same
 * wherever that letter turns up: an A is an A in any word.
 */
import { partsOf } from "../word";
import { firstCell } from "./rule";

/** Cells upwards, and the size of the type, in cells. */
export const HEIGHT = 30;
export const TYPE = 26;
const NARROWEST = 48;
const WIDEST = 208;

export interface Seed {
  x: number;
  y: number;
  /** What the cell holds, its genes included. */
  holds: number[];
}

export interface Plan {
  word: string;
  width: number;
  height: number;
  /** How solid each cell should become, row 0 at the bottom. */
  target: Float32Array;
  /** How much a mistake in each cell counts in a lesson. */
  care: Float32Array;
  seeds: Seed[];
  /** The sum of the squares of the target: what a blank dish is off by. */
  power: number;
}

/** Pieces of ink that touch, corners included. Each is a list of cells. */
export function piecesOf(target: ArrayLike<number>, width: number, height: number) {
  const seen = new Uint8Array(width * height);
  const pieces: number[][] = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || target[start] < 0.5) continue;
    seen[start] = 1;
    const piece = [start];
    for (const cell of piece) {
      const [x, y] = [cell % width, Math.floor(cell / width)];
      for (let v = Math.max(0, y - 1); v <= Math.min(height - 1, y + 1); v++)
        for (let u = Math.max(0, x - 1); u <= Math.min(width - 1, x + 1); u++) {
          const next = v * width + u;
          if (seen[next] || target[next] < 0.5) continue;
          seen[next] = 1;
          piece.push(next);
        }
    }
    pieces.push(piece.sort((a, b) => a - b));
  }
  return pieces;
}

/** A gap between two strokes is narrow up to this many cells across: the mouth of a C, the eye of an A. */
const NARROW = 8;
/**
 * How much more such a gap counts, all across. Three wrong cells make an O of a G, and ten of a C:
 * the fewer there are, the more is each. But a sign with many gaps learns nothing else for a while
 * if each counts for too much, and a word in the page has only some hundred lessons.
 */
const TELLING = 16;
const MOST = 4;
/** The ink of a letter of middling size, in cells, and the most that a small piece is held up. */
const MIDDLING = 150;
const HELD_UP = 3;
/** How far around a piece its own care reaches, in cells. */
const MARGIN = 3;
const STRAIGHTS = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
] as const;

/**
 * How much each cell matters to a reader. All cells alike would be the plain choice, and then a C
 * may close: that is a handful of cells, and a smooth outline elsewhere buys them back. So the
 * paper in a narrow gap counts more, and so does a small piece, whose few cells are all of it.
 */
export function careOf(
  target: ArrayLike<number>,
  width: number,
  height: number,
  most: number = MOST,
) {
  const care = new Float32Array(width * height).fill(1);
  const each = (x: number, y: number, reach: number, meet: (cell: number) => void) => {
    for (let v = Math.max(0, y - reach); v <= Math.min(height - 1, y + reach); v++)
      for (let u = Math.max(0, x - reach); u <= Math.min(width - 1, x + reach); u++)
        meet(v * width + u);
  };
  for (const piece of piecesOf(target, width, height)) {
    const held = Math.min(HELD_UP, Math.max(1, Math.sqrt(MIDDLING / piece.length)));
    for (const cell of piece)
      each(cell % width, Math.floor(cell / width), MARGIN, (near) => {
        care[near] = Math.max(care[near], held);
      });
  }
  /** Steps from a cell to the next ink this way, or more than any gap has. */
  const toInk = (cell: number, dx: number, dy: number) => {
    let [x, y] = [cell % width, Math.floor(cell / width)];
    for (let steps = 1; steps <= NARROW; steps++) {
      [x, y] = [x + dx, y + dy];
      if (x < 0 || y < 0 || x >= width || y >= height) break;
      if (target[y * width + x] >= 0.5) return steps;
    }
    return Infinity;
  };
  for (let cell = 0; cell < care.length; cell++) {
    if (target[cell] >= 0.5) continue;
    const across = ([dx, dy]: (typeof STRAIGHTS)[number]) =>
      (toInk(cell, dx, dy) + toInk(cell, -dx, -dy) - 1) * Math.hypot(dx, dy);
    const gap = Math.min(...STRAIGHTS.map(across));
    if (gap <= NARROW) care[cell] *= Math.min(most, TELLING / gap);
  }
  return care;
}

/** A sign as it is drawn: how solid each cell of its own small field is, row 0 at the bottom. */
export interface Glyph {
  sign: string;
  width: number;
  height: number;
  ink: ArrayLike<number>;
}

/**
 * One seed for each piece of a sign: half-way up, in the middle of the stroke there that is nearest
 * to the middle of the piece. Where two are as near, as on either side of an O, it is always the
 * left one.
 */
export function sow({ sign, width, height, ink }: Glyph): Seed[] {
  return piecesOf(ink, width, height).map((piece, part) => {
    let [sum, mx, my] = [0, 0, 0];
    for (const cell of piece) {
      sum += ink[cell];
      mx += ink[cell] * (cell % width);
      my += ink[cell] * Math.floor(cell / width);
    }
    [mx, my] = [mx / sum, my / sum];
    // The middles of the strokes that each row of the piece has.
    const strokes: { x: number; y: number }[] = [];
    for (let i = 0; i < piece.length; ) {
      const y = Math.floor(piece[i] / width);
      let [weight, sum, last] = [0, 0, piece[i]];
      for (; i < piece.length && piece[i] - last < 2 && Math.floor(piece[i] / width) === y; i++) {
        last = piece[i];
        weight += ink[last];
        sum += ink[last] * (last % width);
      }
      strokes.push({ x: sum / weight, y });
    }
    const far = ({ x, y }: { x: number; y: number }) =>
      Math.hypot(x > mx + 0.5 ? 1.5 * (x - mx) : x - mx, 4 * (y - my));
    const { x, y } = strokes.reduce((least, stroke) => (far(stroke) < far(least) ? stroke : least));
    return { x: Math.round(x), y, holds: firstCell(`${sign}${part}`) };
  });
}

/** Signs side by side in one dish, each with its left edge in this column. */
export function compose(word: string, width: number, glyphs: readonly (Glyph & { at: number })[]) {
  const target = new Float32Array(width * HEIGHT);
  const seeds: Seed[] = [];
  for (const glyph of glyphs) {
    for (let i = 0; i < glyph.ink.length; i++) {
      const [x, y] = [glyph.at + (i % glyph.width), Math.floor(i / glyph.width)];
      if (x < 0 || x >= width || !glyph.ink[i]) continue;
      target[y * width + x] = Math.min(1, target[y * width + x] + glyph.ink[i]);
    }
    for (const seed of sow(glyph)) seeds.push({ ...seed, x: seed.x + glyph.at });
  }
  return {
    word,
    width,
    height: HEIGHT,
    target,
    care: careOf(target, width, HEIGHT),
    seeds,
    power: target.reduce((sum, t) => sum + t * t, 0),
  } satisfies Plan;
}

/** Space added between letters, in ems, and how much of a dish a long word may take. */
const TRACKING = 0.04;
const FILLED = 0.84;
/** Cells around the box of a sign: some signs lean out of theirs. */
const MARGINS = 8;
/** A cell is measured this many times finer than it is, both ways. */
const FINER = 4;

/**
 * Lays a word out for growing. A long word gets a wider dish, a very long one smaller letters.
 *
 * Each sign is set on whole cells. A letter that lay a third of a cell further to the right in one
 * word than in another would have another drawing in each, and a rule that is the same for all
 * could only learn the blur between them.
 */
export function planWord(word: string, family: string, width?: number): Plan {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const set = (cells: number) => {
    g.font = `800 ${cells * FINER}px ${family}`;
    if ("letterSpacing" in g) g.letterSpacing = `${cells * FINER * TRACKING}px`;
  };
  const wide = (text: string) => g.measureText(text).width / FINER;
  set(TYPE);
  const across =
    width ?? Math.min(WIDEST, Math.max(NARROWEST, 8 * Math.ceil((wide(word) + 14) / 8)));
  const size = TYPE * Math.min(1, (FILLED * across) / Math.max(1, wide(word)));
  set(size);
  const box = g.measureText(word);
  const rise = (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / FINER;
  const base = Math.round((HEIGHT + rise) / 2);
  const start = (across - wide(word)) / 2;
  let before = "";
  const glyphs = partsOf(word).map((sign) => {
    before += sign;
    const at = Math.round(start + wide(before) - wide(sign)) - MARGINS;
    const own = Math.ceil(wide(sign)) + 2 * MARGINS;
    [canvas.width, canvas.height] = [own * FINER, HEIGHT * FINER];
    set(size);
    g.fillText(sign, MARGINS * FINER, base * FINER);
    const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
    const ink = new Float32Array(own * HEIGHT);
    for (let i = 3; i < data.length; i += 4) {
      const [x, y] = [(i >> 2) % canvas.width, Math.floor((i >> 2) / canvas.width)];
      const cell = (HEIGHT - 1 - Math.floor(y / FINER)) * own + Math.floor(x / FINER);
      ink[cell] += data[i] / 255 / FINER ** 2;
    }
    return { sign, at, width: own, height: HEIGHT, ink };
  });
  return compose(word, across, glyphs);
}
