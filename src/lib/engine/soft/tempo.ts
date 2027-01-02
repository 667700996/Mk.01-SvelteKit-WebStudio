/**
 * How fast time runs for the letters. Where a step takes longer to work out than to show, they move
 * slower, never by fits and starts: the last steps tell how fast time may run. All times are in
 * seconds.
 */

export const STEP = 1 / 30;
export const LEAP = 1 / 12;
/** For so long they can be seen as they were cast, before they are let go. */
const HOLD = 0.7;
/** How quickly the pace follows what the workers can do, in 1/s. */
const FOLLOW = 3;
/** Each step that was worked out counts for such a part in how long they take. */
const PART = 1 / 4;
/** After so much time it can be said how fast theirs runs. */
const KNOWN = 0.5;

export function createTempo() {
  let pace = 0;
  let takes = STEP;
  let hold = 0;
  /** How far the picture is on its way to the next moment, from 0 to 1. */
  let along = 0;
  /** Theirs and ours, since they were let go. */
  let [theirs, ours] = [0, 0];
  return {
    get along() {
      return along;
    },
    /** They are still held up, as they came out of their moulds. */
    get holding() {
      return hold > 0;
    },
    /** How fast their time runs, by ours, once that can be said. */
    get pace() {
      return ours > KNOWN ? Math.min(1, theirs / ours) : null;
    },
    stop() {
      along = 0;
    },
    /** They hang in their clamps, and are let go in a moment. */
    begin() {
      [pace, hold, along] = [0, HOLD, 0];
    },
    compare() {
      theirs = ours = 0;
    },
    took(time: number) {
      takes += PART * (time - takes);
    },
    /** A moment was shown that nobody had to wait for. */
    leap() {
      theirs += LEAP;
    },
    /** Time goes on. Of the moments that are `ready`, where there is `room` for so many, this many are over. */
    pass(
      seconds: number,
      { ready, room, running }: { ready: number; room: number; running: boolean },
    ) {
      hold -= seconds;
      if (hold > 0) return 0;
      if (running || ready) ours += seconds;
      // As fast as the workers are, and a little slower the less there is in hand.
      const can = running ? Math.min(1, (STEP / takes) * (0.5 + 0.8 * (ready / room))) : 1;
      pace += (can - pace) * Math.min(1, FOLLOW * seconds);
      along += (pace * seconds) / STEP;
      const over = Math.min(ready, Math.floor(along));
      // Past the last one there is nowhere to go yet.
      along = over < ready ? along - over : 0;
      theirs += over * STEP;
      return over;
    },
  };
}
