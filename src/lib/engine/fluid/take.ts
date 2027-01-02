/**
 * What is on show at a moment: of the take, which runs through the word and out the other side, and
 * of the rehearsals before it. Each keeps its own time, and says which step of the flow is to
 * carry the ink, and how far.
 */
import { createClock } from "../ground/clock";

/** Steps the fluid runs on after the word, with no force left on it. */
export const COAST = 14;
/** Seconds the word stands still, and how long the colour of speed takes to drain out of it then. */
const HOLD = 2.4;
const DRAIN = 0.33;
/** A rehearsal: so many seconds through all steps, and a moment at the end of them. */
const REHEARSAL = { through: 1.1, rest: 0.45 };

/** The word is whole after so many steps. */
export function createTake(steps: number) {
  const length = steps + COAST;
  const clock = createClock({ term: steps, end: length, hold: HOLD, later: 1 });
  const { play, stop, set, pass } = clock;
  return {
    length,
    get at() {
      return clock.at;
    },
    play,
    stop,
    set,
    pass,
    /** With the step of the force that pushes now, if any does. */
    now(running: boolean) {
      const { at, stood } = clock;
      const step = Math.min(length - 1, Math.max(0, Math.ceil(at) - 1));
      // Still ink is plain ink: the colour of speed drains away as the word stands.
      const glow = at !== steps ? 1 : running ? Math.max(0, 1 - stood / DRAIN) : 0;
      return { step, share: at - step, glow, force: at < steps ? Math.floor(at) : null };
    },
  };
}

/** The newest attempt from the bar to where it gets, over and over. */
export function createRehearsal(steps: number) {
  let time = 0;
  return {
    restart() {
      time = 0;
    },
    pass(seconds: number) {
      time = (time + seconds) % (REHEARSAL.through + REHEARSAL.rest);
      const at = Math.min(1, time / REHEARSAL.through) * steps;
      const step = Math.min(steps - 1, Math.floor(at));
      return { step, share: at - step };
    },
  };
}
