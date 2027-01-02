/** Light through glass: a pane whose relief gathers the light of the sun into the picture. */
import { scattered } from "../../optics/design";
import { glassDefaults, type Glass } from "../../optics/glass";
import { shapeLens, trace } from "../../optics/lens";
import { normalise, transport } from "../../optics/transport";
import { at, blank, HIGH, pictureOf, soften, WIDE, type Picture } from "../picture";
import { greys, span, type Hand, type Steps } from "./hand";

/** Light between the letters, against 1 on them: a pane cannot leave a place dark. */
const FLOOR = 0.1;
const RAYS = 600_000;
/** Points of a pane. */
export const PANE = { width: WIDE / 2, height: HIGH / 2 };

/** The heights of a pane, and how it hangs over the table. */
export interface Relief {
  relief: Float64Array;
  pane: Glass;
}
/** What is white in so much light. As for a camera, the brightest hundredth of the table, unless there
 * is less than that to be seen: then what the brightest fiftieth of the light reaches. */
export function whiteOf(landed: Float64Array) {
  const order = landed.slice().sort().reverse();
  const all = order.reduce((sum, v) => sum + v, 0);
  let [sum, at] = [0, 0];
  while (at < order.length - 1 && sum + order[at] < all / 50) sum += order[at++];
  const usual = order[Math.floor(order.length / 100)];
  return (order[at] > 2 * usual ? order[at] : usual) || 1;
}
/** The table under a pane, as a camera sees it. */
function* under({ relief, pane }: Relief): Steps<Picture> {
  const { width, height: rows } = PANE;
  const landed = trace(relief, PANE, pane, { rays: RAYS, random: scattered() });
  yield;
  const bright = whiteOf(landed);
  const table = { width, height: rows, ink: Float32Array.from(landed) };
  const out = blank();
  for (let y = 0; y < HIGH; y++)
    for (let x = 0; x < WIDE; x++)
      out.ink[y * WIDE + x] = Math.min(1, at(table, (x + 0.5) / 2, rows - (y + 0.5) / 2) / bright);
  return out;
}

export const glass: Hand<Relief> = {
  *find(seen) {
    const { width, height } = PANE;
    // Row 0 of a pane is the one nearest to the reader.
    const wanted = new Float64Array(width * height);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const i = 2 * (height - 1 - y) * WIDE + 2 * x;
        const ink = (seen[i] + seen[i + 1] + seen[i + WIDE] + seen[i + WIDE + 1]) / 4;
        wanted[y * width + x] = FLOOR + (1 - FLOOR) * ink;
      }
    let psi: Float64Array | null = null;
    for (const one of transport(normalise(wanted), PANE)) {
      psi = one.psi;
      yield;
    }
    const relief = shapeLens(psi!, PANE, { ...glassDefaults, thick: 0 });
    return {
      relief,
      pane: { ...glassDefaults, thick: 2 + relief.reduce((a, b) => Math.max(a, b)) },
    };
  },
  happen: under,
  /** The pane as it shines when it is held to a window: its slopes. */
  show({ relief }) {
    const { width, height } = PANE;
    const slopes = relief.map((z, i) => {
      const [x, y] = [i % width, Math.floor(i / width)];
      const right = relief[y * width + Math.min(width - 1, x + 1)];
      const above = relief[Math.min(height - 1, y + 1) * width + x];
      return right - z - (above - z);
    });
    const shine = greys(slopes, width, height);
    const picture = blank(width, height);
    for (let y = 0; y < height; y++)
      picture.ink.set(
        shine.ink.subarray((height - 1 - y) * width, (height - y) * width),
        y * width,
      );
    const [low, high] = span(relief);
    return {
      picture,
      said: `A pane of glass, ${(high - low).toFixed(1)} mm from its thinnest to its thickest`,
    };
  },
  /** As thick as the picture is dark. */
  take(seen, { relief, pane }) {
    const [low, high] = span(relief);
    const sheet = soften(pictureOf(seen), 4);
    const { width, height } = PANE;
    return {
      pane,
      relief: relief.map((_, i) => {
        const [x, y] = [i % width, height - 1 - Math.floor(i / width)];
        return low + (high - low) * at(sheet, 2 * x + 1, 2 * y + 1);
      }),
    };
  },
};
