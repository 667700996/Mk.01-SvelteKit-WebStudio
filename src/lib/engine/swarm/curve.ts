/**
 * The Hilbert curve goes through every cell of a grid once, and what lies near each other along it
 * lies near each other in the plane: a quick way to sort places, and to pair two pictures.
 */

/** Cells along a side of the grid. A power of two. */
const SIDE = 1024;

/** How far along the curve a cell is, in cells. */
export function alongCurve(side: number, x: number, y: number): number {
  let along = 0;
  for (let s = side >> 1; s > 0; s >>= 1) {
    const right = (x & s) > 0 ? 1 : 0;
    const low = (y & s) > 0 ? 1 : 0;
    along += s * s * ((3 * right) ^ low);
    // Every quarter has the same curve again, turned so that it goes on from the one before.
    if (!low) {
      if (right) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
  }
  return along;
}

/** The places in the order in which the curve comes by. They are x and y, one after the other. */
export function curveOrder(places: ArrayLike<number>): Uint32Array {
  const count = places.length / 2;
  let [low, high] = [Infinity, -Infinity];
  for (let i = 0; i < places.length; i++) {
    low = Math.min(low, places[i]);
    high = Math.max(high, places[i]);
  }
  const scale = (SIDE - 1) / (high - low || 1);
  const keys = Float64Array.from({ length: count }, (_, i) =>
    alongCurve(
      SIDE,
      Math.round((places[2 * i] - low) * scale),
      Math.round((places[2 * i + 1] - low) * scale),
    ),
  );
  return Uint32Array.from(keys.keys()).sort((a, b) => keys[a] - keys[b]);
}
