/**
 * The sheet that a word is cut from, and how to read a picture of it. It stands apart so that the
 * page need not fetch a solver that runs in a worker.
 */
/** The plate is this large, in millimetres. A grid may be any fraction or multiple of it. */
export const WIDE = 256;
export const HIGH = 160;

export interface Spot {
  /** Millimetres from the left and from the bottom. */
  x: number;
  y: number;
}

export interface Site {
  /** How much of each square millimetre the letters cover, row 0 at the bottom. */
  letters: Float32Array;
  weight: Spot;
  feet: Spot[];
}

/** A sheet of cast acrylic. Its stiffness is a typical figure, in N/mm². */
const SHEET = { thick: 5, stiffness: 3200, density: 0.00118 };
const GRAVITY = 9.81;
/** Millimetres of sag for each unit that the sums speak of. */
export const unit = (kilos: number) => (kilos * GRAVITY) / (SHEET.stiffness * SHEET.thick);
/** Grams of so many square millimetres. */
export const grams = (area: number) => area * SHEET.thick * SHEET.density;

/** Corners in a row of the picture of the bend. */
export const BEND = 65;

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** A field of cells between their centres, straight from one to the next. */
export function peek(from: ArrayLike<number>, nx: number, ny: number, x: number, y: number) {
  const u = clamp(x - 0.5, 0, nx - 1);
  const v = clamp(y - 0.5, 0, ny - 1);
  const [i, j] = [Math.min(nx - 2, Math.floor(u)), Math.min(ny - 2, Math.floor(v))];
  const [a, b] = [u - i, v - j];
  const k = j * nx + i;
  return (
    (from[k] * (1 - a) + from[k + 1] * a) * (1 - b) +
    (from[k + nx] * (1 - a) + from[k + nx + 1] * a) * b
  );
}

/** Spreads a picture `nx` cells wide over one of another size. */
export function spread(from: Uint8Array | Float32Array, nx: number, to: Float32Array, wide = WIDE) {
  const step = nx / wide;
  const ny = (nx * HIGH) / WIDE;
  for (let i = 0; i < to.length; i++)
    to[i] = peek(from, nx, ny, ((i % wide) + 0.5) * step, (Math.floor(i / wide) + 0.5) * step);
}
