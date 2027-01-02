/**
 * Light of one colour, and a clear pane in its way. Where the pane is etched deeper, the light
 * comes out earlier. From then on every place on it sends out a small wave of its own, and what
 * falls on a card is the sum of them all. All lengths are in micrometres.
 */
interface Lamp {
  name: string;
  /** The length of a wave in air. */
  wave: number;
  /** By so many waves gets ahead what goes through a micrometre of air instead of glass. */
  ahead: number;
}

/** Fused silica (Malitson 1965): how much slower light is in it, by the length of its wave. */
export function slowed(wave: number) {
  const square = wave * wave;
  const terms = [
    [0.6961663, 0.0684043],
    [0.4079426, 0.1162414],
    [0.8974794, 9.896161],
  ];
  return Math.sqrt(1 + terms.reduce((sum, [b, c]) => sum + (b * square) / (square - c * c), 0));
}

/** Three lasers that are sold by the thousand. */
export const LAMPS: readonly Lamp[] = [
  { name: "Red", wave: 0.638 },
  { name: "Green", wave: 0.532 },
  { name: "Blue", wave: 0.45 },
].map((lamp) => ({ ...lamp, ahead: (slowed(lamp.wave) - 1) / lamp.wave }));
/** The shortest wave is thrown least far aside, so its picture is the smallest. Cards are made for it. */
const LEAST = LAMPS[2].wave;

/** The pane is a mosaic of squares this wide, each etched to a depth of its own. */
export const PIXEL = 6;
/** And this deep at most: some four waves, or the three colours could not be told apart. */
export const DEEP = 5;

/** Where a card may stand. A wave from a point is the rounder the nearer that point is, by one over the
 * distance. In those terms these lie evenly apart. */
export const PLACES: readonly number[] = [120_000, 180_000, 360_000];

/** Which of them is nearest, in those terms. */
export const nearest = (away: number) =>
  PLACES.map((place) => Math.abs(1 / place - 1 / away)).reduce(
    (best, apart, i, all) => (apart < all[best] ? i : best),
    0,
  );

/** How much of the picture that the pane can throw with its shortest wave is card: across, and up. */
export const CARD: readonly [number, number] = [0.8, 0.6];
/** The same for any lamp, whose picture is larger. */
export const shareOf = ({ wave }: Lamp) => LEAST / wave;
export const cardAt = (away: number) => CARD.map((share) => (share * LEAST * away) / PIXEL);

/** The transform gives the light for evenly spaced sines of the angle. Where on a flat card does it fall
 * that leaves the pane for this step of `many`, counted from the middle? */
export function landing({ wave }: Lamp, many: number, away: number, across: number, up: number) {
  const [x, y] = [across, up].map((step) => (step * wave) / (many * PIXEL));
  const ahead = Math.sqrt(1 - x * x - y * y);
  return [(away * x) / ahead, (away * y) / ahead] as const;
}
