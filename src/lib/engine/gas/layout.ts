/** The measures of the marbles' world that the page needs before any marble is there. */

/** The box, in radii of a marble. */
export const WIDE = 240;
export const HIGH = 150;
/** Steps from the gas to the word, and from the word to the end. */
export const REACH = 4000;

/** Left free above the box, for the readouts, and around everything, in pixels. */
const HEAD = 44;
const RIM = 14;
/** Between the box and the strip under it that shows all of the story at once. */
const GAP = 12;
/** The strip's share of the height, and its least and most in pixels. */
const STRIP = { share: 0.13, least: 42, most: 78 };

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The box as large as it fits, and the strip under it, as wide as the box is. In pixels. */
export function layOut(width: number, height: number): { box: Rect; strip: Rect } {
  const low = Math.min(STRIP.most, Math.max(STRIP.least, STRIP.share * height));
  const room = Math.max(1, height - HEAD - GAP - low - RIM);
  const across = Math.max(1, Math.min(width - 2 * RIM, (room * WIDE) / HIGH));
  const down = (across * HIGH) / WIDE;
  const left = (width - across) / 2;
  const top = HEAD + (room - down) / 2;
  return {
    box: { left, top, width: across, height: down },
    strip: { left, top: top + down + GAP, width: across, height: low },
  };
}
