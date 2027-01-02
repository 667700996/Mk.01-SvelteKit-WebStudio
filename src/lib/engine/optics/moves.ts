/** What moves by itself: the glass is lifted from the table, and one word melts into the next. */

/** Seconds for either. */
const LIFT = 4.5;
const MELT = 1.6;

const eased = (t: number) => t * t * (3 - 2 * t);

/** Takes the height from one value to another. Any other value than it has set is somebody's wish, and ends it. */
export function createLift(low: number, high: number) {
  /** When it began, 0 before its first frame, or none. By the clock: a slow GPU skips, it does not dawdle. */
  let began: number | null = null;
  let set = 0;
  return {
    get going() {
      return began !== null;
    },
    /** Returns the height to begin at. */
    begin() {
      began = 0;
      return (set = low);
    },
    stop: () => void (began = null),
    /** The height now, at so many milliseconds, where it was last found at `at`. */
    step(at: number, clock: number) {
      if (at !== set) began = null;
      if (began === null) return at;
      began ||= clock;
      const t = Math.min(1, (clock - began) / 1000 / LIFT);
      if (t === 1) began = null;
      return (set = Math.round(10 * (low + (high - low) * eased(t))) / 10);
    },
  };
}

/** Turns one relief into another. */
export function createMelt(cells: number) {
  const shown = new Float32Array(cells);
  let from: Float32Array | null = null;
  let goal: Float32Array | null = null;
  let melted = 0;
  return {
    /** The heights on show, and those that they are to become. */
    shown,
    get goal() {
      return goal;
    },
    get going() {
      return from !== null;
    },
    /** At once, where there was nothing before or nothing may move. */
    into(next: Float32Array, atOnce: boolean) {
      from = !goal || atOnce ? null : shown.slice();
      goal = next;
      melted = 0;
      if (!from) shown.set(goal);
    },
    finish() {
      if (goal) shown.set(goal);
      from = null;
    },
    /** Returns whether anything has changed. */
    step(dt: number) {
      if (!goal || !from) return false;
      melted = Math.min(1, melted + dt / MELT);
      const t = eased(melted);
      for (let i = 0; i < shown.length; i++) shown[i] = from[i] + (goal[i] - from[i]) * t;
      if (melted === 1) from = null;
      return true;
    },
  };
}
