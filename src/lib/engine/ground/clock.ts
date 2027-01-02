/**
 * The time of something that becomes a word and goes on. It goes by itself, stands still for a
 * while at the word, and can be set to any step.
 */
interface Course {
  /** The step at which the word stands. */
  term: number;
  end: number;
  /** How long the word is left to stand, in seconds. */
  hold: number;
  /** So many times as fast it goes on after that: what is left takes much longer. */
  later: number;
  /** Seconds to stand at the end before it all begins anew. Without them it ends there. */
  again?: number;
}

export function createClock({ term, end, hold, later, again }: Course) {
  let at = 0;
  let going = false;
  let held = 0;
  /** For how long it has been over. */
  let over = 0;
  return {
    /** The step that is to be seen, and where between two steps the time really is. */
    get step() {
      return Math.floor(at);
    },
    get at() {
      return at;
    },
    /** For how many seconds the word has been standing by now. */
    get stood() {
      return at === term ? hold - held : 0;
    },
    get going() {
      return going;
    },
    play() {
      if (at >= end) at = 0;
      // Whoever lets it go on where the word stands has seen it.
      held = at >= term ? 0 : hold;
      going = true;
    },
    stop() {
      going = false;
    },
    set(step: number) {
      at = Math.min(end, Math.max(0, step));
      held = at >= term ? 0 : hold;
    },
    /** Seconds go by, with so many steps in each. */
    pass(seconds: number, pace: number) {
      if (!going) return;
      if (at === term && held > 0) {
        held -= seconds;
        return;
      }
      if (at >= end) {
        over += seconds;
        if (over >= again!) [at, held] = [0, hold];
        return;
      }
      const next = at + seconds * pace * (at < term ? 1 : later);
      at = Math.min(at < term ? term : end, next);
      over = 0;
      if (at >= end) going = again !== undefined;
    },
  };
}
