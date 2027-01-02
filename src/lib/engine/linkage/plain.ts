/**
 * The plain way to solve the same equations: begin with any real numbers, and let Newton's method
 * go where it goes. A step that does not help is halved, without which far fewer starts come to
 * anything. It is quick, and finds most machines, but comes to some again and again and to others
 * hardly ever, and cannot say how many are missing. points-proof.mjs measures it.
 */
import type { Random } from "../random";
import { astray } from "./cognates";
import { machineIn } from "./find";
import { WIDE } from "./numbers";
import { ninePoints, tracker } from "./points";

/** Real unknowns: across and up for both joints and both pivots. */
const SIZES = 8;
/** As far from the first point as a start may lie either way, where the nine points reach about one. */
const AROUND = 3;
/** Steps until a start has to have come to something. */
const STEPS = 60;
/** A step that leaves more of the error than this part of what it promised to take away is halved. */
const GAIN = 0.1;
/** Halved more often than this, it leads nowhere. */
const LEAST = 2 ** -10;
/** A last step as short as this, as a part of the numbers, and it has arrived. */
const ARRIVED = 1e-9;
/** Two arms that are as near to each other are one and the same, which solves the equations for any points. */
const ONE = 1e-5;
/** As many starts for one piece of news. */
const BATCH = 250;

/** All machines that so many starts come to, each as often as it is come to. */
export function* plainWay(
  given: Float64Array,
  starts: number,
  random: Random,
): Generator<{ tries: number; machines: Float64Array[] }> {
  const descend = createDescent(given);
  let machines: Float64Array[] = [];
  for (let tries = 1; tries <= starts; tries++) {
    const end = descend(Float64Array.from({ length: SIZES }, () => AROUND * (2 * random() - 1)));
    const machine =
      end &&
      tracker.polish(end, given) < ARRIVED &&
      !astray(end) &&
      !oneArmed(end) &&
      machineIn(end);
    if (machine) machines.push(machine);
    if (tries % BATCH && tries < starts) continue;
    yield { tries, machines };
    machines = [];
  }
}

/** The numbers of the second arm come after those of the first. */
const oneArmed = (z: Float64Array) =>
  z.subarray(SIZES).every((value, i) => Math.abs(value - z[i]) < ONE);

/** Newton's method with a brake, in real numbers, which is a quarter of the work in complex ones. */
function createDescent(given: Float64Array) {
  const z = new Float64Array(WIDE);
  const values = new Float64Array(WIDE);
  const slopes = new Float64Array(SIZES * WIDE);
  const [next, step] = [new Float64Array(SIZES), new Float64Array(SIZES)];
  const matrix = new Float64Array(SIZES * SIZES);

  /** How far these numbers are from a machine. Every number has its conjugate beside it, so all values are real. */
  const miss = (at: Float64Array, slopesToo = false) => {
    write(at, z);
    ninePoints.at(z, given, values, slopesToo ? slopes : undefined);
    let sum = 0;
    for (let j = 0; j < SIZES; j++) sum += values[2 * j] ** 2;
    return sum;
  };
  /** Newton's step from where the slopes were taken. False if there is none. */
  const aim = () => {
    for (let j = 0; j < SIZES; j++) {
      step[j] = -values[2 * j];
      // Across, a number and its conjugate move alike, and up they move against each other.
      for (let k = 0; k < SIZES; k += 2) {
        const o = WIDE * j + 2 * k;
        matrix[SIZES * j + k] = slopes[o] + slopes[o + 2];
        matrix[SIZES * j + k + 1] = slopes[o + 3] - slopes[o + 1];
      }
    }
    return solve(matrix, step);
  };

  return (at: Float64Array): Float64Array | null => {
    let now = miss(at, true);
    for (let n = 0; n < STEPS && aim(); n++) {
      let part = 1;
      let then = Infinity;
      for (; part >= LEAST; part /= 2) {
        for (let k = 0; k < SIZES; k++) next[k] = at[k] + part * step[k];
        then = miss(next);
        if (then < now * (1 - GAIN * part)) break;
      }
      const long = largest(step) / (1 + largest(at));
      if (long < ARRIVED) return write(at, new Float64Array(WIDE));
      if (part < LEAST) return null;
      at.set(next);
      now = miss(at, true);
    }
    return null;
  };
}

/** Real places as the equations want them: each number and its conjugate. */
function write(at: Float64Array, z: Float64Array) {
  for (let k = 0; k < SIZES; k += 2) {
    z[2 * k] = z[2 * k + 2] = at[k];
    z[2 * k + 1] = at[k + 1];
    z[2 * k + 3] = -at[k + 1];
  }
  return z;
}

const largest = (numbers: Float64Array) => {
  let most = 0;
  for (let k = 0; k < numbers.length; k++) most = Math.max(most, Math.abs(numbers[k]));
  return most;
};

/** Gaussian elimination in place, each row divided by its largest number first. False if there is no answer. */
function solve(matrix: Float64Array, right: Float64Array): boolean {
  const n = right.length;
  for (let i = 0; i < n; i++) {
    const most = largest(matrix.subarray(n * i, n * (i + 1)));
    if (!(most > 0 && most < Infinity)) return false;
    for (let c = 0; c < n; c++) matrix[n * i + c] /= most;
    right[i] /= most;
  }
  for (let k = 0; k < n; k++) {
    let best = k;
    for (let i = k + 1; i < n; i++)
      if (Math.abs(matrix[n * i + k]) > Math.abs(matrix[n * best + k])) best = i;
    if (!matrix[n * best + k]) return false;
    if (best !== k) {
      for (let c = k; c < n; c++)
        [matrix[n * k + c], matrix[n * best + c]] = [matrix[n * best + c], matrix[n * k + c]];
      [right[k], right[best]] = [right[best], right[k]];
    }
    for (let i = k + 1; i < n; i++) {
      const share = matrix[n * i + k] / matrix[n * k + k];
      for (let c = k + 1; c < n; c++) matrix[n * i + c] -= share * matrix[n * k + c];
      right[i] -= share * right[k];
    }
  }
  for (let k = n - 1; k >= 0; k--) {
    for (let c = k + 1; c < n; c++) right[k] -= matrix[n * k + c] * right[c];
    right[k] /= matrix[n * k + k];
  }
  return true;
}
