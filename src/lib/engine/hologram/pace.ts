/**
 * How much of the search the machine can do between two frames. It keeps how many attempts go out
 * together and how large the pane is, and learns both from how long the attempts take.
 */

/** Squares along a side. A pane with fewer of them is smaller, and what it writes is coarser. */
export const LEVELS = [512, 256, 128];
/** Milliseconds that one attempt may take before a smaller pane has to do. */
const AFFORDABLE = 180;
/** It is decided after so many batches: the first ones also wait for the shaders. */
const TRIED = 4;
/** A batch is to take between so many milliseconds: two or three frames. */
const BATCH = [30, 50];

export function createPace() {
  let level = 0;
  let batch = 1;
  let quickest = Infinity;
  let tries = 0;
  return {
    get many() {
      return LEVELS[level];
    },
    get batch() {
      return batch;
    },
    /** A batch has come back after so many milliseconds. Says whether the pane has to be smaller. */
    took(time: number) {
      quickest = Math.min(quickest, time / batch);
      if (++tries === TRIED && quickest > AFFORDABLE && level < LEVELS.length - 1) {
        level = quickest > 5 * AFFORDABLE ? LEVELS.length - 1 : level + 1;
        [quickest, tries] = [Infinity, 0];
        return true;
      }
      if (time < BATCH[0]) batch += 1;
      else if (time > BATCH[1]) batch = Math.max(1, batch - 1);
      return false;
    },
  };
}
