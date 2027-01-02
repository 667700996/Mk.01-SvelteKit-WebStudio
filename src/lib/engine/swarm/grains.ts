/** Where the grains stand: spread over a shape so that none has less room than another. */
import { curveOrder } from "./curve";

/** The middle of every spot of ink, x and y one after the other. */
function spotsOf(ink: Uint8Array, width: number): Float64Array {
  const spots: number[] = [];
  ink.forEach((v, i) => v > 127 && spots.push((i % width) + 0.5, Math.floor(i / width) + 0.5));
  return Float64Array.from(spots);
}

/** Times that every grain goes to the middle of what is nearest to it. */
const ROUNDS = 24;

/** Spreads grains over the ink of a picture, in its own units. They begin one after the other along
 * a curve through all of it. Then every spot of ink goes to the nearest grain, and every grain to
 * the middle of its own, again and again (Lloyd, 1982). */
export function spread(ink: Uint8Array, width: number, count: number): Float64Array {
  const spots = spotsOf(ink, width);
  const all = spots.length / 2;
  const grains = new Float64Array(2 * count);
  if (!all) return grains;
  const order = curveOrder(spots);
  for (let i = 0; i < count; i++) {
    const spot = order[Math.floor(((i + 0.5) * all) / count)];
    // With more grains than spots, several begin in one: a little apart, or they would stay together.
    grains[2 * i] = spots[2 * spot] + 0.4 * Math.cos(i);
    grains[2 * i + 1] = spots[2 * spot + 1] + 0.4 * Math.sin(i);
  }
  const height = Math.ceil(ink.length / width);
  // A box holds about two grains, so that one need not look far for the nearest.
  const box = Math.max(1, Math.sqrt((2 * all) / count));
  const [across, down] = [Math.ceil(width / box), Math.ceil(height / box)];
  const boxOf = (x: number, y: number) =>
    Math.min(down - 1, Math.max(0, Math.floor(y / box))) * across +
    Math.min(across - 1, Math.max(0, Math.floor(x / box)));
  const first = new Int32Array(across * down);
  const next = new Int32Array(count);
  const sums = new Float64Array(3 * count);
  for (let round = 0; round < ROUNDS; round++) {
    first.fill(-1);
    for (let i = 0; i < count; i++) {
      const at = boxOf(grains[2 * i], grains[2 * i + 1]);
      next[i] = first[at];
      first[at] = i;
    }
    sums.fill(0);
    for (let n = 0; n < all; n++) {
      const [x, y] = [spots[2 * n], spots[2 * n + 1]];
      const [col, row] = [Math.floor(x / box), Math.floor(y / box)];
      let [best, least] = [-1, Infinity];
      // Ring by ring, until nothing farther out can be nearer.
      for (let ring = 0; ring < across + down && (ring - 1) * box <= Math.sqrt(least); ring++)
        for (let v = row - ring; v <= row + ring; v++) {
          if (v < 0 || v >= down) continue;
          const edge = v === row - ring || v === row + ring;
          for (let u = col - ring; u <= col + ring; u += edge ? 1 : 2 * ring || 1) {
            if (u < 0 || u >= across) continue;
            for (let i = first[v * across + u]; i >= 0; i = next[i]) {
              const far = (grains[2 * i] - x) ** 2 + (grains[2 * i + 1] - y) ** 2;
              if (far < least) [best, least] = [i, far];
            }
          }
        }
      sums[3 * best] += x;
      sums[3 * best + 1] += y;
      sums[3 * best + 2]++;
    }
    for (let i = 0; i < count; i++) {
      const own = sums[3 * i + 2];
      if (own) [grains[2 * i], grains[2 * i + 1]] = [sums[3 * i] / own, sums[3 * i + 1] / own];
    }
  }
  return grains;
}

/** Turns by this much from one seed of a sunflower to the next (Vogel, 1979). */
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** A round heap of grains, each with as much room as the others. */
export const heap = (count: number, [x, y]: readonly [number, number], radius: number) =>
  Float64Array.from({ length: 2 * count }, (_, n) => {
    const i = n >> 1;
    const far = radius * Math.sqrt((i + 0.5) / count);
    return n & 1 ? y + far * Math.sin(i * GOLDEN) : x + far * Math.cos(i * GOLDEN);
  });
