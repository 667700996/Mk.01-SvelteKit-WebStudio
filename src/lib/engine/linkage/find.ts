/**
 * All machines for nine points: every answer that is known for some other nine is led to these.
 *
 * There are as many as there were, or something has gone wrong on the way, and that can be told. Two
 * that arrive at one place have slipped from one path to another. And where the points are real, the
 * answers that are no machines come in twos, each the mirror of the other: one without its twin says
 * that the twin is still missing, and what it is.
 */
import { QUICK, SLOW } from "../ground/homotopy";
import { mulberry32 } from "../random";
import { apart, astray, markOf, settled, twin } from "./cognates";
import { Answers, atRandom } from "./count";
import { WIDE } from "./numbers";
import { GIVENS, tracker } from "./points";

/**
 * Nearer to its own twin than this, an answer is a machine. One that was hard to reach can be 1e-7 away,
 * and none that is no machine has come as near as 1e-3.
 */
const REAL = 1e-5;
/** An answer solves the equations if Newton's last step is no longer than this, as a part of it. */
const SOLVED = 1e-5;
/** A mark that is as near as this may be that of the twin, with fewer digits. */
const LIKE = 1e-3;
/** So many ways round are tried. One is enough, unless two of the points nearly meet. */
const DETOURS = 3;

/** One way for some of the known answers to go. */
export interface Errand {
  /** Which of them, or all. */
  names: ArrayLike<number>;
  slowly: boolean;
  /** Another question to go by. Where each of them arrives depends on it, but not where all do. */
  by: Float64Array | null;
}
export interface Arrival {
  /** Which of the known answers it was, as long as the way was the straight one. */
  from: number | null;
  z: Float64Array | null;
}

/** Leads answers from their own question to another. */
export function* lead(
  start: Start,
  to: Float64Array,
  { names, slowly, by }: Errand,
): Generator<Arrival> {
  const way = by ? [start.given, by, to] : [start.given, to];
  const first = starts(start, names);
  for (let k = 0; k < names.length; k++) {
    let z: Float64Array | null = first.slice(k * WIDE, (k + 1) * WIDE);
    for (let i = 1; z && i < way.length; i++)
      z = tracker.follow(z, way[i - 1], way[i], slowly ? SLOW : QUICK);
    yield {
      from: by ? null : names[k],
      z: z && tracker.polish(z, to) < SOLVED && !astray(z) ? z : null,
    };
  }
}

/** Gathers what arrives, and knows what is missing. */
export class Gathering {
  readonly #given: Float64Array;
  readonly #many: number;
  readonly #answers = new Answers();
  /** Which known answer each of them was. Of a twin that was put in its place, nobody knows. */
  readonly #names: (number | null)[] = [];
  #round = 0;
  /** Known answers that were lost on the way, and any two that came to the same place. */
  #lost = new Set<number>();

  /** For points that this is given of, and so many answers on their way. */
  constructor(given: Float64Array, many: number) {
    this.#given = given;
    this.#many = many;
  }

  /** How many are here, each path counted once. */
  get count() {
    return this.#answers.list.length;
  }
  get complete() {
    return this.count === this.#many;
  }

  /**
   * What is to be done next. First all go straight. Then those that were lost do so once more, but
   * slowly. If there is still one missing, its way leads through numbers that are too large, and all
   * go again by a way round, on which it is another one that comes there.
   */
  next(): Errand | null {
    const round = this.#round++;
    const all = Uint16Array.from({ length: this.#many }, (_, i) => i);
    if (!round) return { names: all, slowly: false, by: null };
    this.#pair();
    if (this.complete || round > 1 + DETOURS) return null;
    if (round === 1 && this.#lost.size) return { names: [...this.#lost], slowly: true, by: null };
    return { names: all, slowly: false, by: atRandom(mulberry32(round)) };
  }

  /** The machine, if this is one, and a new one. */
  take({ from, z }: Arrival): Float64Array | null {
    if (from !== null) this.#lost.delete(from);
    if (!z) {
      if (from !== null) this.#lost.add(from);
      return null;
    }
    const real = machineIn(z);
    const { at, fresh } = this.#answers.put(real ?? z);
    if (fresh) {
      this.#names[at] = from;
      return real;
    }
    // One of the two has slipped, and there is no telling which.
    const other = this.#names[at];
    if (from !== null && other !== null && other !== from) this.#lost.add(from).add(other);
    return null;
  }

  /** Puts the missing twins where they belong, if any are missing. */
  #pair() {
    for (const z of [...this.#answers.list]) {
      if (this.complete) return;
      const other = twin(z);
      if (apart(z) < REAL || this.#answers.find(markOf(other), LIKE) >= 0) continue;
      if (tracker.polish(other, this.#given) < SOLVED)
        this.#names[this.#answers.put(other).at] = null;
    }
  }
}

/** The machine that an answer is, if it is one, without the last digits that say it is not. */
export const machineIn = (z: Float64Array) => (apart(z) < REAL ? settled(z) : null);

/** What a machine becomes while the points are moved, as long as it stays one. */
export function bend(z: Float64Array, from: Float64Array, to: Float64Array): Float64Array | null {
  const moved = tracker.follow(z, from, to);
  return moved && machineIn(moved);
}

/** What is known of some nine points: what is given, and all answers, as numbers of 32 bits. */
export interface Start {
  given: Float64Array;
  answers: Float32Array;
}
export const pack = ({ given, answers }: Start) => Float32Array.from([...given, ...answers]);
export const unpack = (file: ArrayBuffer): Start => ({
  given: Float64Array.from(new Float32Array(file, 0, 2 * GIVENS)),
  answers: new Float32Array(file, 8 * GIVENS),
});
/** Some of them, with the digits back that 32 bits have no room for. */
export function starts({ given, answers }: Start, names: ArrayLike<number>): Float64Array {
  const some = new Float64Array(names.length * WIDE);
  for (let k = 0; k < names.length; k++) {
    const z = some.subarray(k * WIDE, (k + 1) * WIDE);
    z.set(answers.subarray(names[k] * WIDE, (names[k] + 1) * WIDE));
    tracker.polish(z, given);
  }
  return some;
}
