/**
 * How much of the box is taken, over all of time: as it is, and as it would be without a nudge. It
 * keeps which moment is on show, and has gaps where nobody has been yet.
 */
import { REACH } from "./layout";

export interface GasCurve {
  /** The time of the marbles on show. The one in the params may be where somebody wants them. */
  at: number;
  shown: Float32Array;
  still: Float32Array;
}
interface Spread {
  time: number;
  spread: number;
}

/** Points of the curve on either side of the word. */
const BINS = 100;
const binOf = (time: number) => Math.round((time / REACH + 1) * BINS);
const unknown = () => new Float32Array(2 * BINS + 1).fill(NaN);

export function createStory() {
  const curve: GasCurve = { at: 0, shown: unknown(), still: unknown() };
  return {
    curve,
    clear() {
      curve.at = 0;
      curve.shown.fill(NaN);
      curve.still.fill(NaN);
    },
    /** There is one story only, and this is known of it. */
    mark({ time, spread }: Spread) {
      curve.shown[binOf(time)] = curve.still[binOf(time)] = spread;
    },
    stray({ time, spread }: Spread) {
      curve.shown[binOf(time)] = spread;
    },
    /** From a nudge on there are two stories, and nothing is known of the one that is shown. */
    part() {
      curve.shown.fill(NaN);
    },
    join() {
      curve.shown.set(curve.still);
    },
  };
}
