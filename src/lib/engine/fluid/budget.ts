/**
 * How much of a frame the solver may have. How long a piece of work takes says little, since it may
 * wait behind the work of others. So the pieces grow until a frame of the page is late.
 */

/** A piece that comes back within so many milliseconds can grow quickly. */
const SLICE = 11;
/** By how much it grows then, and otherwise, and how much is left of it after a late frame. */
const GROW = { quick: 1.25, slow: 0.5, late: 0.7 };
/** Steps in the first piece, and in the largest. */
const PIECE = { first: 4, most: 80 };
/** A frame is late if it takes so many times as long as the quickest ones. */
const LATE = 1.3;
/** So many frames are looked at to find the beat, and it is no slower than this, in seconds. */
const BEAT = { frames: 30, slowest: 0.036 };
/** Into so many pieces an attempt is cut at most, and where every frame is late anyway. */
const PARTS = { most: 12, late: 3 };
/** Milliseconds that an attempt may take. Far above that, only the smallest grid will do. */
const AFFORDABLE = 160;
const HOPELESS = 4 * AFFORDABLE;
/** The first pieces wait for shaders to be compiled, and say nothing of the chip. */
const WARM = 5;

type Verdict = "affordable" | "dear" | "hopeless";

export function createBudget() {
  let units = PIECE.first;
  let cost = Infinity; // milliseconds that a step takes, at best
  let pieces = 0;
  let beat = 1 / 60;
  let quickest = Infinity;
  let frames = 0;

  return {
    /** Another grid: nothing is known of what it costs. */
    reset() {
      [units, cost, pieces] = [PIECE.first, Infinity, 0];
    },
    /** A frame took so many seconds. `whole` is how many steps an attempt has. */
    frame(dt: number, whole: number, last: boolean) {
      quickest = Math.min(quickest, dt);
      if (++frames % BEAT.frames === 0) {
        beat = Math.min(quickest, BEAT.slowest);
        quickest = Infinity;
      }
      // Where every frame is late, small pieces would only stretch the wait.
      const least = whole / (last ? PARTS.late : PARTS.most);
      if (dt > beat * LATE) units = Math.max(least, units * GROW.late);
    },
    /** How many steps are to be done next, with this share of the chip. */
    piece: (share: number) => Math.max(1, Math.round(units * share)),
    /** A piece of so many steps came back after so many milliseconds. */
    done(steps: number, took: number) {
      units = Math.min(PIECE.most, took < SLICE ? units * GROW.quick : units + GROW.slow);
      // The best one so far is the one to judge by.
      cost = Math.min(cost, took / steps);
      pieces += 1;
    },
    /** What an attempt of so many steps costs on this chip, once that can be said. */
    judge(whole: number, attempts: number): Verdict {
      const price = cost * whole;
      if (pieces < WARM || attempts > 1) return "affordable";
      if (price > HOPELESS) return "hopeless";
      return attempts === 1 && price > AFFORDABLE ? "dear" : "affordable";
    },
  };
}
