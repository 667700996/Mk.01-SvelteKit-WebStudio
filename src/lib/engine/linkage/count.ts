/**
 * Counts the machines from nothing.
 *
 * It is easy to make up one question together with one answer: take any machine, and say where its pen
 * is at nine moments. Then the question is led round in a circle, back to where it was. Every answer
 * comes back to an answer, but not always to the one it was. So one answer gives a second, two give
 * four, and they go on doubling until there are no new ones to be had. How many there are is not known
 * beforehand, and nobody tells this file.
 */
import { add, type Complex, div, mul, root, scale, sub, turn } from "../ground/complex";
import { QUICK } from "../ground/homotopy";
import type { Random } from "../random";
import { astray, markOf } from "./cognates";
import { WIDE } from "./numbers";
import { GIVENS, POINTS, tracker } from "./points";

export interface Known {
  given: Float64Array;
  /** One answer after the other. */
  answers: Float64Array;
}

/** Numbers around one, in any direction. */
const anywhere = (random: Random): Complex => scale(turn(2 * Math.PI * random()), 0.4 + random());

/**
 * A machine made up of any numbers, and eight places of its pen. For a turn t of the plate, both arms
 * ask something of d and D: u d + v D + d D + w = 0. The difference of the two is a straight line,
 * and it meets either of them twice.
 */
export function madeUp(random: Random): Known {
  const [x, X, a, A, y, Y, b, B] = Array.from({ length: 8 }, () => anywhere(random));
  const given = new Float64Array(2 * GIVENS);
  for (let j = 0; j < POINTS - 1; j++) {
    const t = anywhere(random);
    const T = div([1, 0], t);
    const asks = ([x, X, a, A]: Complex[]) => {
      const [tx, TX] = [mul(t, x), mul(T, X)];
      const still = add(mul(a, X), mul(A, x));
      return [sub(TX, A), sub(tx, a), sub(still, add(mul(tx, A), mul(TX, a)))];
    };
    const [u, v, w] = asks([x, X, a, A]);
    const [s, r, q] = asks([y, Y, b, B]).map((other, k) => sub([u, v, w][k], other));
    // D = m d + n on that line.
    const [m, n] = [scale(div(s, r), -1), scale(div(q, r), -1)];
    const middle = add(add(n, u), mul(v, m));
    const gap = root(sub(mul(middle, middle), scale(mul(m, add(mul(v, n), w)), 4)));
    const d = div(sub(random() < 0.5 ? gap : scale(gap, -1), middle), scale(m, 2));
    given.set([...d, ...add(mul(m, d), n)], 4 * j);
  }
  return { given, answers: Float64Array.from([x, X, a, A, y, Y, b, B].flat()) };
}

/** What is given, at random: every number of it far from real. */
export const atRandom = (random: Random): Float64Array => {
  const given = new Float64Array(2 * GIVENS);
  for (let i = 0; i < GIVENS; i++) {
    const far = Math.sqrt(-2 * Math.log(1 - random()));
    given.set(scale(turn(2 * Math.PI * random()), far), 2 * i);
  }
  return given;
};

/**
 * Two answers are one if their marks are nearer than this, as a part of their size. A large mark has
 * fewer true digits. In small ones, though, two machines can be as like as 1e-5, and still be two.
 */
const sameAt = (size: number) => Math.min(1e-5, 1e-7 * size);

/** Answers in no order, each path once, whichever of its three machines has been found. */
export class Answers {
  readonly list: Float64Array[] = [];
  #places = new Map<string, number[]>();

  /** Where an answer with this mark is kept, or −1. */
  find(mark: readonly number[], like?: number): number {
    const size = 1 + Math.hypot(...mark);
    const near = size * (like ?? sameAt(size));
    const [x, y] = this.#grid(mark);
    for (const u of new Set([Math.floor(x - 0.01), Math.floor(x + 0.01)]))
      for (const v of new Set([Math.floor(y - 0.01), Math.floor(y + 0.01)]))
        for (const i of this.#places.get(`${u},${v}`) ?? []) {
          const other = this.marks[i];
          if (Math.hypot(...mark.map((value, k) => value - other[k])) < near) return i;
        }
    return -1;
  }
  readonly marks: (readonly number[])[] = [];

  /** Keeps the answer, and says where. One that is there already keeps its place. */
  put(z: Float64Array): { at: number; fresh: boolean } {
    const mark = markOf(z);
    const known = this.find(mark);
    if (known >= 0) return { at: known, fresh: false };
    const at = this.list.push(z) - 1;
    this.marks.push(mark);
    const place = this.#grid(mark).map(Math.floor).join();
    const there = this.#places.get(place);
    if (there) there.push(at);
    else this.#places.set(place, [at]);
    return { at, fresh: true };
  }

  /** Large marks are less exact, so what they are sorted by is squeezed together. */
  #grid([x, y]: readonly number[]) {
    return [x, y].map((value) => 100 * Math.asinh(value));
  }
}

/** An answer that came back, and which of those that were sent it was before. */
export interface Back {
  from: number;
  z: Float64Array;
}

/** Leads some answers round by way of the two other questions. Those that are lost are left out. */
export function* round(answers: Float64Array, way: readonly Float64Array[]): Generator<Back[]> {
  const BATCH = 8 * WIDE;
  for (let from = 0; from < answers.length; from += BATCH) {
    const back: Back[] = [];
    for (let i = from; i < Math.min(from + BATCH, answers.length); i += WIDE) {
      let z: Float64Array | null = answers.slice(i, i + WIDE);
      for (let k = 0; z && k < way.length; k++)
        z = tracker.follow(z, way[k], way[(k + 1) % way.length]);
      if (z && tracker.polish(z, way[0]) < QUICK.near && !astray(z))
        back.push({ from: i / WIDE, z });
    }
    yield back;
  }
}

/** So many rounds without anything new, and the count is over. */
const QUIET = 4;

/** A count from nothing, one round after the other. */
export class Counting {
  readonly given: Float64Array;
  readonly answers = new Answers();
  /** How many were known at first, and after each round. */
  readonly known = [1];
  readonly #random: Random;
  #quiet = 0;

  constructor(random: Random) {
    const { given, answers } = madeUp(random);
    this.#random = random;
    this.given = given;
    this.answers.put(answers);
  }

  get over() {
    return this.#quiet >= QUIET;
  }
  /** Where the question goes in the next round, and back from there. */
  way(): Float64Array[] {
    return [this.given, atRandom(this.#random), atRandom(this.#random)];
  }
  /** Everything that was sent has come back. */
  close() {
    const now = this.answers.list.length;
    this.#quiet = now > this.known[this.known.length - 1] ? 0 : this.#quiet + 1;
    this.known.push(now);
  }
  /** What the way to any other points can begin from. */
  get start() {
    return { given: this.given, answers: Float32Array.from(all(this.answers.list)) };
  }
}

/** Answers in one row. */
export function all(list: readonly Float64Array[]): Float64Array {
  const row = new Float64Array(list.length * WIDE);
  list.forEach((z, i) => row.set(z, i * WIDE));
  return row;
}
