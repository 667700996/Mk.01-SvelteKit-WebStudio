/**
 * The mathematics the inverse solver shares between its two implementations:
 * the GPU one the page runs (inverse.ts) and the float64 one the tests trust
 * (reference.ts). Pure functions, no GL, no DOM.
 *
 * In a box with free-slip walls every field is a sum of sines and cosines.
 * The component of velocity that runs into a wall must vanish there, so it is
 * a sine across the box and a cosine along the wall; a scalar is all cosines.
 * In that basis pressure projection is one line of algebra per mode, exact,
 * with no iteration to stop early.
 */

/** An orthonormal pair of bases on `n` cell centres, indexed [k · n + i]. */
export interface Basis {
  n: number;
  /** DCT-II: cos(πk(i + ½)/n), k = 0…n−1. */
  cos: Float64Array;
  /** DST-II on the same wave numbers. Its row 0 is empty: sin(0) is no wave. */
  sin: Float64Array;
}

export function createBasis(n: number): Basis {
  const cos = new Float64Array(n * n);
  const sin = new Float64Array(n * n);
  for (let k = 0; k < n; k++) {
    const scale = Math.sqrt((k === 0 ? 1 : 2) / n);
    for (let i = 0; i < n; i++) {
      const angle = (Math.PI * k * (i + 0.5)) / n;
      cos[k * n + i] = scale * Math.cos(angle);
      sin[k * n + i] = k === 0 ? 0 : scale * Math.sin(angle);
    }
  }
  return { n, cos, sin };
}

/** Wave number of mode k on n cells, in radians per cell. */
export const wave = (k: number, n: number) => (Math.PI * k) / n;

export interface InverseParams {
  /** Solver steps from the first frame to the word. */
  steps: number;
  /** Fraction of the grid's modes the flow may use; the ink always has all of them. */
  band: number;
  /** Viscosity, cells² per step. */
  viscosity: number;
  /** Smallest swirl the forces may use, in cells: at the first step and at the last. */
  coarse: number;
  fine: number;
  /** Typical change of the force per attempt, cells per step². */
  rate: number;
  /** Attempts the learning-rate schedule is laid out for. */
  attempts: number;
  /** Fraction of them at full speed, before the run to rest. */
  hold: number;
  /** How much ink made or lost on the way counts, per step. `TOTAL_WEIGHT` does it for the last frame. */
  drift: number;
}

export const inverseDefaults: InverseParams = {
  steps: 36,
  band: 0.6,
  viscosity: 0.05,
  coarse: 2.5,
  fine: 0.25,
  rate: 0.05,
  attempts: 100,
  hold: 0.4,
  drift: 5,
};

/** How many of the n modes along an axis the flow uses: an even number, for the shaders. */
export const bandwidth = ({ band }: InverseParams, n: number) =>
  Math.max(2, 2 * Math.round((n * band) / 2));

/** The reach of the forces at step k: broad strokes first, detail as the word closes. */
export const reach = ({ steps, coarse, fine }: InverseParams, k: number) =>
  coarse + (fine - coarse) * (steps > 1 ? k / (steps - 1) : 1);

/** Blur radii, in cells, at which the ink is compared with the word. */
export const LOSS_SCALES = [3, 1.5, 0.35] as const;

/** Extra weight of mode 0, the total: ink lost or made along the way is an error of its own. */
export const TOTAL_WEIGHT = 60;

/**
 * How much a mode of the error counts. Comparing blurred pictures as well as
 * sharp ones gives ink that is nowhere near its letter a slope to follow.
 */
export const lossWeight = (q2: number) =>
  LOSS_SCALES.reduce((sum, s) => sum + Math.exp(-s * s * q2), 1) + (q2 === 0 ? TOTAL_WEIGHT : 0);

/** Learning rate for attempt `i`: full speed, then a straight run to rest. */
export const schedule = ({ rate, attempts, hold }: InverseParams, i: number) =>
  rate * Math.min(1, Math.max(0.05, (attempts - i) / (attempts * (1 - hold))));

/** Coverage (0…1) of a cell by a horizontal bar with round ends, centred in the box. */
export const barCoverage = (dx: number, dy: number, half: number, radius: number) => {
  const outside = Math.max(Math.abs(dx) - Math.max(half - radius, 0), 0);
  return Math.min(1, Math.max(0, 0.5 - (Math.hypot(outside, dy) - radius)));
};

/**
 * The radius of a bar of ink, `half` cells to each side of the centre, that
 * holds exactly `mass` cells of it. An incompressible flow can neither make
 * ink nor destroy it, so the first frame must hold as much as the word needs.
 */
export function barRadius(width: number, height: number, half: number, mass: number) {
  let lo = 0;
  let hi = height / 2;
  for (let i = 0; i < 40; i++) {
    const radius = (lo + hi) / 2;
    let sum = 0;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        sum += barCoverage(x - (width - 1) / 2, y - (height - 1) / 2, half, radius);
    if (sum > mass) hi = radius;
    else lo = radius;
  }
  return (lo + hi) / 2;
}
