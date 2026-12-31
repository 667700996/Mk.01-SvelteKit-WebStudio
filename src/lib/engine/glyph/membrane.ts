/**
 * The drum equation on any shape: −∇²φ = λφ inside, φ = 0 on the outline.
 * Every λ is a pitch the shape can sound, and its φ is how the skin moves.
 *
 *   discover    grid cells inside the outline, one list per connected piece
 *   factorise   A = L D Lᵀ inside an envelope that hugs the diagonal
 *   modes       Lanczos on A⁻¹, which meets the lowest pitches first
 *   countBelow  Sylvester's law of inertia: how many λ there are below σ
 *
 * Two things make it quick enough to run whenever you stop typing. A letter is a stroke:
 * number its cells in the order a wave would reach them, and neighbours are
 * about as far apart as the stroke is wide (twice that where the wave splits),
 * so the factors stay thin. And
 * the count is exact for the matrix, so a mode that Lanczos missed is noticed
 * and fetched.
 *
 * Pure functions, no DOM: the worker runs them, and so do the tests.
 */
import { mulberry32 } from "../random";

/** Above zero inside the shape, zero on its outline. Coordinates in cells. */
export type Level = (x: number, y: number) => number;

/** One connected piece of skin. */
export interface Membrane {
  /** Unknowns: grid points strictly inside. */
  readonly size: number;
  /** Grid index, y · width + x, of every unknown. */
  readonly cells: Int32Array;
  /** The matrix by rows, from column `first[i]` to the diagonal: values start at `start[i]`. */
  readonly first: Int32Array;
  readonly start: Int32Array;
  readonly values: Float64Array;
}

export interface Modes {
  /** λ in ascending order, per cell²: as many as asked for, and any equal to the last. */
  values: Float64Array;
  /** One shape per λ, of unit length, indexed as the membrane's cells. */
  shapes: Float64Array[];
  /** How many λ there really are up to the last one found, by inertia. */
  counted: number;
  /** Largest ‖Aφ − λφ‖ / λ. Each λ is at least this close to a true one of A. */
  residual: number;
}

/** No crossing is nearer than this fraction of a cell: 1/θ has to stay finite. */
const NEAREST = 1e-3;

/** Fraction of the way from an inside point to an outside one at which the outline crosses. */
export function crossing(level: Level, x: number, y: number, dx: number, dy: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (level(x + dx * mid, y + dy * mid) > 0) lo = mid;
    else hi = mid;
  }
  return Math.max(NEAREST, (lo + hi) / 2);
}

export const STEPS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

/**
 * Every connected piece of the shape that has at least `smallest` points,
 * left to right. The five-point Laplacian knows where between two points the
 * outline runs, and stays symmetric (Gibou, Fedkiw, Cheng and Kang, 2002).
 * It sees the shape at grid points only: a gap that none falls into is closed.
 */
export function discover(level: Level, width: number, height: number, smallest = 12): Membrane[] {
  const inside = new Uint8Array(width * height);
  for (let y = 1; y < height - 1; y++)
    for (let x = 1; x < width - 1; x++) inside[y * width + x] = level(x, y) > 0 ? 1 : 0;

  const near = [-1, 1, -width, width];
  const degree = (cell: number) => near.reduce((sum, d) => sum + inside[cell + d], 0);
  const seen = new Int32Array(width * height).fill(-1);
  let visit = 0;
  /** Cells in the order a wave from `from` reaches them, crowded cells last (Cuthill–McKee). */
  const wave = (from: number) => {
    const order = [from];
    seen[from] = ++visit;
    for (let i = 0; i < order.length; i++) {
      const next = near
        .map((d) => order[i] + d)
        .filter((cell) => inside[cell] && seen[cell] !== visit);
      for (const cell of next.sort((a, b) => degree(a) - degree(b))) {
        seen[cell] = visit;
        order.push(cell);
      }
    }
    return order;
  };

  const pieces: Membrane[] = [];
  const place = new Int32Array(width * height).fill(-1);
  for (let x = 1; x < width - 1; x++)
    for (let y = 1; y < height - 1; y++) {
      const cell = y * width + x;
      if (!inside[cell] || seen[cell] >= 0) continue;
      // The far end of a wave is an end of the stroke. Starting there keeps the front short.
      let order = wave(cell);
      for (let i = 0; i < 2; i++) order = wave(order[order.length - 1]);
      if (order.length < smallest) continue;
      pieces.push(assemble(level, width, Int32Array.from(order.reverse()), inside, place));
    }
  return pieces;
}

