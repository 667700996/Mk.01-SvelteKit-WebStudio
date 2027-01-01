/**
 * Follows the answers of a question while the question changes.
 *
 * Some equations have many answers, and no formula gives them. But if all answers to one question of
 * the kind are known, they lead to those of any other: the question is changed bit by bit, and every
 * answer moves along. Over the complex numbers, and for almost every way from one question to the
 * other, no two of them ever meet and none is born or dies on the way. So all arrive, and nothing
 * else could.
 *
 * All vectors hold complex numbers as pairs, re and im by turns.
 */

/** As many equations as unknowns, all of them polynomials in the unknowns and in what is given. */
export interface Equations {
  unknowns: number;
  givens: number;
  /**
   * The values at z for what is given. With `slopes`, also the derivatives by every unknown, row by
   * row. With `drift`, minus the rate at which the values change when what is given moves by `way`.
   */
  at(
    z: Float64Array,
    given: Float64Array,
    values: Float64Array,
    slopes?: Float64Array,
    way?: Float64Array,
    drift?: Float64Array,
  ): void;
  /**
   * Another answer that stands for the same thing, and that is easier to follow because its numbers
   * are smaller. The answer itself if there is none.
   */
  easier?(z: Float64Array): Float64Array;
}

export interface Care {
  /** How near Newton's last step has to be to none, as a part of the answer. */
  near: number;
  /**
   * How far a guess may be off, as a part of the answer. A looser one is faster, and may slip from
   * one path to its neighbour.
   */
  loose: number;
}
export const QUICK: Care = { near: 1e-8, loose: 1e-4 };
export const SLOW: Care = { near: 1e-11, loose: 1e-7 };

/** Where two paths pass each other closely, an answer that is this much less exact will do on the way. */
const ROUGH = 1000;
/** Steps shorter than this lead nowhere: two paths have come too close for these numbers. */
const SHORTEST = 1e-9;
/** At steps this short it is time to look for an easier way to say the same. */
const HARD = 1e-3;
const MOST_STEPS = 20_000;
/** An answer larger than this is on its way to infinity. */
const FAR = 1e8;

/**
 * Solves the linear equations in place: afterwards `right` holds the answer. Gaussian elimination,
 * with the rows scaled first and the largest entry as the pivot. False if there is no single answer.
 */
function solve(matrix: Float64Array, right: Float64Array, n: number): boolean {
  const wide = 2 * n;
  for (let i = 0; i < n; i++) {
    let most = 0;
    for (let k = i * wide; k < (i + 1) * wide; k++) most = Math.max(most, Math.abs(matrix[k]));
    if (!(most > 0 && most < Infinity)) return false;
    for (let k = i * wide; k < (i + 1) * wide; k++) matrix[k] /= most;
    right[2 * i] /= most;
    right[2 * i + 1] /= most;
  }
  for (let k = 0; k < n; k++) {
    let [best, from] = [-1, k];
    for (let i = k; i < n; i++) {
      const [u, v] = [matrix[i * wide + 2 * k], matrix[i * wide + 2 * k + 1]];
      if (u * u + v * v > best) [best, from] = [u * u + v * v, i];
    }
    if (!(best > 0)) return false;
    if (from !== k) {
      for (let c = 2 * k; c < wide; c++) {
        const held = matrix[k * wide + c];
        matrix[k * wide + c] = matrix[from * wide + c];
        matrix[from * wide + c] = held;
      }
      for (let c = 0; c < 2; c++) {
        const held = right[2 * k + c];
        right[2 * k + c] = right[2 * from + c];
        right[2 * from + c] = held;
      }
    }
    const pr = matrix[k * (wide + 2)] / best;
    const pi = -matrix[k * (wide + 2) + 1] / best;
    for (let i = k + 1; i < n; i++) {
      const u = matrix[i * wide + 2 * k];
      const v = matrix[i * wide + 2 * k + 1];
      const mr = u * pr - v * pi;
      const mi = u * pi + v * pr;
      for (let c = 2 * k + 2; c < wide; c += 2) {
        const s = matrix[k * wide + c];
        const t = matrix[k * wide + c + 1];
        matrix[i * wide + c] -= mr * s - mi * t;
        matrix[i * wide + c + 1] -= mr * t + mi * s;
      }
      right[2 * i] -= mr * right[2 * k] - mi * right[2 * k + 1];
      right[2 * i + 1] -= mr * right[2 * k + 1] + mi * right[2 * k];
    }
  }
  for (let k = n - 1; k >= 0; k--) {
    let [r, s] = [right[2 * k], right[2 * k + 1]];
    for (let c = k + 1; c < n; c++) {
      const u = matrix[k * wide + 2 * c];
      const v = matrix[k * wide + 2 * c + 1];
      r -= u * right[2 * c] - v * right[2 * c + 1];
      s -= u * right[2 * c + 1] + v * right[2 * c];
    }
    const u = matrix[k * (wide + 2)];
    const v = matrix[k * (wide + 2) + 1];
    const square = u * u + v * v;
    right[2 * k] = (r * u + s * v) / square;
    right[2 * k + 1] = (s * u - r * v) / square;
  }
  return true;
}

