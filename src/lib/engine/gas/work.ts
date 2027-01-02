/**
 * Keeps the marbles. Time runs backwards from the word until they are all over the box, and
 * forwards again to see that each comes back to its place. From then on it moves them to any time
 * by the law alone: nothing of the way is written down.
 */
import { mulberry32 } from "../random";
import { BOX, copyOf, createMover, energyOf, RADIUS, spreadOf, turnRound, type Gas } from "./gas";
import { REACH } from "./layout";

export { REACH };

/** Steps between two looks at them: where it has to be quick, and near the word, where all can see. */
const STRIDE = 40;
const CLOSE = { stride: 6, within: 1200 };
/** Steps at a time where nobody looks. */
const LEAP = 200;
/** How fast a marble goes, sideways and up: the usual difference from standing still, per step. */
const SPEED = 0.03 * RADIUS;

export type GasJob =
  /** Marbles at these places, x, y, x, y …, in units. */
  | { type: "make"; places: Int32Array; seed: number }
  | { type: "to"; time: number }
  /** Moves a marble by one unit: this one now, or one in the middle once it is that time again. */
  | { type: "nudge"; marble: number }
  | { type: "again"; time: number }
  | { type: "undo" };

export interface Frame {
  type: "frame";
  time: number;
  /** In radii of a marble. */
  places: Float32Array;
  /** How far each is from where it would be without the nudge, in radii, up to one. */
  strayed: Float32Array | null;
  spread: number;
  /** The same without the nudge. */
  still: number;
  lost: number;
  nudges: number;
  /** Steps in which the largest difference doubles, once it has done so often enough to tell. */
  doubling: number | null;
}
export type GasNews =
  | { type: "back"; time: number; spread: number; places: Float32Array }
  | { type: "checking"; time: number }
  /** How many marbles are not in their place, to the last bit, and how much energy was made on the
   * way to it. */
  | { type: "checked"; wrong: number; drift: number }
  /** How far they are spread at a time that is not on show: as it will be, or with the nudge. */
  | { type: "course"; time: number; spread: number; nudged: boolean }
  /** How many marbles will be more than a radius from their place in the word, after a nudge. */
  | { type: "fate"; lost: number }
  | Frame;

/** A gas that knows what time it is. */
function clocked(gas: Gas, time: number, onwards = true) {
  const move = createMover(gas.now.length / 2);
  return {
    gas,
    get time() {
      return time;
    },
    /** Goes towards a time, by so many steps at most. */
    go(to: number, most: number) {
      if (to !== time && to > time !== onwards) {
        turnRound(gas);
        time += onwards ? -1 : 1;
        onwards = !onwards;
      }
      const steps = Math.min(most, Math.abs(to - time));
      move(gas, steps);
      time += onwards ? steps : -steps;
      return time === to;
    },
    /** The same gas once more, at the same moment. */
    twin(change: (gas: Gas) => void) {
      const other = copyOf(gas);
      change(other);
      return clocked(other, time, onwards);
    },
  };
}
type Clocked = ReturnType<typeof clocked>;

/** Speeds as in a gas, and none for all of them together. */
export function warmed(places: Int32Array, seed: number): Gas {
  const random = mulberry32(seed);
  const speeds = Float64Array.from(places, () => {
    let sum = -3;
    for (let k = 0; k < 6; k++) sum += random();
    return sum * Math.SQRT2 * SPEED;
  });
  for (const side of [0, 1]) {
    let mean = 0;
    for (let k = side; k < speeds.length; k += 2) mean += (2 * speeds[k]) / speeds.length;
    for (let k = side; k < speeds.length; k += 2) speeds[k] -= mean;
  }
  return { now: places.slice(), before: places.map((at, k) => at - Math.round(speeds[k])) };
}

/** How many marbles are not where the others are, or do not move as they do. Bit for bit. */
export function misplaced(a: Gas, b: Gas): number {
  let wrong = 0;
  for (let k = 0; k < a.now.length; k += 2)
    if ([k, k + 1].some((i) => a.now[i] !== b.now[i] || a.before[i] !== b.before[i])) wrong += 1;
  return wrong;
}

/** How far marbles are apart in two gases, one by one, in units. */
const apart = (a: Int32Array, b: Int32Array) =>
  Float64Array.from({ length: a.length / 2 }, (_, i) =>
    Math.hypot(a[2 * i] - b[2 * i], a[2 * i + 1] - b[2 * i + 1]),
  );
const lostOf = (off: Float64Array) => off.reduce((sum, v) => sum + (v > RADIUS ? 1 : 0), 0);
/** The largest difference is looked at between so many doublings: from a few units to 1/16 radius. */
const [SMALL, LARGE] = [3, 18];
/** So long before the word the energy is compared. In the last steps many marbles touch, and there
 * it swings by a percent or two and comes back. */
const NEAR = 300;