function assemble(
  level: Level,
  width: number,
  cells: Int32Array,
  inside: Uint8Array,
  place: Int32Array,
): Membrane {
  const size = cells.length;
  cells.forEach((cell, i) => (place[cell] = i));
  const first = new Int32Array(size);
  const start = new Int32Array(size + 1);
  for (let i = 0; i < size; i++) {
    first[i] = i;
    for (const [dx, dy] of STEPS) {
      const beside = cells[i] + dy * width + dx;
      if (inside[beside]) first[i] = Math.min(first[i], place[beside]);
    }
    start[i + 1] = start[i] + i - first[i] + 1;
  }
  const values = new Float64Array(start[size]);
  for (let i = 0; i < size; i++) {
    const diagonal = start[i + 1] - 1;
    const x = cells[i] % width;
    const y = (cells[i] - x) / width;
    for (const [dx, dy] of STEPS) {
      const beside = cells[i] + dy * width + dx;
      if (inside[beside]) {
        values[diagonal] += 1;
        const j = place[beside];
        if (j < i) values[start[i] + j - first[i]] = -1;
      } else {
        values[diagonal] += 1 / crossing(level, x, y, dx, dy);
      }
    }
  }
  return { size, cells, first, start, values };
}

export interface Factor {
  /** L below the diagonal, D on it, in the membrane's own envelope. */
  readonly values: Float64Array;
  /** Negative numbers in D: how many λ lie below the shift. */
  readonly below: number;
}

/** Σ a[i…] b[j…] over n numbers. Four sums at once: a single one waits on itself. */
function span(a: Float64Array, i: number, b: Float64Array, j: number, n: number) {
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;
  let s3 = 0;
  let k = 0;
  for (; k < n - 3; k += 4) {
    s0 += a[i + k] * b[j + k];
    s1 += a[i + k + 1] * b[j + k + 1];
    s2 += a[i + k + 2] * b[j + k + 2];
    s3 += a[i + k + 3] * b[j + k + 3];
  }
  for (; k < n; k++) s0 += a[i + k] * b[j + k];
  return s0 + s1 + s2 + s3;
}

/** A − σ = L D Lᵀ, row by row. No fill ever leaves the envelope. */
export function factorise({ size, first, start, values }: Membrane, sigma = 0): Factor {
  const L = values.slice();
  const D = new Float64Array(size);
  let below = 0;
  for (let i = 0; i < size; i++) {
    const row = start[i] - first[i];
    for (let j = first[i]; j < i; j++) {
      const other = start[j] - first[j];
      const from = Math.max(first[i], first[j]);
      // L D for now: the division waits until the row is done.
      L[row + j] -= span(L, row + from, L, other + from, j - from);
    }
    let d = L[row + i] - sigma;
    for (let j = first[i]; j < i; j++) {
      const scaled = L[row + j];
      L[row + j] = scaled / D[j];
      d -= scaled * L[row + j];
    }
    // A pivot of exactly zero would poison the rest. A nudge the size of rounding does not.
    if (d === 0) d = Number.EPSILON * values[row + i];
    D[i] = L[row + i] = d;
    if (d < 0) below += 1;
  }
  return { values: L, below };
}

