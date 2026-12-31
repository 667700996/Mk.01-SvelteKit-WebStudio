/**
 * The distance from every pixel to the edge of a drawn shape, positive inside.
 *
 * Two passes of lower envelopes of parabolas, one along the rows and one along
 * the columns, give the distance to the middle of the nearest pixel that is out (or in):
 * P. Felzenszwalb and D. Huttenlocher, "Distance Transforms of Sampled
 * Functions," Theory of Computing 8, 2012. A pixel that the edge runs through is
 * not wholly either, and its opacity says how far in it lies. The edge itself is
 * then in the right place, and a point far from it is off by half a pixel at most.
 */

/** A field read between its points, and held at its rim. */
export function between(field: ArrayLike<number>, width: number, height: number) {
  return (x: number, y: number) => {
    const u = Math.min(width - 1.001, Math.max(0, x));
    const v = Math.min(height - 1.001, Math.max(0, y));
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [a, b] = [u - i, v - j];
    const at = j * width + i;
    const top = field[at] * (1 - a) + field[at + 1] * a;
    const bottom = field[at + width] * (1 - a) + field[at + width + 1] * a;
    return top * (1 - b) + bottom * b;
  };
}

/** Replaces f by min over q of f(q) + (p − q)², along every line of a grid. */
function envelopes(grid: Float64Array, width: number, height: number) {
  const most = Math.max(width, height);
  const f = new Float64Array(most);
  const root = new Int32Array(most);
  const from = new Float64Array(most + 1);
  const line = (start: number, step: number, length: number) => {
    for (let i = 0; i < length; i++) f[i] = grid[start + i * step];
    let k = 0;
    root[0] = 0;
    from[0] = -Infinity;
    from[1] = Infinity;
    for (let q = 1; q < length; q++) {
      const value = f[q] + q * q;
      let last = root[k];
      let s = (value - f[last] - last * last) / (2 * (q - last));
      while (s <= from[k]) {
        last = root[--k];
        s = (value - f[last] - last * last) / (2 * (q - last));
      }
      root[++k] = q;
      from[k] = s;
      from[k + 1] = Infinity;
    }
    for (let p = 0, k = 0; p < length; p++) {
      while (from[k + 1] < p) k += 1;
      grid[start + p * step] = f[root[k]] + (p - root[k]) ** 2;
    }
  };
  for (let x = 0; x < width; x++) line(x, width, height);
  for (let y = 0; y < height; y++) line(y * width, 1, width);
}

/** Opacity 0…255 to a signed distance in pixels. */
export function distances(alpha: Uint8Array, width: number, height: number): Float32Array {
  // Not infinite: two of those would meet nowhere.
  const FAR = 1e12;
  const inward = new Float64Array(alpha.length);
  const outward = new Float64Array(alpha.length);
  alpha.forEach((a, i) => {
    const over = a / 255 - 0.5;
    inward[i] = a === 0 ? 0 : a === 255 ? FAR : Math.max(0, over) ** 2;
    outward[i] = a === 255 ? 0 : a === 0 ? FAR : Math.max(0, -over) ** 2;
  });
  envelopes(inward, width, height);
  envelopes(outward, width, height);
  return Float32Array.from(inward, (d, i) => Math.sqrt(d) - Math.sqrt(outward[i]));
}
