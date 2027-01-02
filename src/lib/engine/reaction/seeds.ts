/**
 * Seeds: short lines of catalyst, half as much as there was food, where half of the food is gone.
 * The edge is soft, so that a part of a cell always makes a little difference.
 */
import type { Box, Dish } from "./grow";

/** From x and y to x and y, in cells. */
export type Seed = readonly [number, number, number, number];

/** How far a seed reaches to its sides, and how wide its edge is, in cells. */
const THICK = 1.4;
const EDGE = 1.6;
const FULL = 0.5;

/** How far a point is from a line between two others, where on it is nearest, and in which direction. */
function nearestOn([ax, ay, bx, by]: Seed, x: number, y: number) {
  const [dx, dy] = [bx - ax, by - ay];
  const size = dx * dx + dy * dy;
  const part = size ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / size)) : 0;
  const [ex, ey] = [x - ax - part * dx, y - ay - part * dy];
  return { away: Math.sqrt(ex * ex + ey * ey), part, ex, ey };
}
/** How much of a cell a seed covers that is so far away, and how that changes with the distance. */
function covered(away: number): [cover: number, slope: number] {
  const inside = (THICK + EDGE / 2 - away) / EDGE;
  if (inside <= 0) return [0, 0];
  if (inside >= 1) return [1, 0];
  return [inside * inside * (3 - 2 * inside), (-6 * inside * (1 - inside)) / EDGE];
}

/** Goes over all cells inside of the rim that a seed may reach. */
function* cells({ width, height }: Box, [ax, ay, bx, by]: Seed): Generator<[number, number]> {
  const reach = THICK + EDGE / 2;
  const clip = (v: number, most: number) => Math.min(most - 2, Math.max(1, Math.round(v)));
  const [left, right] = [
    clip(Math.min(ax, bx) - reach, width),
    clip(Math.max(ax, bx) + reach, width),
  ];
  const [top, bottom] = [
    clip(Math.min(ay, by) - reach, height),
    clip(Math.max(ay, by) + reach, height),
  ];
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) yield [x, y];
}

/** How much every cell is left bare. Two seeds that lie on each other do not make more. */
function bareOf(box: Box, seeds: readonly Seed[]): Float64Array {
  const bare = new Float64Array(box.width * box.height).fill(1);
  for (const seed of seeds)
    for (const [x, y] of cells(box, seed))
      bare[y * box.width + x] *= 1 - covered(nearestOn(seed, x, y).away)[0];
  return bare;
}

export function sow(box: Box, seeds: readonly Seed[]): Dish {
  const bare = bareOf(box, seeds);
  return {
    food: Float32Array.from(bare, (free) => 1 - FULL * (1 - free)),
    catalyst: Float32Array.from(bare, (free) => FULL * (1 - free)),
  };
}

/** From how much worse a little more of each substance makes the end to how much worse moving a seed does. */
export function slopesOf(
  box: Box,
  seeds: readonly Seed[],
  blame: { food: Float64Array; catalyst: Float64Array },
): Seed[] {
  const bare = bareOf(box, seeds);
  return seeds.map((seed) => {
    const slopes: [number, number, number, number] = [0, 0, 0, 0];
    for (const [x, y] of cells(box, seed)) {
      const { away, part, ex, ey } = nearestOn(seed, x, y);
      const [cover, slope] = covered(away);
      if (!slope) continue;
      const i = y * box.width + x;
      // More of this seed counts only where no other one lies already.
      const others = bare[i] / (1 - cover);
      const worse = (FULL * (blame.catalyst[i] - blame.food[i]) * others * slope) / (away || 1);
      slopes[0] -= worse * ex * (1 - part);
      slopes[1] -= worse * ey * (1 - part);
      slopes[2] -= worse * ex * part;
      slopes[3] -= worse * ey * part;
    }
    return slopes;
  });
}
