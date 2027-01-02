/**
 * How near the ink comes to the word: of the newest plan while there is no take, and of the take on
 * screen from the moment it has got there.
 */
import type { Target } from "../gl";
import type { Fit, InverseSolver } from "./inverse";

/** Ink that is nearer to the word than this can be read. macOS Vision read 69 of 75 pictures above
 * it, and 17 of 86 below it: 23 words after 4 to 80 attempts. */
const CLOSE = 0.92;

export function createReading(changed: () => void) {
  let fit: Fit | null = null;
  let asked = false; // the take on screen was held against the word,
  let known = false; // and this is how near it comes
  return {
    get fit() {
      return fit;
    },
    /** Whether that is enough to read it, as far as its correlation tells. */
    get close() {
      return fit !== null && fit.correlation > CLOSE;
    },
    /** The same for the take on screen: not known before it was there. */
    get written() {
      return known && fit ? fit.correlation > CLOSE : null;
    },
    get due() {
      return !asked;
    },
    /** Another take begins. What is known of the plan stands until it gets there. */
    anew() {
      asked = known = false;
    },
    clear() {
      fit = null;
      asked = known = false;
    },
    /** Looks at the newest attempt, or at the take as it was `seen`. The answer comes some frames
     * later, and counts if it is `wanted` then. */
    measure(solver: InverseSolver, wanted: () => boolean, seen?: Target) {
      if (seen) asked = true;
      void solver.fit(seen).then((result) => {
        if (!wanted()) return;
        fit = result;
        known = true;
        changed();
      });
    },
  };
}
