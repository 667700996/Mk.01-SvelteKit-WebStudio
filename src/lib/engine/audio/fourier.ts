/** The fast Fourier transform (Cooley and Tukey, 1965), in place, for sizes that are powers of two. */
export function createFFT(size: number) {
  const bits = Math.log2(size);
  const turned = Uint32Array.from({ length: size }, (_, i) => {
    let reversed = 0;
    for (let bit = 0; bit < bits; bit++) if ((i >> bit) & 1) reversed |= 1 << (bits - 1 - bit);
    return reversed;
  });
  const cos = Float64Array.from({ length: size / 2 }, (_, i) => Math.cos((2 * Math.PI * i) / size));
  const sin = Float64Array.from({ length: size / 2 }, (_, i) => Math.sin((2 * Math.PI * i) / size));

  /** Swap the two arrays and it goes back, `size` times too large. */
  return (re: Float64Array, im: Float64Array) => {
    for (let i = 0; i < size; i++) {
      const j = turned[i];
      if (j <= i) continue;
      const [a, b] = [re[i], im[i]];
      re[i] = re[j];
      im[i] = im[j];
      re[j] = a;
      im[j] = b;
    }
    // Pairs first: their turns are all 1, and multiplying by it would be a waste.
    for (let i = 0; i < size; i += 2) {
      const [x, y] = [re[i + 1], im[i + 1]];
      re[i + 1] = re[i] - x;
      im[i + 1] = im[i] - y;
      re[i] += x;
      im[i] += y;
    }
    for (let half = 2, step = size / 4; half < size; half *= 2, step /= 2)
      for (let k = 0; k < half; k++) {
        const c = cos[k * step];
        const s = sin[k * step];
        for (let i = k; i < size; i += 2 * half) {
          const j = i + half;
          const x = re[j] * c + im[j] * s;
          const y = im[j] * c - re[j] * s;
          re[j] = re[i] - x;
          im[j] = im[i] - y;
          re[i] += x;
          im[i] += y;
        }
      }
  };
}
