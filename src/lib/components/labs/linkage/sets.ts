/** Nine points to begin with, in millimetres from the middle of the paper. */
import type { Point } from "$lib/engine/ground/planar";
import type { Random } from "$lib/engine/random";

const along = (numbers: readonly number[]): Point[] =>
  Array.from({ length: numbers.length / 2 }, (_, i) => [numbers[2 * i], numbers[2 * i + 1]]);

/** For all but the last there is a machine that can be built. There, the points have to give way. */
export const sets: Record<string, readonly Point[]> = {
  "A step": along([
    -63.5, -18, -30.5, -19, -0.5, -17.5, 30, -18.5, 63.5, -19.5, 49.5, 7, 15.5, 21.5, -23, 19, -53,
    3,
  ]),
  "A bean": along([
    61.5, 16.5, 43, 25.5, 4, 18.5, -36.5, 24.5, -60, 20.5, -55.5, -8.5, -25, -33, 17.5, -35.5, 51.5,
    -14.5,
  ]),
  "An eight": along([
    24.5, 22, 48.5, 19, 51, -19.5, 28.5, -21, -9.5, -2, -38.5, 20, -52, 1.5, -40.5, -18.5, -11.5,
    -4.5,
  ]),
  "A heart": along([
    1, 27, 28, 31.5, 47.5, 18.5, 34, -9, 7.5, -28, -11.5, -25, -35.5, -4.5, -49, 22, -22.5, 32.5,
  ]),
  "A drop": along([
    55, 4, 23.5, 19, -19, 28.5, -52.5, 19, -61.5, -5, -41.5, -25, -2.5, -27, 38, -13, 60.5, -1,
  ]),
};

/** Nine points anywhere, but none of them close to another. */
export function scattered(random: Random): Point[] {
  const points: Point[] = [];
  while (points.length < 9) {
    const point: Point = [Math.round(160 * random() - 80), Math.round(100 * random() - 50)];
    if (points.every(([x, y]) => Math.hypot(x - point[0], y - point[1]) > 16)) points.push(point);
  }
  return points;
}
