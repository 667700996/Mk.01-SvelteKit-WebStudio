/**
 * The Hilbert curve visits every cell of a 2ⁿ×2ⁿ grid exactly once, and cells
 * close along the curve are close on the plane. Sorting two point clouds by
 * Hilbert index and pairing them in order is an O(n log n) assignment that
 * preserves locality — the reason one word can melt into another without
 * particles crossing the whole canvas.
 */

/** (x, y) in [0, n)² → distance along the curve. `n` must be a power of two. */
export function hilbertIndex(n: number, x: number, y: number): number {
  let d = 0;
  for (let s = n >> 1; s > 0; s >>= 1) {
    const rx = (x & s) > 0 ? 1 : 0;
    const ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    // Rotate the quadrant so the sub-curve is in standard orientation.
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
  }
  return d;
}

/** Distance along the curve → (x, y). The inverse of `hilbertIndex`. */
export function hilbertPoint(n: number, d: number): [number, number] {
  let x = 0;
  let y = 0;
  let t = d;
  for (let s = 1; s < n; s <<= 1) {
    const rx = 1 & (t >> 1);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
    x += s * rx;
    y += s * ry;
    t >>= 2;
  }
  return [x, y];
}

const ORDER = 1024;

/**
 * Indices of `points` (flat x,y pairs inside a `width`×`height` box) sorted
 * along a Hilbert curve laid over that box.
 */
export function hilbertOrder(points: Float32Array, width: number, height: number): Uint32Array {
  const count = points.length >> 1;
  const keys = new Float64Array(count);
  const scale = (ORDER - 1) / Math.max(width, height, 1);
  for (let i = 0; i < count; i++) {
    const x = Math.min(ORDER - 1, Math.max(0, Math.round(points[i * 2] * scale)));
    const y = Math.min(ORDER - 1, Math.max(0, Math.round(points[i * 2 + 1] * scale)));
    keys[i] = hilbertIndex(ORDER, x, y);
  }
  const order = new Uint32Array(count);
  for (let i = 0; i < count; i++) order[i] = i;
  return order.sort((a, b) => keys[a] - keys[b]);
}
