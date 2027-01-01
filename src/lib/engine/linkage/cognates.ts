/**
 * Three machines for every path. Samuel Roberts proved in 1875 that whatever one machine of four bars
 * draws, two others draw as well. The three stand on three pivots, two on each pair, and all three
 * plates carry the pen.
 *
 * It takes two parallelograms and a triangle. From a, go along the plate to the pen instead of along
 * the arm: the corner e is the end of an arm of the second machine. Its plate has the shape of the
 * first one, and so has the triangle of the three pivots.
 */
import { add, type Complex, conj, div, mul, scale, sub } from "../ground/complex";
import { numberAt, WIDE } from "./numbers";

/** The ends of two arms as seen from the pen, and the pivots that they stand on. */
type Pair = [x: Complex, a: Complex, y: Complex, b: Complex];

/** One half of the answer: the plain letters, or their conjugates, which follow the same rule. */
function three([x, a, y, b]: Pair): [Pair, Pair, Pair] {
  const along = div(x, sub(x, y));
  const c = add(a, mul(sub(b, a), along));
  const [e, h] = [sub(a, x), sub(b, y)];
  return [
    [x, a, y, b],
    [e, a, mul(e, div(y, sub(y, x))), c],
    [h, b, mul(h, along), c],
  ];
}

const halves = (z: ArrayLike<number>) =>
  [0, 1].map((k) => three([0, 2, 4, 6].map((i) => numberAt(z, i + k)) as Pair));

/** The answer itself, and the two others that draw the same path. */
export function cognates(z: ArrayLike<number>): Float64Array[] {
  const [plain, conjugate] = halves(z);
  return plain.map((pair, k) =>
    Float64Array.from(pair.flatMap((value, i) => [...value, ...conjugate[k][i]])),
  );
}

/** The one of the three whose numbers are smallest. */
export function easier(z: Float64Array): Float64Array {
  const size = (each: Float64Array) =>
    each.reduce((far, value) => Math.max(far, Math.abs(value)), 0);
  const [own, ...others] = cognates(z);
  const best = others.reduce((a, b) => (size(b) < size(a) ? b : a));
  return size(best) < 0.9 * size(own) ? best : z;
}

/**
 * Four numbers that all three machines have in common, in whatever order their arms are named: the
 * sums of the three pivots, and of their conjugates. Two answers with the same mark are one path.
 */
export function markOf(z: ArrayLike<number>): [number, number, number, number] {
  const [plain, conjugate] = halves(z).map(([[, a, , b], [, , , c]]) => add(add(a, b), c));
  return [...plain, ...conjugate] as [number, number, number, number];
}

/**
 * Where all points are real, whatever solves the equations does so with every number exchanged for the
 * conjugate of its partner. An answer that is its own twin is a machine; the others come in twos.
 */
export function twin(z: ArrayLike<number>): Float64Array {
  const out = new Float64Array(WIDE);
  for (let i = 0; i < WIDE / 2; i++) out.set(conj(numberAt(z, i ^ 1)), 2 * i);
  return out;
}

/** The mean of an answer and its twin, which is real to the last bit. */
export function settled(z: ArrayLike<number>): Float64Array {
  const other = twin(z);
  return other.map((value, i) => (value + z[i]) / 2);
}

/** How far an answer is from being a machine, as a part of its size. */
export function apart(z: ArrayLike<number>): number {
  const other = twin(z);
  let [off, far] = [0, 1];
  for (let i = 0; i < WIDE; i++) {
    off = Math.max(off, Math.abs(other[i] - z[i]));
    far = Math.max(far, Math.abs(z[i]));
  }
  return off / far;
}

/** Of 57,660 answers that were looked at, no true one had both numbers under 1e-5, and no false one over 1e-100. */
const NOUGHT = 1e-9;

/**
 * Joints whose plain numbers are both nought solve the equations for any points, and so do those whose
 * conjugates are, and two arms that are one and the same. None of them is a machine, but an answer that
 * has lost its way can end there.
 */
export const astray = (z: ArrayLike<number>) =>
  [0, 1].some((k) =>
    [...numberAt(z, k), ...numberAt(z, k + 4)].every((value) => Math.abs(value) < NOUGHT),
  ) || !markOf(z).every(Number.isFinite);

/** The same answer on a table of another size, whose first point lies elsewhere. */
export function placed(z: ArrayLike<number>, by: number, first: Complex): Pair {
  const own = (i: number) => scale(numberAt(z, i), by);
  return [add(own(0), first), add(own(2), first), add(own(4), first), add(own(6), first)];
}
