/** The three acts: the sheet is folded, it is cut, and it is opened. One number tells the time of all. */

/** Where each act ends. */
export const FOLDED = 1;
export const CUT = 2;
export const OPEN = 3;
/** Seconds that each act takes. */
const TAKES = [3.4, 1.9, 2.6];
/** Seconds to look at what each act has come to. */
const REST = 0.3;

const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

export interface Moment {
  /** How far the sheet is folded. */
  share: number;
  /** How far the knife is along the line, from 0 to 1, how high it is held, and how much of it is there. */
  knife: { along: number; lift: number; size: number } | null;
  /** How far the eye has stepped back to see all of the knife. */
  back: number;
  /** How far the cut has come open. It follows the knife, and what falls out comes away behind it. */
  apart: number;
  /** How far the two are on their way to where they lie open. */
  open: number;
}

export function momentOf(time: number): Moment {
  if (time <= FOLDED) return { share: smooth(time), knife: null, back: 0, apart: 0, open: 0 };
  if (time < CUT) {
    const part = time - FOLDED;
    // It comes down beside the paper, goes all the way along, and is taken away.
    const lift = 1 - smooth((part - 0.12) / 0.1) + smooth((part - 0.76) / 0.1);
    const size = smooth((part - 0.08) / 0.08) * (1 - smooth((part - 0.82) / 0.08));
    return {
      share: 1,
      knife: size ? { along: smooth((part - 0.22) / 0.54), lift, size } : null,
      back: smooth(part / 0.12) * (1 - smooth((part - 0.88) / 0.12)),
      apart: smooth((part - 0.27) / 0.73),
      open: 0,
    };
  }
  const open = smooth(time - CUT);
  return { share: 1 - open, knife: null, back: 0, apart: 1, open };
}

/** The time after so many seconds of play, and what is left of a rest between two acts. */
export function onwards(time: number, rest: number, seconds: number) {
  if (rest > seconds) return { time, rest: rest - seconds };
  const act = Math.min(2, Math.floor(time));
  const next = time + (seconds - Math.max(0, rest)) / TAKES[act];
  return next >= act + 1 ? { time: act + 1, rest: REST } : { time: next, rest: 0 };
}
