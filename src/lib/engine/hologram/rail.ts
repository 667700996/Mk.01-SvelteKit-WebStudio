/**
 * What moves the card along its rail when no hand is on it: once round by itself, with a rest
 * wherever there are words, and then where it is sent.
 */

/** Seconds from one place to another. */
const SLIDE = 1.1;
/** Seconds of rest at each place that has words, while it goes round. */
const REST = 1.6;

export function createRail(
  /** Where the places are, and where the card stands at first, in metres. */
  places: readonly number[],
  first: number,
  onPut: (away: number) => void,
) {
  let now = first;
  let way: { from: number; to: number; gone: number } | null = null;
  /** The places that are yet to be shown, until somebody takes over. */
  let round = places.map((_, place) => place).slice(1);
  let rested = 0;

  const put = (away: number) => {
    now = away;
    onPut(away);
  };
  const arrive = () => {
    if (way) put(way.to);
    way = null;
  };
  const slideTo = (place: number) => {
    way = { from: now, to: places[place], gone: 0 };
  };

  return {
    put,
    arrive,
    slideTo,
    takeOver() {
      way = null;
      round = [];
    },
    /** Somebody else has put it there. Says whether that is news. */
    found(away: number) {
      const moved = away !== now;
      now = away;
      return moved;
    },
    /** Time goes by. At which places there are words is known once they can be read, and not before. */
    pass(dt: number, worded: ((place: number) => boolean) | null) {
      if (way) {
        way.gone = Math.min(1, way.gone + dt / SLIDE);
        const eased = way.gone ** 2 * (3 - 2 * way.gone);
        put(way.from + eased * (way.to - way.from));
        if (way.gone === 1) arrive();
      } else if (worded && round.length && (rested += dt) >= REST) {
        rested = 0;
        const next = round.findIndex(worded);
        if (next >= 0) slideTo(round[next]);
        round = next < 0 ? [] : round.slice(next + 1);
      }
    },
    get busy() {
      return way !== null || round.length > 0;
    },
  };
}
export type Rail = ReturnType<typeof createRail>;
