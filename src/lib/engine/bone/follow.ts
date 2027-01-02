/**
 * The plate as it is seen: its shape, the forces in it and its bend. All three follow what was found
 * a little behind, so that bone seems to flow.
 */
import { BEND, HIGH, spread, type Spot, WIDE } from "./sheet";

/** Seconds in which it makes up most of what it is behind. */
const LAG = 0.12;
/** Nearer than this to what was found, in every number of it, it is there. */
const THERE = 0.05;
/** The bend is drawn so many times larger that nothing moves further than this, in millimetres. */
const FURTHEST = 7;
const TIMES = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
/** The bend is known at so many places up the sheet. */
export const ROWS = ((BEND - 1) * HIGH) / WIDE + 1;
/** The byte for a place where nothing pulls or presses. */
const CALM = 128;

/** What a worker knows of a plate. Shape and forces are `nx` cells wide. */
export interface Found {
  nx: number;
  shape: Uint8Array;
  force: Uint8Array;
  bend: Float32Array;
}

/** A round number of times that makes a bend easy to see, and no more. */
function enlarge(bend: Float32Array) {
  let most = 1e-6;
  for (let i = 0; i < bend.length; i += 2) most = Math.max(most, Math.hypot(bend[i], bend[i + 1]));
  return TIMES.findLast((times) => times * most <= FURTHEST) ?? 0;
}

const follower = (many: number, first = 0) => ({
  now: new Float32Array(many).fill(first),
  goal: new Float32Array(many).fill(first),
});

export function createFollow() {
  const shape = follower(WIDE * HIGH);
  const force = follower(WIDE * HIGH, CALM);
  const bend = follower(2 * BEND * ROWS);
  const all = [shape, force, bend];
  let settled = false;
  return {
    shape: shape.now,
    force: force.now,
    bend: bend.now,
    /** The shape that was found last. */
    found: shape.goal,
    get settled() {
      return settled;
    },
    /** Goes towards this from now on. Says how many times larger the bend is drawn. */
    to(news: Found) {
      spread(news.shape, news.nx, shape.goal);
      spread(news.force, news.nx, force.goal);
      const larger = enlarge(news.bend);
      for (let i = 0; i < news.bend.length; i++) bend.goal[i] = news.bend[i] * larger;
      settled = false;
      return larger;
    },
    /** So many seconds later, or all at once. */
    pass(seconds: number, atOnce: boolean) {
      const pace = atOnce ? 1 : 1 - Math.exp(-seconds / LAG);
      let most = 0;
      for (const { now, goal } of all)
        for (let i = 0; i < now.length; i++) {
          const step = (goal[i] - now[i]) * pace;
          now[i] += step;
          most = Math.max(most, Math.abs(step));
        }
      settled = atOnce || most < THERE;
      if (settled) for (const { now, goal } of all) now.set(goal);
    },
    /** How much lower a place hangs in the picture, in millimetres. */
    dropAt({ x, y }: Spot) {
      const row = Math.round((y / HIGH) * (ROWS - 1));
      return -bend.now[2 * (row * BEND + Math.round((x / WIDE) * (BEND - 1))) + 1];
    },
  };
}
export type Follow = ReturnType<typeof createFollow>;
