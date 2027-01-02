/** Both ways: from the letter to what is to be cast, and from what was cast to how it hangs. */
import { type Body, gathered, giving, leaning, making, pressures, pulls, shifted } from "./body";
import type { Pull, Stuff } from "./rubber";

const most = (some: Float64Array) => some.reduce((far, v) => Math.max(far, Math.abs(v)), 0);

/** At rest: the last step was shorter than this, in millimetres. */
const STILL = 1e-7;
/** Nobody gets farther than this in one step, in millimetres. */
const STRIDE = 30;
const ROUNDS = 14;
/** The search for how much weight is too much ends within this share of it, or at next to none. */
export const NARROW = 0.04;
const LEAST = 1 / 400;

interface Cast {
  /** Every corner as it has to be made. */
  made: Float64Array;
  /** The share of the whole weight that it is made for. */
  share: number;
}

/** Newton's way to a place where nothing pulls any more. `step` says how to get from one place to the
 * next, and the steps become short quickly, or never. */
function settled(from: Float64Array, step: (at: Float64Array) => Float64Array | null) {
  let at = from;
  for (let round = 0; round < ROUNDS; round++) {
    const by = step(at);
    if (!by) return null;
    const far = most(by);
    if (!(far < Infinity)) return null;
    const share = Math.min(1, STRIDE / far);
    at = at.map((v, i) => v + share * by[i]);
    if (far < STILL) return at;
  }
  return null;
}

/** Switches the weight on little by little. What is found for less of it is where the search for more
 * begins, and if that fails, more was too much. */
function* loaded(
  from: Float64Array,
  pull: Pull,
  find: (from: Float64Array, pull: Pull) => Float64Array | null,
  steps: number,
) {
  let at = from;
  let step = 1 / steps;
  for (let share = 0; share < 1; ) {
    const next = Math.min(1, share + step);
    const found = find(at, [pull[0] * next, pull[1] * next, pull[2] * next]);
    if (found) {
      at = found;
      share = next;
      yield { at, share };
      step *= 1.5;
    } else {
      step /= 2;
      if (step < Math.max(NARROW * share, LEAST)) return;
    }
  }
}

/** Looks for the letter that has to be made, so that it is the one asked for when it hangs there.
 * One that cannot be `made` ends the search like one that is not found. If one for a gel that is
 * hardly softer is known, this one is `near` it, and found in one go. */
export function* castOf(
  body: Body,
  stuff: Stuff,
  pull: Pull,
  steps = 2,
  can: (made: Float64Array) => boolean = () => true,
  near: Float64Array | null = null,
): Generator<Cast> {
  const { wish } = body;
  const force = new Float64Array(wish.length);
  const find = (from: Float64Array, now: Pull) => {
    const found = settled(from, (made) => {
      if (pulls(body, made, wish, stuff, now, force) === Infinity) return null;
      const off = gathered(body, force);
      const solver = making(body, made, wish, stuff, now);
      if (!solver) return null;
      solver.solve(off);
      return shifted(body, new Float64Array(wish.length), off, -1);
    });
    return found && can(found) ? found : null;
  };
  const once = near && find(near, pull);
  if (once) return yield { made: once, share: 1 };
  for (const { at: made, share } of loaded(wish, pull, find, steps)) yield { made, share };
}

export interface Hung {
  now: Float64Array;
  share: number;
  /** In how many ways it would rather leave its place than stay, as long as it stays in its plane. Of
   * those that lead out of it, `leans` knows. */
  loose: number;
}

/** Hangs up what was cast, and waits until it is at rest. Of the letter asked for, it knows nothing. */
export function* hung(
  body: Body,
  made: Float64Array,
  stuff: Stuff,
  pull: Pull,
  steps = 2,
): Generator<Hung> {
  const force = new Float64Array(made.length);
  let pressure = pressures(body, made, made, stuff);
  let loose = 0;
  const find = (from: Float64Array, now: Pull) => {
    const before = pressure;
    const found = settled(from, (at) => {
      if (pulls(body, made, at, stuff, now, force) === Infinity) return null;
      const off = gathered(body, force);
      const solver = giving(body, made, at, stuff, pressure);
      if (!solver) return null;
      loose = solver.below;
      solver.solve(off);
      const by = shifted(body, new Float64Array(made.length), off, -1);
      pressure = pressures(body, made, at, stuff, by);
      return by;
    });
    if (!found) pressure = before;
    return found;
  };
  for (const { at: now, share } of loaded(made, pull, find, steps)) yield { now, share, loose };
}

/** In how many ways a letter at rest would rather lean out of its plane, or turn in the clamp, than
 * stay. One is enough. */
export const leans = (body: Body, made: Float64Array, now: Float64Array, stuff: Stuff) =>
  giving(leaning(body), made, now, stuff, pressures(body, made, now, stuff))?.below ?? Infinity;
