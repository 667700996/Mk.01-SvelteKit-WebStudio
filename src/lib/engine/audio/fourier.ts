/**
 * The fast Fourier transform (Cooley and Tukey, 1965), in place, for sizes that are powers of two.
 * It goes up by fours where it can: three turns where two rounds of pairs take four, and every
 * number fetched half as often, which counts for more. The turns of a round lie as they are needed.
 */
export function createFFT(size: number) {
  const bits = Math.log2(size);
  const turned = Uint32Array.from({ length: size }, (_, i) => {
    let reversed = 0;
    for (let bit = 0; bit < bits; bit++) if ((i >> bit) & 1) reversed |= 1 << (bits - 1 - bit);
    return reversed;
  });
  /** An odd number of doublings leaves one round of pairs, which is the cheapest at the start. */
  const pairs = bits % 2 === 1;
  const rounds: { quarter: number; turns: Float64Array }[] = [];
  for (let quarter = pairs ? 2 : 1; 4 * quarter <= size; quarter *= 4) {
    const turns = Float64Array.from({ length: 6 * quarter }, (_, i) => {
      const angle = (2 * Math.PI * Math.floor(i / 6) * (((i % 6) >> 1) + 1)) / (4 * quarter);
      return i % 2 ? Math.sin(angle) : Math.cos(angle);
    });
    rounds.push({ quarter, turns });
  }

  /** Swap the two arrays and it goes back, `size` times too large. */
  return (re: Float64Array, im: Float64Array) => {
    for (let i = 0; i < size; i++) {
      const j = turned[i];
      if (j <= i) continue;
      const a = re[i];
      const b = im[i];
      re[i] = re[j];
      im[i] = im[j];
      re[j] = a;
      im[j] = b;
    }
    if (pairs)
      for (let i = 0; i < size; i += 2) {
        const x = re[i + 1];
        const y = im[i + 1];
        re[i + 1] = re[i] - x;
        im[i + 1] = im[i] - y;
        re[i] += x;
        im[i] += y;
      }
    for (const { quarter, turns } of rounds)
      for (let k = 0; k < quarter; k++) {
        const c1 = turns[6 * k];
        const s1 = turns[6 * k + 1];
        const c2 = turns[6 * k + 2];
        const s2 = turns[6 * k + 3];
        const c3 = turns[6 * k + 4];
        const s3 = turns[6 * k + 5];
        for (let a = k; a < size; a += 4 * quarter) {
          // With its bits turned round, the second quarter comes third.
          const c = a + quarter;
          const b = c + quarter;
          const d = b + quarter;
          const br = re[b] * c1 + im[b] * s1;
          const bi = im[b] * c1 - re[b] * s1;
          const cr = re[c] * c2 + im[c] * s2;
          const ci = im[c] * c2 - re[c] * s2;
          const dr = re[d] * c3 + im[d] * s3;
          const di = im[d] * c3 - re[d] * s3;
          const evenR = re[a] + cr;
          const evenI = im[a] + ci;
          const oddR = re[a] - cr;
          const oddI = im[a] - ci;
          const sumR = br + dr;
          const sumI = bi + di;
          const restR = br - dr;
          const restI = bi - di;
          re[a] = evenR + sumR;
          im[a] = evenI + sumI;
          re[c] = oddR + restI;
          im[c] = oddI - restR;
          re[b] = evenR - sumR;
          im[b] = evenI - sumI;
          re[d] = oddR - restI;
          im[d] = oddI + restR;
        }
      }
  };
}
