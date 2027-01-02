/**
 * The crank, and who turns it: the machine by itself, once round and again after a look at the word,
 * or a hand. Its angle lies in the params, in degrees, where the slider reads and writes it.
 */

/** Seconds for the first turn, which is to show the word soon, and for all later ones. */
const FIRST = 4.2;
const TURNING = 15;
/** Seconds for a look at the word before it is written again. */
const LOOKING = 4;
/** Seconds in which the parts come down and the eye goes back from the paper. */
const SETTLING = 1;
/** Of that, how long each part falls. Before the last one is down, nothing turns. */
export const FALL = 0.35;
export const ROUND = 360;

export function createCrank(
  params: { crank: number },
  on: { moved(): void; turning(turning: boolean): void },
) {
  /** Where it was last put from in here. Anything else is somebody's hand. */
  let set = params.crank;
  let turning = false;
  let wait = 0;
  /** How many whole turns this machine has made by itself. */
  let turns = 0;
  /** How much of the way from the paper to the whole machine is still to go, from 1 to 0. */
  let settling = 0;

  const show = (crank: number) => {
    params.crank = set = Math.min(ROUND, Math.max(0, crank));
    on.moved();
  };
  const turn = (to: boolean) => {
    if (turning === to) return;
    turning = to;
    on.turning(turning);
  };
  const again = () => {
    settling = 1;
    show(0);
  };
  const play = () => {
    if (turning) return;
    wait = 0;
    if (params.crank >= ROUND) again();
    turn(true);
  };
  return {
    get turning() {
      return turning;
    },
    get settling() {
      return settling;
    },
    /** This machine has yet to write its first word. */
    get first() {
      return turns === 0;
    },
    show,
    halt: () => turn(false),
    play,
    /** There is a new machine, unless somebody had stopped it here before the browser took the picture away. */
    begin() {
      turns = 0;
      if (params.crank) return;
      settling = 1;
      play();
    },
    /** Nobody wants to see it move: the word is written. */
    finish() {
      turns = 0;
      show(ROUND);
    },
    /** Everything is in its place at once. */
    settle() {
      settling = 0;
    },
    pass(seconds: number) {
      if (params.crank !== set) {
        turn(false);
        set = params.crank;
      }
      settling = Math.max(0, settling - seconds / SETTLING);
      if (!turning) return;
      if (wait > 0) {
        wait -= seconds;
        if (wait <= 0) again();
        return;
      }
      if (settling > FALL) return;
      show(params.crank + (ROUND * seconds) / (turns ? TURNING : FIRST));
      if (params.crank < ROUND) return;
      turns += 1;
      wait = LOOKING;
    },
  };
}
