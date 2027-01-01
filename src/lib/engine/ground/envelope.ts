/**
 * Symmetric matrices that keep near their diagonal, and equations with them. A row is stored from
 * its first number to the diagonal, and A = L D Lᵀ fills nothing outside of that envelope. So
 * whoever numbers the unknowns well gets thin factors: along a stroke, or outwards like a wave.
 */
export interface Envelope {
  readonly size: number;
  /** Row i holds the columns from `first[i]` to the diagonal: its values start at `start[i]`. */
  readonly first: Int32Array;
  readonly start: Int32Array;
  readonly values: Float64Array;
}

/**
 * Numbers what hangs together in the order in which a wave would reach it, last first (Cuthill and
 * McKee, 1969; George, 1971): neighbours get numbers that are near each other. Returns the number of
 * each.
 */
export function numbered(neighbours: readonly (readonly number[])[]): Int32Array {
  const size = neighbours.length;
  const wave = (from: number, seen: Uint8Array) => {
    const order = [from];
    seen[from] = 1;
    for (let k = 0; k < order.length; k++)
      for (const next of [...neighbours[order[k]]].sort(
        (a, b) => neighbours[a].length - neighbours[b].length,
      ))
        if (!seen[next]) {
          seen[next] = 1;
          order.push(next);
        }
    return order;
  };
  const place = new Int32Array(size);
  const done = new Uint8Array(size);
  let last = size;
  for (let i = 0; i < size; i++) {
    if (done[i]) continue;
    // The far end of a wave is an end of the whole. Starting there keeps the front short.
    let from = i;
    for (let k = 0; k < 2; k++) from = wave(from, done.slice()).at(-1)!;
    for (const one of wave(from, done)) place[one] = --last;
  }
  return place;
}

/** Entries [row, column, value] of one half and the diagonal. Those at the same place add up. */
export function envelopeOf(size: number, entries: readonly [number, number, number][]): Envelope {
  const first = Int32Array.from({ length: size }, (_, i) => i);
  for (const [i, j] of entries) {
    const row = Math.max(i, j);
    first[row] = Math.min(first[row], i, j);
  }
  const start = new Int32Array(size + 1);
  for (let i = 0; i < size; i++) start[i + 1] = start[i] + i - first[i] + 1;
  const values = new Float64Array(start[size]);
  for (const [i, j, value] of entries) {
    const row = Math.max(i, j);
    values[start[row] + Math.min(i, j) - first[row]] += value;
  }
  return { size, first, start, values };
}

export interface Factor {
  /** L below the diagonal, D on it, in the same envelope. */
  readonly values: Float64Array;
  /** Negative numbers in D: how many eigenvalues lie below the shift (Sylvester). */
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
export function factorise({ size, first, start, values }: Envelope, sigma = 0): Factor {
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
export function solve({ size, first, start }: Envelope, { values: L }: Factor, x: Float64Array) {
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

/** y = A x. */
export function apply({ size, first, start, values }: Envelope, x: Float64Array): Float64Array {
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

export const dot = (a: Float64Array, b: Float64Array) => span(a, 0, b, 0, a.length);
