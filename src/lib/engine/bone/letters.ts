/** The word on the sheet: fine, as it is seen and cut, and as coarse as the plate that is grown around it. */
import { toSvg } from "../ground/outline";
import { rasteriseWord } from "../word";
import { HIGH, spread, WIDE } from "./sheet";

/** Letters are kept on a grid this much finer than a millimetre. */
export const FINER = 4;
const [ACROSS, UP] = [WIDE * FINER, HIGH * FINER];

export interface Letters {
  word: string;
  /** From 0 to 255, for every quarter of a millimetre, row by row from the bottom. */
  fine: Uint8Array;
  /** From 0 to 1, for every millimetre. */
  coarse: Float32Array;
}

/** The mean of all that lies in each millimetre. */
export function coarsened(fine: ArrayLike<number>): Float32Array {
  const coarse = new Float32Array(WIDE * HIGH);
  for (let y = 0; y < UP; y++)
    for (let x = 0; x < ACROSS; x++)
      coarse[Math.floor(y / FINER) * WIDE + Math.floor(x / FINER)] +=
        fine[y * ACROSS + x] / FINER ** 2;
  return coarse;
}

export function lettersOf(word: string, family: string): Letters {
  const font = (px: number) => `700 ${px}px ${family}`;
  const { coverage } = rasteriseWord(word, ACROSS, UP, font, 1);
  return { word, fine: Uint8Array.from(coverage, (c) => 255 * c), coarse: coarsened(coverage) };
}

/** The outline of the letters and the bone around them as a drawing, in millimetres. */
export function outlined({ fine }: Letters, shape: Float32Array): string {
  const all = new Float32Array(ACROSS * UP);
  spread(shape, WIDE, all, ACROSS);
  const alpha = new Uint8Array(ACROSS * UP);
  for (let y = 0; y < UP; y++)
    for (let x = 0; x < ACROSS; x++) {
      const i = y * ACROSS + x;
      // Drawings run from the top.
      alpha[(UP - 1 - y) * ACROSS + x] = Math.max(fine[i], all[i]);
    }
  return toSvg(alpha, ACROSS, UP, 0, 1 / FINER);
}
