/**
 * The distance from every pixel to the edge of a drawn shape, positive inside.
 *
 * Lower envelopes of parabolas, along the rows and then the columns, give the distance to the
 * middle of the nearest pixel that is out (or in): P. Felzenszwalb and D. Huttenlocher, "Distance
 * Transforms of Sampled Functions," 2012. The opacity of a pixel that the edge runs through says
 * how far in it lies, so the edge is in the right place, and a point far from it is off by half a
 * pixel.
 */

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
