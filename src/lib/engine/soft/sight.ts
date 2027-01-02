/** Where the eye sees what hangs on the bench, all of it: from millimetres to pixels, and back. */
import type { Point } from "../ground/planar";
import type { Frame } from "./picture";

export const SIDE = 46;
const BELOW = 58;
const ABOVE = 34;
/** A short word is seen from no nearer than one that is so wide. */
const NARROWEST = 300;

interface Size {
  width: number;
  height: number;
}

/** For a word that is so `wide`, under a rail so high above its line. */
export function sightOf({ width, height }: Size, wide: number, rail: number) {
  const high = rail + ABOVE + BELOW;
  /** Pixels for a millimetre, and the millimetre in the middle of the canvas. */
  const each = Math.min(width / (Math.max(wide, NARROWEST) + 2 * SIDE), height / high);
  const middle: Point = [wide / 2, (rail + ABOVE - BELOW) / 2];
  return {
    frame: { middle, scale: [(2 * each) / width, (2 * each) / height] } as Frame,
    seenAt: ([x, y]: Point): Point => [
      width / 2 + each * (x - middle[0]),
      height / 2 - each * (y - middle[1]),
    ],
    placeAt: ([x, y]: Point): Point => [
      middle[0] + (x - width / 2) / each,
      middle[1] - (y - height / 2) / each,
    ],
  };
}
