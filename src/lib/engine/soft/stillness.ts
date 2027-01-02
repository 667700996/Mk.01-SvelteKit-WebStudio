/** Whether the letters have come to rest: when they have been quiet for long, or when one cannot go on. */

/** At rest: slower than this, in mm/s, for so many steps. */
const SLOW = 0.5;
const QUIET = 12;
/** Somebody cannot move on for so many steps: that will not change any more. */
const LOST = 20;

export function createStillness() {
  let quiet = 0;
  let lost = 0;
  return {
    /** One of them got stuck, and nobody knows how it would go on. */
    get stuck() {
      return lost >= LOST;
    },
    disturb() {
      quiet = lost = 0;
    },
    /** A step was taken, as fast as this at most. `changing`: what pulls at them is not yet what it
     * is to be. Says whether it is over. */
    after({ speed, changing, stuck }: { speed: number; changing: boolean; stuck: boolean }) {
      lost = stuck ? lost + 1 : 0;
      quiet = speed < SLOW && !changing && !stuck ? quiet + 1 : 0;
      return quiet >= QUIET || lost >= LOST;
    },
  };
}
