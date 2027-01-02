/** From where the pane and its light are looked at, so that the word is as large as it can be. */

/** Degrees that the eye looks down. From here the word begins right under the pane: from lower down
 * the two are farther apart, and from higher up the glass would stand before the word. */
const DOWN = 64;
/** The far part of the pane may run out of the picture, so that there is more room for the word. */
const LEFT_OUT = 0.2;
/** Millimetres from the eye to the middle of it all. */
const AWAY = 460;
/** A rim below and at the sides, as a part of the picture. */
const RIM = 0.05;

type Spot = readonly [number, number, number];

export interface Look {
  uEye: Spot;
  uAhead: Spot;
  uRight: Spot;
  uUp: Spot;
  /** Half of what is seen, across and up, one millimetre away from the eye. */
  uField: readonly [number, number];
  /** And how far the middle of the picture lies above the line of sight there. */
  uShift: number;
  /** Millimetres of a pixel, in the middle. */
  uPixel: number;
}

interface Staged {
  /** Half the sides of the pane, and how thick it is. */
  half: readonly [number, number];
  thick: number;
  /** How high it hangs at most, as far as the picture is concerned. */
  high: number;
  /** Degrees that the viewer has walked round the table. */
  turn: number;
}

const dot = (a: Spot, b: Spot) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function lookAt(
  { half, thick, high: top, turn }: Staged,
  [wide, tall]: readonly [number, number],
): Look {
  const [s, c] = [Math.sin(radians(turn)), Math.cos(radians(turn))];
  const [d, l] = [Math.sin(radians(DOWN)), Math.cos(radians(DOWN))];
  const uAhead: Spot = [s * l, c * l, -d];
  const uRight: Spot = [c, -s, 0];
  const uUp: Spot = [s * d, c * d, l];
  const uEye: Spot = [-uAhead[0] * AWAY, -uAhead[1] * AWAY, top / 2 - uAhead[2] * AWAY];
  // The corners of the pane, and of its light on the table.
  let [low, high, side] = [Infinity, -Infinity, 0];
  for (const z of [0, top + thick])
    for (const x of [-half[0], half[0]])
      for (const y of [-half[1], z ? half[1] * (1 - 2 * LEFT_OUT) : half[1]]) {
        const to: Spot = [x - uEye[0], y - uEye[1], z - uEye[2]];
        const deep = dot(to, uAhead);
        low = Math.min(low, dot(to, uUp) / deep);
        high = Math.max(high, dot(to, uUp) / deep);
        side = Math.max(side, Math.abs(dot(to, uRight)) / deep);
      }
  const field = Math.max((high - low) / (2 - RIM), ((1 + RIM) * side * tall) / wide);
  return {
    uEye,
    uAhead,
    uRight,
    uUp,
    uField: [(field * wide) / tall, field],
    // The rim is below. At the top the pane goes on.
    uShift: low + field * (1 - RIM),
    uPixel: (2 * field * AWAY) / tall,
  };
}
