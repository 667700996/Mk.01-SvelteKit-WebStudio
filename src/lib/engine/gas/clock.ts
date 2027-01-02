/**
 * The time of the marbles as it is shown: fast far from the word, and the slower the nearer.
 * Nothing but the pace is made up. Which marbles are where is the keeper's to say.
 */
import { REACH } from "./layout";

/** Steps for each second: in the word, and so many steps from it, with a straight line between. */
const SLOW = 260;
const FAST = 2400;
const FAR = 2000;
/** Time runs back this much faster than forwards: the way there is the one to look at. */
const BACK = 1.5;
/** Seconds of looking: at the word it starts from, at the gas, and at the word that came. */
const REST = { first: 0.8, gas: 0.5, word: 2.6 };
/** So many steps ahead of what is on show, the clock waits. More than any one tick is worth. */
const MOST = 200;

/** How fast time runs at a moment, in steps for each second. */
const paceAt = (time: number) => SLOW + (FAST - SLOW) * Math.min(1, Math.abs(time) / FAR);

export function createClock() {
  let time = 0;
  let wait = 0;
  let back = false;
  return {
    get time() {
      return time;
    },
    /** Starts from a time. At first the word stands there, and time runs back from it. */
    from(start: number, first = false) {
      time = start;
      back = first || start >= REACH;
      wait = first ? REST.first : start === 0 ? 0 : REST.gas;
    },
    /** Goes on by some seconds. `shown` is where the marbles are by now, in steps. */
    tick(seconds: number, shown: number) {
      if (wait > 0) return void (wait -= seconds);
      const next = time + seconds * paceAt(time) * (back ? -BACK : 1);
      if (Math.abs(next - shown) > MOST) return;
      const came = !back && time < 0 && next >= 0;
      time = came ? 0 : Math.max(-REACH, Math.min(REACH, next));
      if (came) wait = REST.word;
      if (Math.abs(time) === REACH) [wait, back] = [REST.gas, time > 0];
    },
  };
}
