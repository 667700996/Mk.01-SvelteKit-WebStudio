/** How much of the room around it every point of a surface sees, which is how bright it is without a lamp. */
import type { Room } from "./skin";

/** Directions over the whole sphere, evenly spread (Fibonacci). */
const RAYS = Array.from({ length: 32 }, (_, i) => {
  const z = 1 - (2 * i + 1) / 32;
  const turn = i * Math.PI * (3 - Math.sqrt(5));
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(turn), r * Math.sin(turn), z] as const;
});

/** Cells from one look to the next along a ray, and where it stops to look. */
const STRIDE = 2;
const FAR = 26;
/** A ray that runs along the surface more than this, as the cosine with its normal, is left out. */
const FLAT = 0.1;

/** Looks out of the surface in a few directions, and counts what is in the way. */
export function opennessOf(
  { cells, side, height, steps }: Room,
  points: Float32Array,
  normals: Float32Array,
) {
  const [, wide, layer] = steps;
  const blocked = (x: number, y: number, z: number, [dx, dy, dz]: (typeof RAYS)[number]) => {
    for (let t = STRIDE; t < FAR; t += STRIDE) {
      const [u, v, w] = [(x + dx * t) | 0, (y + dy * t) | 0, (z + dz * t) | 0];
      if (u <= 0 || v <= 0 || w <= 0 || u > side || v > side || w > height) return false;
      if (cells[w * layer + v * wide + u]) return true;
    }
    return false;
  };
  return Float32Array.from({ length: points.length / 3 }, (_, i) => {
    const p = 3 * i;
    // One cell off the surface, and one more for the empty rim.
    const [x, y, z] = [0, 1, 2].map((n) => points[p + n] + normals[p + n] + 1);
    let [free, all] = [0, 0];
    for (const ray of RAYS) {
      const facing = ray[0] * normals[p] + ray[1] * normals[p + 1] + ray[2] * normals[p + 2];
      if (facing <= FLAT) continue;
      all += facing;
      if (!blocked(x, y, z, ray)) free += facing;
    }
    return all ? free / all : 1;
  });
}
