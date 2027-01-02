/**
 * The letter in time: it falls, swings and comes to rest, and somebody may pull at it. Every step
 * asks where the letter is a moment later, such that the forces there are what moved it there: an
 * answer that is never wild, however long the moment (backward differences of the second order:
 * Curtiss and Hirschfelder, 1952).
 */
import { factorised } from "../ground/fronts";
import type { Mesh } from "../ground/mesh";
import { type Body, fetched, gathered, pressures, shifted } from "./body";
import { touches } from "./touch";
import { CORNERS, massOf, movingOf, PARTS, type Pull, type Stuff, WIDE } from "./rubber";

/** What the air takes of every speed in a second. */
const AIR = 0.35;
/** How hard a skin pushes back: so many times what a piece of the gel would. */
const SKIN = 60;
/** How long rubber remembers a change of shape, in seconds: how thick it is, by how hard to shear. */
const LOSS = 0.016;

/** There, if the last round led no farther than this, in millimetres. */
const NEAR = 0.25;
/** Nobody gets farther than this in one round. */
const WILD = 40;
const ROUNDS = 12;
/** What is too much at once is halved so many times at most. */
const HALVES = 8;

/** So many steps can be taken back. */
const MEMORY = 16;

/** Two fingers, one in front of the letter and one behind it: a spring to where they are. */
export interface Grip {
  /** How much of it every point of a floor gets. All of them together are one. */
  shares: Float64Array;
  to: readonly [number, number];
}
/** How firm a hand is, in N/mm for each half of the letter, and how wide its fingers are, in millimetres. */
const HAND = 0.04;
const FINGER = 11;
/** What a finger holds that is put on a letter: most where it is, and less around it. */
export function gripped({ points }: Mesh, [x, y]: readonly [number, number]): Float64Array {
  const shares = Float64Array.from(points, ([u, v]) =>
    Math.exp(-((u - x) ** 2 + (v - y) ** 2) / FINGER ** 2),
  );
  const all = shares.reduce((sum, v) => sum + v, 0);
  return shares.map((v) => v / all);
}

/** What goes on around the letter while it moves. */
interface Around {
  pull: Pull;
  grip: Grip | null;
  /** As if the air were so much thicker. For whoever wants to see where it ends, and not the way. */
  calm: number;
}

interface Going {
  now: Float64Array;
  speed: Float64Array;
}

