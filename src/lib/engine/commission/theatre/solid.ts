/** The solid: first from above, and then one looks at it from where it says something. */
import { FACE, type Solid } from "../../relay/hands/solid";
import { PLINTH } from "../../shadow/arrange";
import { look, type View } from "../../shadow/look";
import { skin, type Skin } from "../../shadow/skin";
import { mix, partsOf, plate, ramp, type Play, type Stage } from "./stage";

export function solid({ solid, side, height: high, ground }: Solid): Play {
  let own: Skin | null = null;
  const surface = () => (own ??= skin(solid, side, high));
  /** How far what stands on the plinth goes from the middle, in cells. */
  let far = 0;
  solid.forEach((on, i) => {
    if (!on || i < (PLINTH + 1) * side * side) return;
    const at = [i % side, Math.floor(i / side) % side].map((v) => Math.abs(v + 0.5 - side / 2));
    // On the poster it stands on its corner.
    far = Math.max(far, (at[0] + at[1]) / Math.SQRT2);
  });
  let picture: ReturnType<typeof plate> | null = null;
  let plan: ReturnType<typeof plate> | null = null;
  let planned = "";

  /** Seen from above, as it stands when the picture is in front: the other half of its drawing. */
  function planOf({ width, tone }: Stage) {
    const size = Math.round(width);
    const shade = tone(0.35);
    if (plan?.canvas.width === size && planned === shade) return plan;
    planned = shade;
    plan = plate(size, size);
    const view = { width: size, height: size, scale: size / side, turn: 0, middle: 0 };
    const { level } = look(surface(), { ...view, tilt: Math.PI / 2 });
    const colour = partsOf(shade);
    // The last row and the last column have nobody to compare with.
    for (let y = 0; y < size - 1; y++)
      for (let x = 0; x < size - 1; x++) {
        const i = y * size + x;
        // The edges of the parts, and a little of what is between them.
        const steep = Math.abs(level[i] - level[i + 1]) + Math.abs(level[i] - level[i + size]);
        if (level[i] <= PLINTH + 0.5 && steep <= 3) continue;
        for (let k = 0; k < 3; k++) plan.data[4 * i + k] = colour[k];
        plan.data[4 * i + 3] = steep > 3 ? 255 : 70;
      }
    plan.put();
    return plan;
  }

  let shown: Stage | null = null;
  function draw(stage: Stage, at: number) {
    shown = stage;
    const { g, tone, still, width, height } = stage;
    const fine = still ? 2 : 1;
    const size = { width: Math.round(fine * width), height: Math.round(fine * height) };
    if (picture?.canvas.width !== size.width || picture.canvas.height !== size.height)
      picture = plate(size.width, size.height);
    const turn = ramp(at, 0, 0.9);
    const flat = size.width / FACE.width;
    const view: View = {
      ...size,
      turn: (Math.PI / 4) * (1 - ramp(at, 0.1, 1)),
      tilt: (Math.PI / 2) * (1 - turn),
      scale: mix(Math.min((0.48 * size.width) / Math.max(20, far), 3 * flat), flat, turn),
      // From above it stands in the middle. From the front, the picture does.
      middle: mix(0, PLINTH + ((ground - 128) * FACE.width) / 512, turn),
    };
    const { dark, level } = look(surface(), view);
    const { data } = picture;
    data.fill(0);
    const colours = Array.from({ length: 256 }, (_, i) => partsOf(tone(0.8 * (1 - i / 255))));
    const ink = stage.ink.map((v) => 255 * v);
    const plain = ramp(at, 0.7, 1);
    for (let i = 0; i < dark.length; i++) {
      if (!dark[i]) continue;
      const up = (level[i] - PLINTH) / (high - PLINTH);
      const colour = colours[Math.round(255 * Math.min(1, Math.max(0, up)))];
      // The light keeps its colour, and only gets less. In the end there is only the outline.
      const light = 1.12 - 0.75 * dark[i];
      for (let k = 0; k < 3; k++) data[4 * i + k] = mix(colour[k] * light, ink[k], plain);
      // The plinth is no more than a ground for the rest.
      data[4 * i + 3] = level[i] < PLINTH + 0.5 ? 22 : 255;
    }
    picture.put();
    g.imageSmoothingQuality = "high";
    const behind = ramp(at, 0.8, 1);
    if (behind) {
      g.globalAlpha = 0.3 * behind;
      g.drawImage(planOf(stage).canvas, 0, (height - width) / 2, width, width);
      g.globalAlpha = 1;
    }
    g.drawImage(picture.canvas, 0, 0, width, height);
  }
  return {
    draw,
    can: () => own !== null,
    ahead: (function* () {
      surface();
      yield;
      // It is wanted at the very end, when there is no time for it.
      if (shown) planOf(shown);
      yield;
    })(),
  };
}