/** Solves (A − σ) x = b in place. */
export function solve({ size, first, start }: Membrane, { values: L }: Factor, x: Float64Array) {
  for (let i = 0; i < size; i++) {
    x[i] -= span(L, start[i], x, first[i], i - first[i]);
  }
  for (let i = 0; i < size; i++) x[i] /= L[start[i + 1] - 1];
  for (let i = size - 1; i >= 0; i--) {
    const row = start[i] - first[i];
    const value = x[i];
    for (let j = first[i]; j < i; j++) x[j] -= L[row + j] * value;
  }
}

/** y = A x. Off the diagonal A has at most four entries a row, found again from the envelope. */
export function apply({ size, first, start, values }: Membrane, x: Float64Array): Float64Array {
  const y = new Float64Array(size);
  for (let i = 0; i < size; i++) {
    const row = start[i] - first[i];
    y[i] += values[row + i] * x[i];
    for (let j = first[i]; j < i; j++) {
      const a = values[row + j];
      if (a === 0) continue;
      y[i] += a * x[j];
      y[j] += a * x[i];
    }
  }
  return y;
}

export const countBelow = (skin: Membrane, sigma: number) => factorise(skin, sigma).below;

const dot = (a: Float64Array, b: Float64Array) => span(a, 0, b, 0, a.length);
const add = (to: Float64Array, from: Float64Array, times: number) => {
  for (let i = 0; i < to.length; i++) to[i] += from[i] * times;
};
const scale = (x: Float64Array, by: number) => {
  for (let i = 0; i < x.length; i++) x[i] *= by;
};
/**
 * Takes everything along `against` out of x, and returns the length of what is
 * left. If that is much shorter, rounding is a real part of it: once more, and
 * twice is enough (Kahan and Parlett).
 */
export const purge = (x: Float64Array, ...against: Float64Array[][]) => {
  let before = Math.sqrt(dot(x, x));
  for (let pass = 0; ; pass++) {
    for (const set of against) for (const v of set) add(x, v, -dot(x, v));
    const after = Math.sqrt(dot(x, x));
    if (pass > 0 || after > 0.5 * before) return after;
    before = after;
  }
};

/**
 * Eigenvalues of a symmetric tridiagonal matrix by implicit QL, left in `d`;
 * `e` is destroyed. Returns the rows of the eigenvector matrix that `rows`
 * names: entry j of a row belongs to value j. One row costs far less than all.
 */
export function tridiagonal(d: Float64Array, e: Float64Array, rows: number[]) {
  const n = d.length;
  const Z = rows.map((i) => {
    const row = new Float64Array(n);
    row[i] = 1;
    return row;
  });
  for (let l = 0; l < n; l++) {
    for (;;) {
      let m = l;
      for (; m < n - 1; m++) {
        const size = Math.abs(d[m]) + Math.abs(d[m + 1]);
        if (Math.abs(e[m]) <= Number.EPSILON * size) break;
      }
      if (m === l) break;
      let g = (d[l + 1] - d[l]) / (2 * e[l]);
      let r = Math.hypot(g, 1);
      g = d[m] - d[l] + e[l] / (g + (g < 0 ? -r : r));
      let [s, c, p] = [1, 1, 0];
      let i = m - 1;
      for (; i >= l; i--) {
        const f = s * e[i];
        const b = c * e[i];
        r = Math.hypot(f, g);
        e[i + 1] = r;
        if (r === 0) {
          d[i + 1] -= p;
          e[m] = 0;
          break;
        }
        s = f / r;
        c = g / r;
        g = d[i + 1] - p;
        r = (d[i] - g) * s + 2 * c * b;
        p = s * r;
        d[i + 1] = g + p;
        g = c * r - b;
        for (const row of Z) {
          const t = row[i + 1];
          row[i + 1] = s * row[i] + c * t;
          row[i] = c * row[i] - s * t;
        }
      }
      if (r === 0 && i >= l) continue;
      d[l] -= p;
      e[l] = g;
      e[m] = 0;
    }
  }
  return Z;
}

/**
 * The lowest `wanted` modes, and any that share the last one's pitch. Lanczos
 * builds a small tridiagonal copy of A⁻¹, whose largest eigenvalues, 1/λ,
 * settle first. One run can find only one of two equal pitches (a square has
 * many), so the count by inertia has the last word: while it is short, another
 * run looks where the found modes are not.
 */
