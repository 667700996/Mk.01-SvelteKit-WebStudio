/**
 * The picture of a sound: time across, pitch upwards, and how strong the sound is there. This is
 * the one the word is drawn in, and what the page and the solver both have to know of it.
 *
 * It is taken through a window shaped like a bell (Gabor, 1946), which no other window beats at
 * being short in time and narrow in pitch at once.
 */
import { createFFT } from "./fourier";

/** Samples in a second: the word needs no more. */
export const RATE = 8000;
/**
 * Samples between two columns of the picture, and columns in all. Any further apart, and the
 * search hides its misses between them.
 */
export const HOP = 48;
export const FRAMES = 512;
export const LENGTH = HOP * FRAMES;
export const SECONDS = LENGTH / RATE;
/** Samples a column is made of, and half the width of the bell over them. */
export const SPAN = 512;
export const BELL = 60;
/** Pitches in a column, from none to half the rate. */
export const PITCHES = SPAN / 2 + 1;

/** The note that everything is sung on: A2, the root of the score as well. */
export const NOTE = 110;
/** The word stands on overtones 3 to 24 of that note. */
export const LOWEST = 3;
export const HIGHEST = 24;
const BOTTOM = (LOWEST - 0.5) * NOTE;
const TOP = (HIGHEST + 0.5) * NOTE;

/** One note is a comb of overtones, with silence between them. Solid is every pitch at once. */
export type Voice = "note" | "solid";

/** The word as it is given: how much ink lies where, row 0 at the bottom. */
export const LETTERS = { width: 384, height: 96 };

/** Between the cells of `letters`, at 0…1 across and up. */
function ink(letters: Float32Array, u: number, v: number) {
  const { width, height } = LETTERS;
  const x = Math.min(width - 1.001, Math.max(0, u * width - 0.5));
  const y = Math.min(height - 1.001, Math.max(0, v * height - 0.5));
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [x - i, y - j];
  const row = (k: number) => letters[k * width + i] * (1 - a) + letters[k * width + i + 1] * a;
  return row(j) * (1 - b) + row(j + 1) * b;
}

/** A raster over the picture: columns over all of it, and pitches from `from` in steps of `step` hertz. */
export interface Raster {
  columns: number;
  pitches: number;
  from: number;
  step: number;
}

/** What the solver works on, and what is drawn: twice as fine, and only as high as the word. */
export const COARSE: Raster = { columns: FRAMES, pitches: PITCHES, from: 0, step: RATE / SPAN };
const FINER = 2;
const FIRST = 26;
export const FINE: Raster = {
  columns: FRAMES * FINER,
  pitches: 328,
  from: (FIRST * RATE) / (SPAN * FINER),
  step: RATE / (SPAN * FINER),
};

/** The strength asked for at every place of a raster, column by column. Full ink is 1. */
export function ask(letters: Float32Array, voice: Voice, { columns, pitches, from, step }: Raster) {
  const asked = new Float32Array(columns * pitches);
  // Through the bell, a steady tone is itself a bell in pitch, this wide.
  const wide = RATE / (2 * Math.PI * BELL);
  for (let k = 0; k < pitches; k++) {
    const hertz = from + k * step;
    if (hertz < BOTTOM || hertz > TOP) continue;
    const tone = voice === "note" ? Math.round(hertz / NOTE) * NOTE : hertz;
    const much = Math.exp(-(((hertz - tone) / wide) ** 2));
    const v = (tone - BOTTOM) / (TOP - BOTTOM);
    for (let j = 0; j < columns; j++)
      asked[j * pitches + k] = much * ink(letters, (j + 0.5) / columns, v);
  }
  return asked;
}

/** The bell, with a sum of squares of 1. `rate` as it is, or that of a sound taken faster. */
export function bell(size: number, rate = RATE) {
  const wide = (BELL * rate) / RATE;
  const window = Float64Array.from({ length: size }, (_, i) =>
    Math.exp(-(((i - size / 2) / wide) ** 2) / 2),
  );
  const norm = Math.sqrt(window.reduce((sum, w) => sum + w * w, 0));
  return window.map((w) => w / norm);
}

/** Looks at real samples through a bell, two columns at a time for the price of one. */
export function createLook(size: number, window: Float64Array) {
  const fft = createFFT(size);
  const re = new Float64Array(size);
  const im = new Float64Array(size);
  /** Strength at every pitch around two samples; the picture has no use for phases. */
  return (
    sample: (at: number) => number,
    [a, b]: [number, number],
    out: (which: 0 | 1, pitch: number, strength: number) => void,
    pitches = size / 2,
  ) => {
    for (let i = 0; i < size; i++) {
      re[i] = window[i] * sample(a + i - size / 2);
      im[i] = window[i] * sample(b + i - size / 2);
    }
    fft(re, im);
    for (let k = 0; k < pitches; k++) {
      const m = (size - k) % size;
      out(0, k, ((re[k] + re[m]) ** 2 + (im[k] - im[m]) ** 2) / 4);
      out(1, k, ((im[k] + im[m]) ** 2 + (re[m] - re[k]) ** 2) / 4);
    }
  };
}

/** Bytes hold strengths up to this, with finer steps where it is quiet. */
export const BRIGHTEST = 1.6;
export const toByte = (strength: number) =>
  Math.min(255, Math.round(255 * Math.sqrt(strength / BRIGHTEST)));
export const strength = (byte: number) => BRIGHTEST * (byte / 255) ** 2;

/** How far a picture is from the one asked for, as a share of it. The loudness is left free. */
export function missOf(seen: ArrayLike<number>, asked: ArrayLike<number>) {
  let both = 0;
  let own = 0;
  let all = 0;
  for (let i = 0; i < asked.length; i++) {
    both += seen[i] * asked[i];
    own += seen[i] ** 2;
    all += asked[i] ** 2;
  }
  return all && own ? Math.sqrt(Math.max(0, 1 - both ** 2 / (own * all))) : 1;
}

/**
 * A full sheet cannot be sung. Where the picture of a sound is even, it has a hole for every cell,
 * a cell being an area of 1, seconds times hertz. The holes leave the least of a miss when they
 * stand as the whirls in a superconductor do, on triangles (Abrikosov, 1957; Kleiner, Roth and
 * Autler, 1964). This is that miss, for a lattice
 * whose cells are `tall` high for their width and `lean` to one side.
 */
export function missOfLattice(tall = Math.sqrt(3) / 2, lean = 0.5) {
  let crowding = 0;
  for (let m = -8; m <= 8; m++)
    for (let n = -8; n <= 8; n++)
      crowding += Math.exp((-Math.PI * ((m + n * lean) ** 2 + (n * tall) ** 2)) / tall);
  return Math.sqrt(1 - 1 / crowding);
}
