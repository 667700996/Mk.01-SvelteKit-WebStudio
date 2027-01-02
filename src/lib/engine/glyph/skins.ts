/**
 * A picture of some letters, taken apart into skins, each with its modes. If a chord is asked for,
 * every skin is then bent until its shape has it (tune.ts), each in a job of its own.
 */
import { between } from "../between";
import { discover, modes, type Membrane } from "./membrane";
import { mallets } from "./strike";
import { check, cut, tune, type Tuning } from "./tune";

export interface SkinJob {
  /** Opacity 0…255 of the picture, `finer` pixels to a cell, row 0 at the top. */
  alpha: Uint8Array;
  width: number;
  height: number;
  finer: number;
  wanted: number;
  /** The chord of every letter, as ratios of its lowest pitches, and the columns the letter spans. */
  chords?: { from: number; to: number; ratios: readonly number[] }[];
  /** The number of the one skin to bend into its chord. Without it, all are solved as they are. */
  bend?: number;
}

export interface Skin {
  type: "skin";
  /** Which one it is, left to right, and of how many. */
  index: number;
  count: number;
  width: number;
  cells: Int32Array;
  /** λ per cell², ascending. */
  values: Float64Array;
  /** Mode after mode, one number per cell, of unit length. */
  shapes: Float32Array;
  /** How many λ the inertia of the matrix says there are, up to the last of these. */
  counted: number;
  residual: number;
  /** Milliseconds this one took. */
  took: number;
  tuned?: Tuned;
}

interface Tuned {
  /** How far off the worst interval was and is, in cents, the last on a grid of its own. */
  before: number;
  cents: number;
  /** The furthest the outline moved, as a share of the word's height. */
  moved: number;
  /** For each note of the chord, the cell where a mallet brings out that note the most. */
  spots: number[];
}

/** A skin on its way to its chord: how it looks and sounds by now. */
export interface Bend {
  type: "bend";
  index: number;
  cents: number;
  values: Float64Array;
  /** The letter's part of the picture, in pixels. */
  left: number;
  top: number;
  width: number;
  height: number;
  alpha: Uint8Array;
  /** With the first of them: the same part, with this letter alone, as it was drawn. */
  was?: Uint8Array;
}

/** Every mode needs a few points per swell, or it is a mode of the grid. */
const POINTS_PER_MODE = 8;
/** The picture names the owner of a cell in one byte, and zero is nobody. */
const MOST = 255;
/** A smaller skin, such as the dot of an i, has too few points to bend. */
const LEAST = 120;
export const bends = ({ cells }: { cells: ArrayLike<number> }) => cells.length >= LEAST;
/** Room for a letter to swell into, in cells. */
const MARGIN = 14;
/** The mallet that the spots are found with, in cells. */
const MALLET = 3;

/** A box of cells around a skin, with the skin and its neighbours drawn apart. */
function cutOut({ alpha, width, height, finer }: SkinJob, { cells }: Membrane) {
  const xs = cells.map((cell) => cell % width);
  const ys = cells.map((cell) => Math.floor(cell / width));
  const least = (list: Int32Array) => list.reduce((a, b) => Math.min(a, b));
  const greatest = (list: Int32Array) => list.reduce((a, b) => Math.max(a, b));
  const left = Math.max(0, least(xs) - MARGIN);
  const top = Math.max(0, least(ys) - MARGIN);
  const across = Math.min(width, greatest(xs) + MARGIN + 1) - left;
  const down = Math.min(height, greatest(ys) + MARGIN + 1) - top;
  const [w, h] = [across * finer, down * finer];
  const picture = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const from = (top * finer + y) * width * finer + left * finer;
    picture.set(alpha.subarray(from, from + w), y * w);
  }
  // From one pixel of the skin to all that touch it.
  const mine = new Uint8Array(w * h);
  const queue = [((ys[0] - top) * finer + 1) * w + (xs[0] - left) * finer + 1];
  mine[queue[0]] = 1;
  for (let i = 0; i < queue.length; i++)
    for (const step of [-1, 1, -w, w]) {
      const next = queue[i] + step;
      if (mine[next] !== 0 || !picture[next]) continue;
      mine[next] = 1;
      // Its soft rim belongs to it too, but does not lead any further.
      if (picture[next] >= 128) queue.push(next);
    }
  const own = picture.map((a, i) => (mine[i] ? a : 0));
  const others = picture.map((a, i) => (mine[i] ? 0 : a));
  return {
    left,
    top,
    across: w,
    down: h,
    own,
    cutting: cut(own, others, w, h, finer),
  };
}