export function createSwing(body: Body, made: Float64Array, stuff: Stuff, from = made) {
  const { pieces, flat, floors, plan } = body;
  let { now, speed }: Going = { now: from.slice(), speed: new Float64Array(from.length) };
  let before: Going = { now, speed };
  let pressure = pressures(body, made, now, stuff);
  /** Where it was after each of the last steps, so that time can be taken back. */
  const past: {
    now: Float64Array;
    speed: Float64Array;
    before: Going;
    pressure: Float64Array[];
  }[] = [];
  const [X, x, some, v, w] = Array.from({ length: 5 }, () => new Float64Array(WIDE));
  const masses = pieces.map((corners) => {
    fetched(corners, made, X);
    const mass = new Float64Array(CORNERS ** 2);
    massOf(X, stuff, mass);
    return mass;
  });
  const stiff = pieces.map(() => new Float64Array(WIDE ** 2));
  const squeezes = pieces.map(() => new Float64Array(PARTS * (WIDE + 1)));
  const force = new Float64Array(from.length);
  /** Some piece that every corner belongs to, and which of its corners it is. */
  const homes = new Map(pieces.flatMap((corners, k) => [...corners].map((c, i) => [c, [k, i]])));

  /** How the letter pulls at `at`, if it has come there in this moment, and how that would change. */
  const feel = (
    at: Float64Array,
    speeds: Float64Array,
    gains: Float64Array,
    often: number,
    pull: Pull,
    air: number,
  ) => {
    force.fill(0);
    const inertia = often * often + air * often;
    for (let k = 0; k < pieces.length; k++) {
      const [corners, mass, K] = [pieces[k], masses[k], stiff[k]];
      fetched(corners, made, X);
      fetched(corners, at, x);
      fetched(corners, speeds, v);
      fetched(corners, gains, w);
      const thick = LOSS * stuff.shear;
      if (!movingOf(X, x, v, stuff, pull, pressure[k], thick, often, some, K, squeezes[k]))
        return false;
      for (let p = 0; p < CORNERS; p++)
        for (let i = 0; i < 3; i++) {
          let sum = some[3 * p + i];
          for (let q = 0; q < CORNERS; q++) {
            const m = mass[CORNERS * p + q];
            sum += m * (w[3 * q + i] + air * v[3 * q + i]);
            K[WIDE * (3 * p + i) + 3 * q + i] += inertia * m;
          }
          force[3 * corners[p] + i] += sum;
        }
    }
    return true;
  };

  /** What pulls and pushes from outside. */
  const meet = (at: Float64Array, grip: Grip | null) => {
    if (grip) {
      const { shares, to } = grip;
      const place = [0, 1].map((i) =>
        shares.reduce(
          (sum, share, p) =>
            sum + (share * (at[3 * p + i] + at[3 * ((floors - 1) * flat + p) + i])) / 2,
          0,
        ),
      );
      shares.forEach((share, p) => {
        if (share < 1e-6) return;
        for (const corner of [p, (floors - 1) * flat + p]) {
          const [k, c] = homes.get(corner)!;
          for (let i = 0; i < 2; i++) {
            force[3 * corner + i] += (HAND / 2) * share * (place[i] - to[i]);
            // As if the others stayed behind: that is never too soft.
            stiff[k][(WIDE + 1) * (3 * c + i)] += (HAND / 2) * share;
          }
        }
      });
    }
    for (const { corner, nx, ny, push, firm } of touches(body, at, SKIN * stuff.shear)) {
      const [k, i] = homes.get(corner)!;
      const [K, to] = [stiff[k], WIDE * 3 * i + 3 * i];
      force[3 * corner] -= push * nx;
      force[3 * corner + 1] -= push * ny;
      K[to] += firm * nx * nx;
      K[to + 1] += firm * nx * ny;
      K[to + WIDE] += firm * nx * ny;
      K[to + WIDE + 1] += firm * ny * ny;
    }
  };

  /** Where the letter is at the end of a moment. Its speed there is `a` times the way from where it
   * was, less `v0`, and what changes its speed is `a` times the speed, less `a0`. */
  const arrived = (
    was: Going,
    guess: Float64Array,
    a: number,
    v0: (i: number) => number,
    a0: (i: number) => number,
    around: Around,
  ): Going | null => {
    const held = pressure;
    const speedAt = (at: Float64Array) => at.map((value, i) => a * (value - was.now[i]) - v0(i));
    const look = (at: Float64Array) => {
      const speeds = speedAt(at);
      const gains = speeds.map((value, i) => a * value - a0(i));
      if (!feel(at, speeds, gains, a, around.pull, AIR * around.calm)) return null;
      meet(at, around.grip);
      return gathered(body, force);
    };
    let at = guess;
    let off = look(at);
    let astray = 0;
    for (let round = 0; round < ROUNDS && off; round++) {
      const solver = factorised(plan, (k, into) => into.set(stiff[k]), true);
      if (!solver) break;
      // It may fall either way from here. That is a sign of too much at once, if it stays so.
      astray = solver.below ? astray + 1 : 0;
      if (astray > 2) break;
      const way = off.slice();
      solver.solve(way);
      const by = shifted(body, new Float64Array(at.length), way, -1);
      const far = by.reduce((most, one) => Math.max(most, Math.abs(one)), 0);
      if (!(far < Infinity)) break;
      const grow = squeezes.map((squeeze, k) => {
        fetched(pieces[k], by, x);
        return Float64Array.from({ length: PARTS }, (_, m) =>
          x.reduce((sum, v, i) => sum + v * squeeze[m * WIDE + i], 0),
        );
      });
      const before = squeezes.map((squeeze) => squeeze.slice(PARTS * WIDE));
      const go = (share: number) => {
        pressure = before.map((parts, k) => parts.map((part, m) => part + share * grow[k][m]));
        return at.map((value, i) => value + share * by[i]);
      };
      if (far < NEAR) {
        at = go(1);
        return { now: at, speed: speedAt(at) };
      }
      at = go(Math.min(1, WILD / far));
      off = look(at);
    }
    pressure = held;
    return null;
  };

  /** The same with nothing but the last place to go by. What is too much at once is done in two halves,
   * and each of them in two if need be. Gives how far that came, and whether it was all of it. */
  const crept = (from: Going, dt: number, around: Around, halves: number): [Going, boolean] => {
    const a = 1 / dt;
    const next = arrived(
      from,
      from.now,
      a,
      () => 0,
      (i) => a * from.speed[i],
      around,
    );
    if (next) return [next, true];
    if (!halves) return [from, false];
    const [middle, whole] = crept(from, dt / 2, around, halves - 1);
    return whole ? crept(middle, dt / 2, around, halves - 1) : [middle, false];
  };

  return {
    get now() {
      return now;
    },
    /** How fast its fastest corner is, in mm/s. */
    get speed() {
      return speed.reduce((most, one) => Math.max(most, Math.abs(one)), 0);
    },
    /** Takes back so many steps: something else has happened in the meantime. */
    back(steps: number) {
      if (steps) ({ now, speed, before, pressure } = past.splice(-steps)[0]);
    },
    /** Goes on by so many seconds, always the same. Says no if it got stuck on the way, and waits. */
    step(dt: number, around: Around): boolean {
      past.push({ now, speed, before, pressure });
      if (past.length > MEMORY) past.shift();
      const next = arrived(
        { now, speed },
        now.map((value, i) => value + dt * speed[i]),
        1.5 / dt,
        (i) => (now[i] - before.now[i]) / (2 * dt),
        (i) => (4 * speed[i] - before.speed[i]) / (2 * dt),
        around,
      );
      const last = { now, speed };
      const [there, whole] = next ? [next, true] : crept(last, dt, around, HALVES);
      ({ now, speed } = there);
      if (!whole) speed = new Float64Array(now.length);
      before = whole ? last : { now, speed };
      return whole;
    },
  };
}
