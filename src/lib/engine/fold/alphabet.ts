/**
 * The letters of this lab: capitals, figures and signs for a broad pen (see pen.ts), 10 high on lines
 * that go straight or at half a right angle. Rows of numbers are points on the way of the pen.
 *
 * They are as square as can still be read, and hardly a bar is at half height. Every corner that is
 * cut off adds folds that run right across the sheet, and letters whose two halves mirror each other
 * get in each other's way. So these shapes were chosen by trying: of all pairs of two signs, 97 in 100
 * fold at the first attempt, and with round corners and bars in the middle it was far fewer.
 */
import { type Hand, hangul } from "./hangul";
import type { Stroke } from "./pen";

const RING = [0, 0, 0, 10, 6, 10, 6, 0, 0, 0];
const DOT = [0, 0, 0, 0.5];

const SIGNS: Record<string, readonly Stroke[]> = {
  A: [
    [0, 0, 0, 7, 3, 10, 6, 7, 6, 0],
    [0, 3, 6, 3],
  ],
  B: [
    [0, 0, 0, 10, 5, 10, 5, 4],
    [0, 4, 7, 4, 7, 0, 0, 0],
  ],
  C: [[6, 10, 0, 10, 0, 0, 7, 0]],
  D: [[0, 0, 0, 10, 4, 10, 6, 8, 6, 2, 4, 0, 0, 0]],
  E: [
    [6, 10, 0, 10, 0, 0, 6, 0],
    [0, 4, 5, 4],
  ],
  F: [
    [6, 10, 0, 10, 0, 0],
    [0, 4, 5, 4],
  ],
  G: [[6, 10, 0, 10, 0, 0, 6, 0, 6, 5, 3, 5]],
  H: [
    [0, 0, 0, 10],
    [6, 0, 6, 10],
    [0, 6, 6, 6],
  ],
  I: [[0, 0, 0, 10]],
  J: [[5, 10, 5, 0, 0, 0, 0, 2]],
  K: [
    [0, 0, 0, 10],
    [0, 3, 6, 9, 6, 10],
    [2, 5, 6, 1, 6, 0],
  ],
  L: [[0, 10, 0, 0, 5, 0]],
  M: [
    [0, 0, 0, 10],
    [0, 9, 4, 5, 8, 9],
    [8, 0, 8, 10],
  ],
  N: [
    [0, 0, 0, 10],
    [0, 7, 6, 1],
    [6, 0, 6, 10],
  ],
  O: [RING],
  P: [[0, 0, 0, 10, 6, 10, 6, 4, 0, 4]],
  Q: [
    [0, 0, 0, 10, 6, 10, 6, 0, 0, 0],
    [6, 0, 8, 0],
  ],
  R: [
    [0, 0, 0, 10, 5, 10, 5, 6, 0, 6],
    [2, 6, 6, 2, 6, 0],
  ],
  S: [[6, 10, 0, 10, 0, 5, 6, 5, 6, 0, 0, 0]],
  T: [
    [0, 10, 6, 10],
    [3, 10, 3, 0],
  ],
  U: [[0, 10, 0, 0, 6, 0, 6, 10]],
  V: [[0, 10, 0, 3, 3, 0, 6, 3, 6, 10]],
  W: [
    [0, 0, 0, 10],
    [0, 2, 4, 6, 8, 2],
    [8, 0, 8, 10],
  ],
  X: [
    [0, 10, 0, 6, 6, 6, 6, 10],
    [0, 0, 0, 3, 3, 6, 6, 3, 6, 0],
  ],
  Y: [
    [0, 10, 0, 5, 6, 5, 6, 10],
    [3, 5, 3, 0],
  ],
  Z: [[0, 10, 6, 10, 6, 8, 0, 2, 0, 0, 6, 0]],
  0: [RING],
  1: [
    [0, 10, 2, 10, 2, 0],
    [0, 0, 4, 0],
  ],
  2: [[0.25, 8, 0.25, 10, 6, 10, 6, 7.75, 0.25, 2, 0.25, 0, 6, 0]],
  3: [
    [0, 10, 6, 10, 6, 0, 0, 0],
    [1, 5, 6, 5],
  ],
  4: [
    [0, 10, 0, 3, 6, 3],
    [6, 10, 6, 0],
  ],
  5: [[6, 10, 0, 10, 0, 6, 6, 6, 6, 0, 0, 0, 0, 2]],
  6: [[6, 10, 0, 10, 0, 0, 6, 0, 6, 6, 0, 6]],
  7: [[0, 10, 6, 10, 6, 0]],
  8: [
    [0, 0, 0, 10, 6, 10, 6, 0, 0, 0],
    [0, 6, 6, 6],
  ],
  9: [[0, 0, 6, 0, 6, 10, 0, 10, 0, 5, 6, 5]],
  ".": [DOT],
  ",": [[0, 0.5, 0, -1.5]],
  ":": [DOT, [0, 6, 0, 6.5]],
  "!": [DOT, [0, 4, 0, 10]],
  "?": [
    [0, 8, 0, 10, 6, 10, 6, 7.75, 3, 4.75],
    [3, 0, 3, 0.5],
  ],
  "-": [[0, 5, 3, 5]],
  "+": [
    [3, 2, 3, 8],
    [0, 5, 6, 5],
  ],
  "=": [
    [0, 3, 6, 3],
    [0, 7, 6, 7],
  ],
  "/": [[0, 0, 0, 2, 6, 8, 6, 10]],
  "'": [[0, 10, 0, 8]],
};

/** Where an N does not fit in, this one often does. */
const STEEP_N: readonly Stroke[] = [
  [0, 0, 0, 10],
  [0, 9, 6, 1],
  [6, 0, 6, 10],
];

/** How the pen goes for a sign, or nothing if this lab does not know it. */
export function strokesOf(sign: string, height: number, hand: Hand): readonly Stroke[] | null {
  // An accent is left out. What is left can still be read.
  const plain = sign
    .toUpperCase()
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "");
  if (plain === "N" && hand.steep) return STEEP_N;
  return SIGNS[plain] ?? hangul(sign.normalize("NFC"), height, hand);
}
