/** From where the machine is looked at: all of it from across the table, or the paper from near. */
import { turned } from "../gl/shade";
import { cameraAt, type Camera } from "../view";
import { restOf, type Machine } from "./linkage";
import { PAGE, plates } from "./parts";
import type { Works } from "./machine";

/** In radians, turned about the upright axis and up from the table, and how far away for its size. */
const WHOLE = { yaw: Math.PI - 0.22, pitch: 0.58, far: 1.7 };
const NEAR = { yaw: Math.PI - 0.05, pitch: 0.9, far: 2.2 };
/** Room under the picture for a label, in pixels, and the most of its height that this may take. */
const LABEL = { label: 40, most: 0.1 };
/** From near, a little of what is beyond the paper is seen too: the pen when it rests, and the slide. */
const BEYOND = 14;

/** What the picture of a machine has to hold. */
export interface Extent {
  /** The corners of its base, in millimetres. */
  wide: number;
  low: number;
  high: number;
}
export function extentOfBase(machine: Machine, cams: Works["cams"]): Extent {
  const [[left, low], , [, high]] = plates(machine, cams).base.points;
  return { wide: -left, low, high };
}

const mix = (a: number, b: number, part: number) => a + part * (b - a);

/** The eye somewhere on its way from the whole machine, at 0, to the paper, at 1. */
export function eyeAt(
  canvas: HTMLCanvasElement,
  machine: Machine,
  { wide, low, high }: Extent,
  near: number,
): Camera {
  const [, rest] = restOf(machine);
  const out = machine.side + machine.long * Math.sin(machine.splay) + 8;
  const whole = cameraAt(
    canvas,
    { look: turned(WHOLE.yaw, WHOLE.pitch), middle: [0, rest / 2, 0] },
    [
      ...[-wide, wide].flatMap((x) => [low, high].map((y) => [x, y, -6] as const)),
      ...[-out, out].map((x) => [x, machine.up + 0.8 * machine.long, 6] as const),
      [0, -machine.side - 8, 14],
      [0, 0, 32],
    ],
    { ...LABEL, far: WHOLE.far },
  );
  const paper = cameraAt(
    canvas,
    { look: turned(NEAR.yaw, NEAR.pitch), middle: [0, rest, 4] },
    [-PAGE.width, PAGE.width].flatMap((x) =>
      [-PAGE.height - BEYOND, PAGE.height].map((y) => [x, rest + y, 4] as const),
    ),
    { ...LABEL, far: NEAR.far },
  );
  return {
    aspect: whole.aspect,
    look: turned(mix(WHOLE.yaw, NEAR.yaw, near), mix(WHOLE.pitch, NEAR.pitch, near)),
    middle: whole.middle.map((v, k) => mix(v, paper.middle[k], near)),
    view: whole.view.map((v, k) => mix(v, paper.view[k], near)) as Camera["view"],
  };
}
