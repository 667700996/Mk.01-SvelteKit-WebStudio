/**
 * What a cause is made of: numbers, rows of numbers, and fields of cells. Each is described once, for
 * a coder that writes as well as for one that reads.
 */
import type { Coder } from "./coder";

/** Kinds of bits, for the mixers of the coder. */
const SIZE = 0;
const SIGN = 8;
const DIGIT = 16;
const CELL = 64;

/** A whole number from 0, by itself: how many digits it has, and then those. */
export function count(coder: Coder, value: number) {
  const digits = coder.plain(value ? Math.floor(Math.log2(value)) + 1 : 0, 6);
  return digits ? coder.plain(value, digits) : 0;
}

const digitsOf = (size: number) =>
  size < 2 ** 31 ? 32 - Math.clz32(size) : 33 - (size < 2 ** 32 ? 1 : 0);

/** The past that the learning guesser looks at. */
const LOOKS = 32;

/**
 * A row of whole numbers below 2³¹, of which each is usually near to what one would expect from those
 * before it. Who expects best changes along the row, so eight guessers go along, and the one that was
 * closest lately is believed. The last of them learns its own rule as it goes. Only how far the number
 * is from the guess is coded.
 */
export function numbers(coder: Coder, row: Int32Array, across = 0) {
  const guesses = new Float64Array(8);
  const off = new Float64Array(8);
  const rule = new Int32Array(LOOKS);
  rule[0] = WHOLE;
  /** The number of digits of what was left to say, for every place. */
  const sizes = new Uint8Array(row.length);
  let usual = 0;
  let sign = 0;
  for (let i = 0; i < row.length; i++) {
    const back = (k: number) => (i >= k ? row[i - k] : 0);
    const [a, b, c] = [back(1), back(2), back(3)];
    const above = across && i >= across;
    // The row above, and the one above that.
    const over = (rows: number, k: number) =>
      i >= rows * across + k ? row[i - rows * across - k] : 0;
    const up = above ? over(1, 0) : a;
    const corner = above && i > across ? over(1, 1) : up;
    guesses[0] = a;
    guesses[1] = 2 * a - b;
    guesses[2] = 3 * a - 3 * b + c;
    guesses[3] = up;
    guesses[4] = a + up - corner;
    guesses[5] = Math.max(Math.min(a, up), Math.min(Math.max(a, up), a + up - corner));
    // Curved evenly both ways.
    guesses[6] = above
      ? 2 * (a + up) - 4 * corner - b + 2 * over(1, 2) - over(2, 0) + 2 * over(2, 1) - over(2, 2)
      : a;
    let learned = 0;
    const looks = Math.min(LOOKS, i);
    for (let k = 0; k < looks; k++) learned += rule[k] * row[i - 1 - k];
    guesses[7] = Math.round(learned / WHOLE);

    let best = 0;
    for (let k = 1; k < 8; k++) if (off[k] < off[best]) best = k;
    const guess = Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, guesses[best]));
    const near = digitsOf(Math.floor(usual / 16));
    const beside = i ? sizes[i - 1] : 0;
    const higher = above ? sizes[i - across] : beside;

    const left = row[i] - guess;
    const size = Math.abs(left);
    const digits = digitsOf(size);
    let node = 1;
    for (let k = 5; k >= 0; k--)
      node =
        2 * node +
        coder.bit(
          (digits >> k) & 1,
          SIZE + k,
          node | (near << 7),
          node | (beside << 7) | (higher << 13),
          node | (best << 7) | (near << 10),
        );
    const many = node - 64;
    let value = many ? 1 : 0;
    for (let k = many - 2, at = 0; k >= 0; k--, at++) {
      const digit = Math.floor(size / 2 ** k) % 2;
      const known =
        at < 3
          ? coder.bit(digit, DIGIT + at, value | (many << 8), value | (near << 8))
          : coder.plain(digit, 1);
      value = 2 * value + known;
    }
    if (many) {
      const minus = coder.bit(left < 0 ? 1 : 0, SIGN, sign | (best << 4), Math.sign(a - b) + 1);
      sign = ((sign << 1) | minus) & 15;
      if (minus) value = -value;
    }
    row[i] = guess + value;
    sizes[i] = many;
    usual += Math.abs(value) - Math.floor(usual / 16);

    for (let k = 0; k < 8; k++) off[k] += Math.abs(row[i] - guesses[k]) - Math.floor(off[k] / 16);
    const wrong = Math.sign(row[i] - guesses[7]);
    if (wrong)
      for (let k = 0; k < looks; k++)
        rule[k] += wrong * Math.sign(row[i - 1 - k]) * (k < 16 ? 48 : 16);
  }
  return row;
}
const WHOLE = 65536;

/**
 * Cells that are on or off, in rows and, for a solid, layers. Each reminds one of its neighbours that
 * were there before it: twelve of its own layer, nine of the layer below, and how far the last change
 * is.
 */
export function cells(coder: Coder, field: Uint8Array, width: number, height: number) {
  const layer = width * height;
  let same = 0;
  for (let i = 0; i < field.length; i++) {
    const [at, y] = [i % layer, Math.floor((i % layer) / width)];
    const x = at % width;
    const on = (dx: number, dy: number, down = 0) =>
      x + dx >= 0 && x + dx < width && y + dy >= 0 && y + dy < height && i >= down * layer
        ? field[i + dx + dy * width - down * layer]
        : 0;
    const beside =
      on(-1, 0) |
      (on(-2, 0) << 1) |
      (on(0, -1) << 2) |
      (on(-1, -1) << 3) |
      (on(1, -1) << 4) |
      (on(0, -2) << 5);
    const further =
      on(-3, 0) | (on(-2, -1) << 1) | (on(2, -1) << 2) | (on(-1, -2) << 3) | (on(1, -2) << 4);
    let below = 0;
    if (field.length > layer)
      for (let k = 0; k < 9; k++) below |= on((k % 3) - 1, Math.floor(k / 3) - 1, 1) << k;
    const far = digitsOf(same);
    const value = coder.bit(
      field[i],
      CELL + (field.length > layer ? 1 : 0),
      beside | (further << 6),
      beside | (below << 6),
      (beside & 7) | ((below & 16) << 1) | (on(0, 0, 1) << 4) | (on(0, 0, 2) << 6) | (far << 8),
    );
    same = i && value === field[i - 1] ? same + 1 : 0;
    field[i] = value;
  }
  return field;
}
