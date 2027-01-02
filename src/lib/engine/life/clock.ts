/**
 * The time of a history, as it is shown: back to its oldest generation, slowly up to the word, a long
 * look at the word, quickly through what becomes of it, and back again.
 */

/** Generations shown after the word. */
export const AHEAD = 48;
/** Seconds. */
const PACE = {
  /** For a generation before the word, and for one after it. */
  past: 0.62,
  ahead: 1 / 9,
  /** For one on the way back: after the word, and before it. */
  back: 1 / 40,
  backPast: 0.16,
  /** The word stands this long when it has come, and when time runs back past it. */
  word: 3.2,
  again: 1.4,
  /** A rest at either end. */
  end: 1.1,
};

export interface Clock {
  readonly time: number;
  readonly running: boolean;
  /** Puts it to this time, and stops it. */
  set(time: number): void;
  /** Runs from where it stands, `far` generations back at most. */
  play(far: number): void;
  pause(): void;
  /** So many seconds later. */
  tick(seconds: number): void;
}

export function createClock(): Clock {
  let [time, running, rewinding, far] = [0, false, false, 0];
  /** How long it still stands still, and how long it has stood at this time already. */
  let wait = 0;
  let stood = 0;

  return {
    get time() {
      return time;
    },
    get running() {
      return running;
    },
    set(to) {
      if (to !== time) stood = 0;
      [time, running] = [to, false];
    },
    play(back) {
      far = back;
      running = true;
      // From the word it goes back to where the word came from, once it has been read.
      rewinding = time === 0 && far > 0;
      wait = rewinding ? Math.max(0, PACE.word - stood) : time === 0 ? PACE.end : 0;
      if (time >= AHEAD) rewinding = true;
    },
    pause() {
      running = false;
    },
    tick(seconds) {
      if (!running || wait > 0) {
        wait = running ? wait - seconds : 0;
        stood += seconds;
        return;
      }
      stood = 0;
      if (rewinding) {
        const next = Math.ceil(time - 1e-6) - 1;
        time = Math.max(next, time - seconds / (time > 0 ? PACE.back : PACE.backPast));
        if (time === 0) wait = far ? PACE.again : PACE.end;
        if (time > -far) return;
        [time, rewinding, wait] = [-far, false, PACE.end];
        return;
      }
      const next = Math.floor(time + 1e-6) + 1;
      time = Math.min(next, time + seconds / (time < 0 ? PACE.past : PACE.ahead));
      if (time === 0) wait = PACE.word;
      if (time >= AHEAD) [rewinding, wait] = [true, PACE.end];
    },
  };
}

/** From one generation of the past to the next time starts and stops, and the picture with it. */
export function eased(time: number) {
  const whole = Math.floor(time);
  const part = time - whole;
  if (time >= 0 || part === 0) return time;
  const quick = Math.min(1, part / 0.6);
  return whole + quick * quick * (3 - 2 * quick);
}