const most = (values: Float64Array) => {
  let far = 0;
  // By number: this is asked at every step of every path.
  for (let i = 0; i < values.length; i++) far = Math.max(far, Math.abs(values[i]));
  return far;
};

export interface Tracker {
  /** The answer that this one becomes while what is given goes straight from one place to another, or null. */
  follow(
    answer: Float64Array,
    from: Float64Array,
    to: Float64Array,
    care?: Care,
  ): Float64Array | null;
  /** Newton's steps in place, as many as help. Says how large the last one was, as a part of the answer. */
  polish(answer: Float64Array, given: Float64Array): number;
}

export function createTracker(equations: Equations): Tracker {
  const { unknowns: n, givens } = equations;
  const vector = () => new Float64Array(2 * n);
  const slopes = new Float64Array(2 * n * n);
  const [values, guess, half] = [vector(), vector(), vector()];
  const rates = [vector(), vector(), vector(), vector()];
  const [given, way] = [new Float64Array(2 * givens), new Float64Array(2 * givens)];

  /** One of Newton's steps, in place. How large it was, or nothing if there was none to take. */
  const newton = (z: Float64Array, where: Float64Array) => {
    equations.at(z, where, values, slopes);
    for (let i = 0; i < 2 * n; i++) values[i] = -values[i];
    if (!solve(slopes, values, n)) return Infinity;
    for (let i = 0; i < 2 * n; i++) z[i] += values[i];
    return most(values) / (1 + most(z));
  };

  return {
    polish(z, where) {
      let last = newton(z, where);
      for (let round = 0; round < 8; round++) {
        const next = newton(z, where);
        if (!(next < last)) break;
        last = next;
      }
      return last;
    },

    follow(answer, from, to, { near, loose } = QUICK) {
      const z = Float64Array.from(answer);
      for (let i = 0; i < 2 * givens; i++) way[i] = to[i] - from[i];
      const go = (share: number) => {
        for (let i = 0; i < 2 * givens; i++) given[i] = from[i] + share * way[i];
      };
      /** How fast the answer moves there. */
      const rate = (at: Float64Array, into: Float64Array) => {
        equations.at(at, given, values, slopes, way, into);
        return solve(slopes, into, n);
      };
      const ahead = (by: number, along: Float64Array) => {
        for (let i = 0; i < 2 * n; i++) half[i] = z[i] + by * along[i];
        return half;
      };
      let [share, step] = [0, 0.02];
      let eased = false;
      for (let count = 0; count < MOST_STEPS; count++) {
        if (share >= 1) return z;
        step = Math.min(step, 1 - share);
        // Where it will be, by the rule of Runge and Kutta, and then exactly, by Newton's.
        go(share);
        let fine = rate(z, rates[0]);
        go(share + step / 2);
        fine &&= rate(ahead(step / 2, rates[0]), rates[1]);
        fine &&= rate(ahead(step / 2, rates[1]), rates[2]);
        go(share + step);
        fine &&= rate(ahead(step, rates[2]), rates[3]);
        let off = Infinity;
        if (fine) {
          const [a, b, c, d] = rates;
          for (let i = 0; i < 2 * n; i++)
            guess[i] = z[i] + (step / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]);
          off = newton(guess, given);
          fine = off < loose;
          for (let round = 0, last = off; fine && last > near; round++) {
            last = newton(guess, given);
            // Some answers are not to be had any more exactly than this, in numbers of 64 bits.
            if (round === 2) {
              fine = last <= near * ROUGH;
              break;
            }
          }
        }
        if (fine) {
          z.set(guess);
          share += step;
          eased = false;
          // The rule is off by the fifth power of its step.
          step *= Math.min(3, Math.max(0.5, 0.7 * (loose / Math.max(off, 1e-16)) ** 0.2));
          if (most(z) > FAR) return null;
        } else {
          step *= 0.4;
          if (step < SHORTEST) return null;
          if (!eased && step < HARD && equations.easier) {
            const other = equations.easier(z);
            eased = true;
            if (other !== z) {
              z.set(other);
              step = HARD;
            }
          }
        }
      }
      return null;
    },
  };
}