const small = (now: Int32Array) => Float32Array.from(now, (v) => v / RADIUS);

export function keeper() {
  let still: Clocked | null = null;
  let nudged: Clocked | null = null;
  let nudges = 0;
  let home: Int32Array = new Int32Array(0);
  /** The largest difference when it could first be told from rounding: when, and its doublings. */
  let mark: { time: number; doublings: number } | null = null;
  let doubling: number | null = null;

  const frame = (): Frame => {
    const shown = nudged ?? still!;
    let strayed: Float32Array | null = null;
    let lost = 0;
    if (nudged) {
      const off = apart(nudged.gas.now, still!.gas.now);
      strayed = Float32Array.from(off, (v) => Math.min(1, v / RADIUS));
      lost = lostOf(off);
      const doublings = Math.log2(1 + off.reduce((a, b) => Math.max(a, b), 0));
      if (doublings < SMALL) mark = null;
      else if (!mark && doublings < LARGE) mark = { time: nudged.time, doublings };
      else if (mark && doublings < LARGE && doublings > mark.doublings + 3)
        doubling = Math.abs(nudged.time - mark.time) / (doublings - mark.doublings);
    }
    return {
      type: "frame",
      time: shown.time,
      places: small(shown.gas.now),
      strayed,
      spread: spreadOf(shown.gas.now),
      still: spreadOf(still!.gas.now),
      lost,
      nudges,
      doubling: nudged ? doubling : null,
    };
  };

  function* make(places: Int32Array, seed: number): Generator<GasNews> {
    [nudged, nudges, home] = [null, 0, places];
    const word = warmed(places, seed);
    const mine = clocked(copyOf(word), 0);
    const seen = (): GasNews => {
      const { now } = mine.gas;
      return { type: "back", time: mine.time, spread: spreadOf(now), places: small(now) };
    };
    yield seen();
    for (let there = false; !there; ) {
      there = mine.go(-REACH, mine.time > -CLOSE.within ? CLOSE.stride : STRIDE);
      yield seen();
    }
    const before = energyOf(mine.gas);
    // And forwards again, with nothing to go by but where they are and how they move.
    const again = mine.twin(() => {});
    while (!again.go(-NEAR, LEAP)) yield { type: "checking", time: again.time };
    const drift = places.length ? Math.abs(energyOf(again.gas) / before - 1) : 0;
    while (!again.go(0, LEAP)) yield { type: "checking", time: again.time };
    const wrong = misplaced(again.gas, word);
    still = mine;
    yield { type: "checked", wrong, drift };
    yield* course(again, REACH, false);
    yield frame();
  }

  /** Lets a gas run on, only to see how far it spreads. */
  function* course(gas: Clocked, to: number, nudged: boolean): Generator<GasNews> {
    for (let there = false; !there; ) {
      there = gas.go(to, STRIDE);
      yield { type: "course", time: gas.time, spread: spreadOf(gas.gas.now), nudged };
    }
  }

  /** Moves a marble by one unit, and looks ahead: does the word still come? And what comes of all? */
  function* nudge(marble: number): Generator<GasNews> {
    const from: Clocked = nudged ?? still!;
    nudged = from.twin(({ now, before }) => {
      now[2 * marble] += 1;
      before[2 * marble] += 1;
    });
    nudges += 1;
    [mark, doubling] = [null, null];
    still!.go(nudged.time, REACH);
    yield frame();
    const ahead = nudged.twin(() => {});
    // Once the word has been, nothing can change it.
    if (nudged.time < 0) {
      yield* course(ahead, 0, true);
      yield { type: "fate", lost: lostOf(apart(ahead.gas.now, home)) };
    }
    yield* course(ahead, REACH, true);
    // The laws run both ways: another marble here had another past.
    yield* course(
      nudged.twin(() => {}),
      -REACH,
      true,
    );
  }
  const middle = () => {
    const { now } = still!.gas;
    const off = (i: number) =>
      Math.hypot(now[2 * i] - BOX.width / 2, now[2 * i + 1] - BOX.height / 2);
    let best = 0;
    for (let i = 1; i < now.length / 2; i++) if (off(i) < off(best)) best = i;
    return best;
  };
  function* to(time: number): Generator<GasNews> {
    while (!still!.go(time, STRIDE)) {
      nudged?.go(still!.time, REACH);
      yield frame();
    }
    nudged?.go(still!.time, REACH);
  }

  return function* (job: GasJob): Generator<GasNews> {
    if (job.type === "make") return yield* make(job.places, job.seed);
    if (!still) return;
    if (job.type === "undo" || job.type === "again") [nudged, nudges] = [null, 0];
    if (job.type === "to" || job.type === "again") yield* to(job.time);
    if (job.type === "nudge") return yield* nudge(job.marble);
    if (job.type === "again") return yield* nudge(middle());
    yield frame();
  };
}
