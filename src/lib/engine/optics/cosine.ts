/**
 * The fast cosine transform, and the one equation this engine solves with it. Where nothing may
 * cross the edges, cosines are the natural waves, and Poisson's equation is a division per wave: a
 * grid of n points is solved exactly in n log n steps.
 */

/** Tables for a complex transform of `n` points, a power of two. */
interface Plan {
  n: number;
  /** cos and sin of 2πk/n, k < n/2. */
  cos: Float64Array;
  sin: Float64Array;
  /** Where the bit-reversed order puts each point. */
  order: Uint32Array;
  /** cos and sin of πk/2n, the turn between a Fourier and a cosine coefficient. */
  turnCos: Float64Array;
  turnSin: Float64Array;
}

const plans = new Map<number, Plan>();

function planFor(n: number): Plan {
  const known = plans.get(n);
  if (known) return known;
  if (n < 2 || n & (n - 1)) throw new RangeError(`A side of ${n} is not a power of two.`);
  const plan: Plan = {
    n,
    cos: Float64Array.from({ length: n / 2 }, (_, k) => Math.cos((2 * Math.PI * k) / n)),
    sin: Float64Array.from({ length: n / 2 }, (_, k) => Math.sin((2 * Math.PI * k) / n)),
    order: new Uint32Array(n),
    turnCos: Float64Array.from({ length: n }, (_, k) => Math.cos((Math.PI * k) / (2 * n))),
    turnSin: Float64Array.from({ length: n }, (_, k) => Math.sin((Math.PI * k) / (2 * n))),
  };
  const bits = Math.log2(n);
  for (let i = 0; i < n; i++)
    for (let b = 0; b < bits; b++) if (i & (1 << b)) plan.order[i] |= 1 << (bits - 1 - b);
  plans.set(n, plan);
  return plan;
}

/** In place, unnormalised. `sign` −1 transforms, +1 goes back. */
function fourier({ n, cos, sin, order }: Plan, re: Float64Array, im: Float64Array, sign: 1 | -1) {
  for (let i = 0; i < n; i++) {
    const j = order[i];
    if (j <= i) continue;
    [re[i], re[j]] = [re[j], re[i]];
    [im[i], im[j]] = [im[j], im[i]];
  }
  for (let size = 2; size <= n; size *= 2) {
    const half = size / 2;
    const stride = n / size;
    for (let start = 0; start < n; start += size)
      for (let k = 0, t = 0; k < half; k++, t += stride) {
        const a = start + k;
        const b = a + half;
        const s = sign * sin[t];
        const x = re[b] * cos[t] - im[b] * s;
        const y = re[b] * s + im[b] * cos[t];
        re[b] = re[a] - x;
        im[b] = im[a] - y;
        re[a] += x;
        im[a] += y;
      }
  }
}

/** Transforms the lines of a grid along one axis, two at a time: one rides as the real part and one
 * as the imaginary part of the same Fourier transform (Makhoul, 1980). DCT-II, or its exact
 * inverse. */
function along(
  field: Float64Array,
  n: number,
  lines: number,
  step: number,
  apart: number,
  inverse: boolean,
) {
  const plan = planFor(n);
  const { turnCos, turnSin } = plan;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let line = 0; line < lines; line += 2) {
    const a = line * apart;
    const b = Math.min(line + 1, lines - 1) * apart;
    if (!inverse) {
      for (let i = 0; i < n; i++) {
        // Even points forwards, then odd points backwards.
        const from = (2 * i < n ? 2 * i : 2 * (n - i) - 1) * step;
        re[i] = field[a + from];
        im[i] = field[b + from];
      }
      fourier(plan, re, im, -1);
      for (let k = 0; k < n; k++) {
        const m = (n - k) % n;
        const [c, s] = [turnCos[k], turnSin[k]];
        field[a + k * step] = ((re[k] + re[m]) * c + (im[k] - im[m]) * s) / 2;
        field[b + k * step] = ((im[k] + im[m]) * c - (re[k] - re[m]) * s) / 2;
      }
    } else {
      for (let k = 0; k < n; k++) {
        const [c, s] = [turnCos[k], turnSin[k]];
        const [ak, am] = [field[a + k * step], k ? field[a + (n - k) * step] : 0];
        const [bk, bm] = [field[b + k * step], k ? field[b + (n - k) * step] : 0];
        const [ar, ai] = [ak * c + am * s, ak * s - am * c];
        const [br, bi] = [bk * c + bm * s, bk * s - bm * c];
        re[k] = ar - bi;
        im[k] = ai + br;
      }
      fourier(plan, re, im, 1);
      for (let i = 0; i < n; i++) {
        const to = (2 * i < n ? 2 * i : 2 * (n - i) - 1) * step;
        field[a + to] = re[i] / n;
        field[b + to] = im[i] / n;
      }
    }
  }
}

/** DCT-II of a grid, in place: field[y · width + x] → coefficient of cos(πk(x+½)/width) cos(πl(y+½)/height). */
export function cosineTransform(field: Float64Array, width: number, height: number) {
  along(field, width, height, 1, width, false);
  along(field, height, width, width, 1, false);
}

export function inverseCosineTransform(field: Float64Array, width: number, height: number) {
  along(field, height, width, width, 1, true);
  along(field, width, height, 1, width, true);
}

/** Solves −∇²u = f in place, on cells `side` across, with no slope at the
 * edges. The mean of f has no answer and is dropped; the mean of u is zero. */
export function solvePoisson(field: Float64Array, width: number, height: number, side: number) {
  cosineTransform(field, width, height);
  const alongX = Float64Array.from(
    { length: width },
    (_, k) => 2 - 2 * Math.cos((Math.PI * k) / width),
  );
  for (let l = 0; l < height; l++) {
    const y = 2 - 2 * Math.cos((Math.PI * l) / height);
    for (let k = 0; k < width; k++) {
      const wave = alongX[k] + y;
      field[l * width + k] = wave === 0 ? 0 : (field[l * width + k] * side * side) / wave;
    }
  }
  inverseCosineTransform(field, width, height);
}

/** Spreads a field as heat would spread, over so many cells, so that what is finer than that is gone. */
export function soften(field: Float64Array, width: number, height: number, cells: number) {
  const soft = field.slice();
  cosineTransform(soft, width, height);
  for (let l = 0; l < height; l++)
    for (let k = 0; k < width; k++) {
      const wave = Math.hypot((Math.PI * k) / width, (Math.PI * l) / height);
      soft[l * width + k] *= Math.exp(-((cells * wave) ** 2) / 2);
    }
  inverseCosineTransform(soft, width, height);
  return soft;
}
