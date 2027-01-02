/**
 * Two quick ways to pair grains and places, to show what the shortest is worth: everybody takes
 * what is nearest, or both are sorted along a curve. And no way at all: by lot.
 */
import { curveOrder } from "./curve";
import type { Places } from "./pairs";

/** Every grain in turn takes the nearest place that is left. The last ones have to go far. */
export function nearest(from: Places, to: Places): Int32Array {
  const count = from.length / 2;
  const free = Array.from({ length: count }, (_, j) => j);
  return Int32Array.from({ length: count }, (_, i) => {
    let [best, least] = [0, Infinity];
    for (let n = 0; n < free.length; n++) {
      const x = from[2 * i] - to[2 * free[n]];
      const y = from[2 * i + 1] - to[2 * free[n] + 1];
      if (x * x + y * y < least) [best, least] = [n, x * x + y * y];
    }
    const place = free[best];
    free[best] = free[free.length - 1];
    free.pop();
    return place;
  });
}

/** The first along the curve goes to the first, the second to the second, and so on. */
export function inOrder(from: Places, to: Places): Int32Array {
  const [grains, places] = [curveOrder(from), curveOrder(to)];
  const pairs = new Int32Array(grains.length);
  grains.forEach((i, rank) => (pairs[i] = places[rank]));
  return pairs;
}

export function byLot(count: number, random: () => number): Int32Array {
  const pairs = Int32Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [pairs[i], pairs[other]] = [pairs[other], pairs[i]];
  }
  return pairs;
}
