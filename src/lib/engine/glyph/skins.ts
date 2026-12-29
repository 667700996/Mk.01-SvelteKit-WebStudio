/**
 * A picture of some letters, taken apart into skins, each with its modes:
 * the job the worker does, or the page where there is no worker.
 */
import { discover, modes } from "./membrane";

export interface SkinJob {
  /** Opacity 0…255 of the picture, `finer` pixels to a cell, row 0 at the top. */
  alpha: Uint8Array;
  width: number;
  height: number;
  finer: number;
  /** Modes wanted of every skin. */
  wanted: number;
}

export interface Skin {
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
}

/** Every mode needs a few points per swell, or it is a mode of the grid. */
const POINTS_PER_MODE = 8;
/** The picture names the owner of a cell in one byte, and zero is nobody. */
const MOST = 255;

export function* solveSkins({ alpha, width, height, finer, wanted }: SkinJob): Generator<Skin> {
  const across = width * finer;
  /** Opacity between the pixels, less a half: zero where the edge of the letter runs. */
  const level = (x: number, y: number) => {
    const px = Math.min(across - 2, Math.max(0, (x + 0.5) * finer - 0.5));
    const py = Math.min(height * finer - 2, Math.max(0, (y + 0.5) * finer - 0.5));
    const [i, j] = [Math.floor(px), Math.floor(py)];
    const [a, b] = [px - i, py - j];
    const at = j * across + i;
    const top = alpha[at] * (1 - a) + alpha[at + 1] * a;
    const bottom = alpha[at + across] * (1 - a) + alpha[at + across + 1] * a;
    return top * (1 - b) + bottom * b - 127.5;
  };
  const pieces = discover(level, width, height).slice(0, MOST);
  for (const [index, piece] of pieces.entries()) {
    const began = performance.now();
    const goal = Math.max(1, Math.min(wanted, Math.floor(piece.size / POINTS_PER_MODE)));
    const { values, shapes, counted, residual } = modes(piece, goal);
    const flat = new Float32Array(shapes.length * piece.size);
    shapes.forEach((shape, k) => flat.set(shape, k * piece.size));
    yield {
      index,
      count: pieces.length,
      width,
      cells: piece.cells,
      values,
      shapes: flat,
      counted,
      residual,
      took: performance.now() - began,
    };
  }
}