export function modes(skin: Membrane, wanted: number, tolerance = 1e-8): Modes {
  const { size } = skin;
  const goal = Math.min(wanted, size);
  const factor = factorise(skin);
  const random = mulberry32(size);
  const found: { value: number; shape: Float64Array }[] = [];
  let counted = 0;
  let top = 0;
  /** A little beyond, so that rounding cannot leave a mode out of the count. */
  const past = (value: number) => value * (1 + 1e-7);

  for (let run = 0; run < 12; run++) {
    const missing = goal - found.length;
    const more = lanczos(
      skin,
      factor,
      Math.max(1, run === 0 ? missing : Math.min(6, goal)),
      found.map(({ shape }) => shape),
      random,
      tolerance,
    );
    if (more.length === 0) break;
    found.push(...more);
    found.sort((a, b) => a.value - b.value);
    if (found.length < goal) continue;
    top = past(found[goal - 1].value);
    counted = countBelow(skin, top);
    if (found.filter(({ value }) => value < top).length >= counted) break;
  }
  if (found.length === 0) throw new Error("No mode of this shape settled.");
  if (found.length < goal) {
    // Lanczos ran out of steps. Say so: the count shows how many are missing.
    top = past(found[found.length - 1].value);
    counted = countBelow(skin, top);
  }
  found.length = found.filter(({ value }) => value < top).length;
  let residual = 0;
  for (const { value, shape } of found) {
    const image = apply(skin, shape);
    add(image, shape, -value);
    residual = Math.max(residual, Math.sqrt(dot(image, image)) / value);
  }
  return {
    values: Float64Array.from(found, ({ value }) => value),
    shapes: found.map(({ shape }) => shape),
    counted,
    residual,
  };
}

function lanczos(
  skin: Membrane,
  factor: Factor,
  wanted: number,
  known: Float64Array[],
  random: () => number,
  tolerance: number,
) {
  const { size } = skin;
  const room = size - known.length;
  // A letter needs a few hundred steps. A long bar needs more: its pitches crowd together.
  const most = Math.min(room, 3000);
  const basis: Float64Array[] = [];
  const alpha: number[] = [];
  const beta: number[] = [];
  let v = Float64Array.from({ length: size }, () => random() - 0.5);
  scale(v, 1 / purge(v, known));

  while (basis.length < most) {
    basis.push(v);
    const w = v.slice();
    solve(skin, factor, w);
    const m = basis.length;
    alpha.push(dot(w, v));
    add(w, v, -alpha[m - 1]);
    if (m > 1) add(w, basis[m - 2], -beta[m - 2]);
    const norm = purge(w, basis, known); // the rest is rounding, but it grows
    beta.push(norm);
    const exhausted = m === most || norm < 1e-14 * alpha[0];
    if (!exhausted) scale(w, 1 / norm);
    v = w;
    if (!exhausted && (m < 2 * wanted || m % 8 !== 0)) continue;

    const d = Float64Array.from(alpha);
    // How much of each vector still leaks out of the basis is in the last row alone.
    const [leak] = tridiagonal(d, Float64Array.from(beta), [m - 1]);
    const order = [...d.keys()].sort((a, b) => d[b] - d[a]);
    const best = order.slice(0, Math.min(wanted, m));
    const settled = best.filter((j) => norm * Math.abs(leak[j]) <= tolerance * d[j]);
    if (settled.length < best.length && !exhausted) continue;
    const Z = tridiagonal(Float64Array.from(alpha), Float64Array.from(beta), [...basis.keys()]);
    return (exhausted ? settled : best).map((j) => {
      const shape = new Float64Array(size);
      for (let i = 0; i < m; i++) add(shape, basis[i], Z[i][j]);
      scale(shape, 1 / Math.sqrt(dot(shape, shape)));
      return { value: 1 / d[j], shape };
    });
  }
  return [];
}
