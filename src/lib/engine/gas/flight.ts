/**
 * The way back from the word, as it is worked out. That goes faster than an eye can follow, so the
 * flight keeps every moment until the clock has come to it.
 */
import type { GasNews } from "./work";

export type Flown = Extract<GasNews, { type: "back" }>;

export function createFlight() {
  let moments: Flown[] = [];
  /** The next of them to show. Null if it is over, or if no motion is wanted. */
  let next: number | null = null;
  let watched = false;
  return {
    get moments(): readonly Flown[] {
      return moments;
    },
    get flying() {
      return next !== null;
    },
    /** It is to be shown, but there has been no frame yet: the box is out of sight. */
    get unseen() {
      return next !== null && !watched;
    },
    clear() {
      [moments, next, watched] = [[], null, false];
    },
    start() {
      next = 0;
    },
    add: (moment: Flown) => void moments.push(moment),
    /** Time has run back to this. Gives the moments that are over by then, and were not before. */
    pass(time: number): Flown[] {
      if (next === null) return [];
      watched = true;
      const from = next;
      while (next < moments.length && moments[next].time >= time) next += 1;
      return moments.slice(from, next);
    },
    land() {
      next = null;
    },
  };
}
