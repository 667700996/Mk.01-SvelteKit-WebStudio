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
};

/** The shadow of a solid that is turned so far, on the sheet. */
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
