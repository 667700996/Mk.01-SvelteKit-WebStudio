/** A solid that has the picture in its shadow. */
import { PLINTH } from "../../shadow/arrange";
import { brace, carve, type Drawing } from "../../shadow/carve";
import { look } from "../../shadow/look";
import { cast, skin, type Skin } from "../../shadow/skin";
import { at, blank, HIGH, soften, WIDE, type Picture } from "../picture";
import { count, type Hand } from "./hand";

/** Cells of a drawing for a solid. */
export const FACE = { width: 160, height: 76 };

/** A solid on its plinth, cell by cell, and the row of the picture that the plinth stands under. */
export interface Solid {
  solid: Uint8Array;
  side: number;
  height: number;
  ground: number;
}
/** A solid with the picture in its shadow from the front, and again from the side. */
export const solid: Hand<Solid> = {
  *find(seen) {
    const scale = WIDE / FACE.width;
    let ground = HIGH;
    while (ground > 1 && !seen.subarray((ground - 1) * WIDE, ground * WIDE).includes(1))
      ground -= 1;
    const drawing: Drawing = {
      ...FACE,
      ink: Uint8Array.from({ length: FACE.width * FACE.height }, (_, i) => {
        const z = Math.floor(i / FACE.width) - PLINTH;
        if (z < 0) return 1;
        const y = Math.floor(ground - (z + 0.5) * scale);
        return y >= 0 ? seen[y * WIDE + Math.floor(((i % FACE.width) + 0.5) * scale)] : 0;
      }),
    };
    brace(drawing);
    yield;
    const { solid, side, height } = carve({
      drawings: [drawing, drawing],
      thick: 2.5,
      base: PLINTH,
    });
    return { solid, side, height, ground };
  },
  happen: (cause) => shadowOf(skin(cause.solid, cause.side, cause.height), 0, cause.ground),
  show: ({ solid, side, height }) => ({
    picture: standing(skin(solid, side, height), FACE.height),
    said: `A solid of ${count(
      solid.reduce((a, b) => a + b, 0),
      "cell",
    )}`,
  }),
  /** The picture as a floor plan, with walls as high as the letters. */
  take(seen, { solid, side, height, ground }) {
    const scale = WIDE / FACE.width;
    const inked = (y: number) => seen.subarray(y * WIDE, (y + 1) * WIDE).includes(1);
    let top = 0;
    while (top < ground && !inked(top)) top += 1;
    const roof = PLINTH + Math.ceil((ground - top) / scale);
    const plan = solid.map((on, i) => {
      const z = Math.floor(i / side ** 2);
      if (z < PLINTH) return on;
      const x = Math.floor(((i % side) - (side - FACE.width) / 2 + 0.5) * scale);
      const y = Math.floor(HIGH / 2 + ((Math.floor(i / side) % side) - side / 2 + 0.5) * scale);
      return z < roof && x >= 0 && x < WIDE && y >= 0 && y < HIGH ? seen[y * WIDE + x] : 0;
    });
    return { solid: plan, side, height, ground };
  },
};

function shadowOf(surface: Skin, angle: number, ground: number) {
  const scale = WIDE / FACE.width;
  const { dark, width, height } = cast(surface, angle, FACE.width, FACE.height);
  const shadow: Picture = { width, height, ink: Float32Array.from(dark) };
  const finer = width / FACE.width;
  const out = blank();
  for (let y = 0; y < ground; y++) {
    // Not into the plinth, which is dark all across.
    const z = Math.max(PLINTH + 0.5, (ground - y - 0.5) / scale + PLINTH);
    for (let x = 0; x < WIDE; x++)
      out.ink[y * WIDE + x] = at(shadow, ((x + 0.5) / scale) * finer, z * finer);
  }
  return out;
}

/** The solid as it stands in front of somebody, a little from above. */
function standing(surface: Skin, high: number): Picture {
  const [scale, tilt] = [1.95, 0.42];
  const { dark } = look(surface, {
    ...{ width: WIDE, height: HIGH, scale, tilt, turn: 0.62 },
    middle: 0.3 * high - (0.03 * HIGH) / (scale * Math.cos(tilt)),
  });
  return soften({ width: WIDE, height: HIGH, ink: dark }, 0.6);
}
