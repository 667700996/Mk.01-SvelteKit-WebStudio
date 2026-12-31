/**
 * From modes to sound. A blow gives every mode a push as large as its shape is
 * under the mallet; from then on each rings alone, at its own pitch, and dies
 * away in its own time. The sum is the sound; the picture sums the same modes.
 */

export interface Voice {
  /** Hz, one per mode. */
  pitches: Float64Array;
  /** e-foldings per second, one per mode. */
  decays: Float64Array;
}

/** How much faster a mode dies than the lowest, per octave-like ratio of pitch above it. */
const HEAVIER = 0.55;

/**
 * Pitches go as √λ. `base` is the lowest λ of the whole word, which sounds at
 * `lowest` Hz, so letters keep their intervals; `ring` is how many seconds a
 * mode at that pitch takes to fall to 1/e.
 */
export function voice(values: ArrayLike<number>, base: number, lowest: number, ring: number) {
  const pitches = Float64Array.from(values, (value) => lowest * Math.sqrt(value / base));
  const decays = pitches.map((pitch) => (1 + HEAVIER * (pitch / lowest - 1)) / ring);
  return { pitches, decays } satisfies Voice;
}

/**
 * The push a blow at (x, y) gives each mode: its shape averaged under a mallet
 * of radius `soft`, in cells. A soft mallet covers the ripples of high modes,
 * which cancel under it, so it sounds dull for the reason a real one does.
 */
export function blow(
  { cells, shapes, width }: { cells: Int32Array; shapes: Float32Array; width: number },
  x: number,
  y: number,
  soft: number,
) {
  const n = cells.length;
  const modes = shapes.length / n;
  const push = new Float64Array(modes);
  let total = 0;
  for (let i = 0; i < n; i++) {
    const dx = (cells[i] % width) - x;
    const dy = Math.floor(cells[i] / width) - y;
    const far = (dx * dx + dy * dy) / (soft * soft);
    if (far > 9) continue;
    const weight = Math.exp(-far);
    total += weight;
    for (let k = 0; k < modes; k++) push[k] += weight * shapes[k * n + i];
  }
  if (total > 0) for (let k = 0; k < modes; k++) push[k] /= total;
  return push;
}

/**
 * Where to hit a skin for each of its `count` lowest modes: the cells where that
 * mode has the largest share of the blow. A letter with a chord keeps its notes
 * in different places, as a steel pan does.
 */
export function mallets(
  skin: { cells: Int32Array; shapes: Float32Array; width: number },
  count: number,
  soft: number,
) {
  const n = skin.cells.length;
  return Array.from({ length: count }, (_, k) => {
    const shape = skin.shapes.subarray(k * n, (k + 1) * n);
    const top = shape.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
    let [best, purest] = [0, -1];
    for (let i = 0; i < n; i++) {
      // Every fifth cell of those that move enough: a mallet covers far more than one.
      if (i % 5 || Math.abs(shape[i]) < 0.5 * top) continue;
      const cell = skin.cells[i];
      const push = blow(skin, cell % skin.width, Math.floor(cell / skin.width), soft);
      const share = push[k] ** 2 / push.reduce((sum, p) => sum + p * p, 0);
      if (share > purest) [best, purest] = [cell, share];
    }
    return best;
  });
}

/**
 * The sound itself: Σ gain e^(−decay t) sin(2π pitch t). Each sine is a
 * two-term recurrence, y[n] = 2r cos θ · y[n−1] − r² · y[n−2], so a sample
 * costs two multiplications a mode and no call to sin(). Each waits on its own
 * last sample, so four abreast take little longer than one.
 */
export function synthesise(
  { pitches, decays }: Voice,
  gains: ArrayLike<number>,
  rate: number,
  seconds: number,
) {
  const out = new Float32Array(Math.ceil(rate * seconds));
  // Above the limit it would fold back down.
  const heard = [...pitches.keys()].filter((k) => pitches[k] < 0.45 * rate && gains[k] !== 0);
  const [a, b, y] = [0, 1, 2].map(() => new Float64Array(4));
  for (let from = 0; from < heard.length; from += 4) {
    let end = 1;
    for (let lane = 0; lane < 4; lane++) {
      const k = heard[from + lane];
      a[lane] = b[lane] = y[lane] = 0;
      if (k === undefined) continue;
      const angle = (2 * Math.PI * pitches[k]) / rate;
      const keep = Math.exp(-decays[k] / rate);
      a[lane] = 2 * keep * Math.cos(angle);
      b[lane] = -keep * keep;
      y[lane] = gains[k] * keep * Math.sin(angle);
      // Below a thousandth of its start a mode is silent. Stop there.
      end = Math.max(end, Math.min(out.length, Math.ceil((7 / decays[k]) * rate)));
    }
    // Plain variables, read one by one and never whole numbers, or V8 keeps them in boxes.
    const a0 = a[0];
    const a1 = a[1];
    const a2 = a[2];
    const a3 = a[3];
    const b0 = b[0];
    const b1 = b[1];
    const b2 = b[2];
    const b3 = b[3];
    let y0 = y[0];
    let y1 = y[1];
    let y2 = y[2];
    let y3 = y[3];
    let x0 = -0;
    let x1 = -0;
    let x2 = -0;
    let x3 = -0;
    for (let i = 1; i < end; i++) {
      out[i] += y0 + y1 + y2 + y3;
      const z0 = a0 * y0 + b0 * x0;
      const z1 = a1 * y1 + b1 * x1;
      const z2 = a2 * y2 + b2 * x2;
      const z3 = a3 * y3 + b3 * x3;
      x0 = y0;
      x1 = y1;
      x2 = y2;
      x3 = y3;
      y0 = z0;
      y1 = z1;
      y2 = z2;
      y3 = z3;
    }
  }
  // However long it rings, it ends at zero, or the end would click.
  const fade = Math.min(out.length, Math.ceil(rate / 10));
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}