/** `tall` is the height of the word, in cells. */
function* bend(
  job: SkinJob,
  tall: number,
  piece: Membrane,
  index: number,
  count: number,
  ratios: readonly number[],
) {
  const began = performance.now();
  const { finer, width } = job;
  const { left, top, across, down, own, cutting } = cutOut(job, piece);
  let first: Tuning | null = null;
  let now: Tuning | null = null;
  for (now of tune(cutting, ratios)) {
    const was = first ? undefined : own;
    first ??= now;
    yield {
      type: "bend",
      index,
      cents: now.cents,
      values: now.found.values,
      left: left * finer,
      top: top * finer,
      width: across,
      height: down,
      alpha: now.draw(),
      was,
    } satisfies Bend;
  }
  if (!now || !first) return;
  const skin = describe(now.skin, job, index, count, began);
  // The cells were counted in the box. Now they are counted in the word.
  const spots = mallets({ ...skin, width: cutting.width }, ratios.length, MALLET);
  const placed = (cell: number) => {
    const x = cell % cutting.width;
    return ((cell - x) / cutting.width + top) * width + x + left;
  };
  yield {
    ...skin,
    cells: skin.cells.map(placed),
    took: performance.now() - began,
    tuned: {
      before: first.cents,
      cents: check(now, cutting, ratios),
      moved: now.moved / tall,
      spots: spots.map(placed),
    },
  } satisfies Skin;
}

function describe(
  piece: Membrane,
  job: SkinJob,
  index: number,
  count: number,
  began: number,
): Skin {
  const goal = Math.max(1, Math.min(job.wanted, Math.floor(piece.size / POINTS_PER_MODE)));
  const { values, shapes, counted, residual } = modes(piece, goal);
  const flat = new Float32Array(shapes.length * piece.size);
  shapes.forEach((shape, k) => flat.set(shape, k * piece.size));
  return {
    type: "skin",
    index,
    count,
    width: job.width,
    // A copy: the worker gives this one away, and the bending still needs the first.
    cells: piece.cells.slice(),
    values,
    shapes: flat,
    counted,
    residual,
    took: performance.now() - began,
  };
}

/** The height of the word, in rows of cells. */
function tallness(pieces: Membrane[], width: number, height: number) {
  let [highest, lowest] = [height, 0];
  for (const { cells } of pieces)
    for (const cell of cells) {
      const y = Math.floor(cell / width);
      [highest, lowest] = [Math.min(highest, y), Math.max(lowest, y)];
    }
  return lowest - highest + 1;
}

/** The letter whose columns are nearest to the middle of a skin. */
export function ownerOf<Place extends { from: number; to: number }>(
  cells: Int32Array,
  width: number,
  places: Place[],
): Place {
  const middle = cells.reduce((sum, cell) => sum + (cell % width), 0) / cells.length + 0.5;
  const away = ({ from, to }: Place) => Math.max(from - middle, middle - to);
  return places.reduce((a, b) => (away(b) < away(a) ? b : a));
}

export function* solveSkins(job: SkinJob): Generator<Skin | Bend> {
  const { alpha, width, height, finer } = job;
  const across = width * finer;
  /** Opacity between the pixels, less a half: zero where the edge of the letter runs. */
  const opacity = between(alpha, across, height * finer);
  const level = (x: number, y: number) =>
    opacity((x + 0.5) * finer - 0.5, (y + 0.5) * finer - 0.5) - 127.5;
  const pieces = discover(level, width, height).slice(0, MOST);
  if (job.bend === undefined) {
    for (const [index, piece] of pieces.entries())
      yield describe(piece, job, index, pieces.length, performance.now());
    return;
  }
  const piece = pieces[job.bend];
  const { ratios } = ownerOf(piece.cells, width, job.chords!);
  const tall = tallness(pieces, width, height);
  yield* bend(job, tall, piece, job.bend, pieces.length, ratios);
}
