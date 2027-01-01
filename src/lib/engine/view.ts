/** Standing where a whole thing is in the picture, whatever its shape and the shape of the stage. */
import { columns } from "./gl/shade";
import type { Point } from "./ground/planar";

/**
 * For points as they are seen, x to the right, y up and z towards the viewer: how much has to be in
 * view above and below the middle, the distance, and where the middle is. The picture of a point is
 * ((x, y) * distance / (distance - z) - middle) / tall.
 */
export function framed(
  points: [x: number, y: number, z: number][],
  { aspect, label = 0, far = 5 }: { aspect: number; label?: number; far?: number },
): [tall: number, away: number, across: number, up: number] {
  let view: [number, number, number, number] = [1, 1, 0, 0];
  let tall = Math.max(...points.flatMap(([x, y]) => [Math.abs(x) / aspect, Math.abs(y)]), 1e-6);
  // How much is seen depends on the distance, and the other way round.
  for (let round = 0; round < 6; round++) {
    const away = far * Math.max(tall, 0.6 * tall * aspect);
    const seen = points.map(([x, y, z]) => [(x * away) / (away - z), (y * away) / (away - z)]);
    const [left, right] = [Math.min(...seen.map(([x]) => x)), Math.max(...seen.map(([x]) => x))];
    const [low, high] = [Math.min(...seen.map(([, y]) => y)), Math.max(...seen.map(([, y]) => y))];
    tall = Math.max((right - left) / 2 / aspect, (high - low) / 2 / (1 - label));
    view = [tall, away, (left + right) / 2, (low + high) / 2 + tall * label];
  }
  return view;
}

type Spot = readonly [x: number, y: number, z: number];

/** An eye that looks at the middle of something. */
export interface Camera {
  /** Rows: right, up, towards the viewer. */
  look: number[][];
  middle: readonly number[];
  view: ReturnType<typeof framed>;
  aspect: number;
}

/** From the middle to a point, as the eye sees it. */
const seen = ({ look, middle }: Pick<Camera, "look" | "middle">, point: readonly number[]) =>
  look.map((row) => row.reduce((sum, v, i) => sum + v * (point[i] - middle[i]), 0)) as [
    number,
    number,
    number,
  ];

/** Stands where all the corners are in the picture, above a label of so many pixels. */
export function cameraAt(
  canvas: HTMLCanvasElement,
  at: Pick<Camera, "look" | "middle">,
  corners: readonly Spot[],
  { label, most, far }: { label: number; most: number; far: number },
): Camera {
  const aspect = canvas.width / canvas.height;
  const points = corners.map((corner) => seen(at, corner));
  const room = Math.min(most, label / (canvas.clientHeight || 600));
  return { ...at, aspect, view: framed(points, { aspect, label: room, far }) };
}

/** Where the eye is. */
export const eyeOf = ({ look, middle, view }: Camera) =>
  middle.map((v, i) => v + view[1] * look[2][i]);

/** The same for a shader, which gives `lensOf` to these. Nothing is ever too far away to be seen. */
export const SEEN = /* glsl */ `
uniform mat3 uLook;
uniform vec4 uView;             // tall, away, middle
uniform vec3 uMiddle;
uniform float uAspect;
vec4 seen(vec3 p) {
  vec3 q = uLook * (p - uMiddle);
  float deep = uView.y - q.z;
  return vec4((q.x * uView.y - uView.z * deep) / (uView.x * uAspect), (q.y * uView.y - uView.w * deep) / uView.x, deep - 2.0, deep);
}`;
/** What a shader has to know about it. */
export const lensOf = ({ look, middle, view, aspect }: Camera) => ({
  uLook: columns(look),
  uMiddle: middle,
  uView: view,
  uAspect: aspect,
});

/** Where on the canvas a point is seen, in pixels of the page. */
export function project(camera: Camera, canvas: HTMLCanvasElement, point: Spot): Point {
  const { view, aspect } = camera;
  const [x, y, z] = seen(camera, point);
  const deep = view[1] - z;
  return [
    (canvas.clientWidth * (1 + ((x * view[1]) / deep - view[2]) / (view[0] * aspect))) / 2,
    (canvas.clientHeight * (1 - ((y * view[1]) / deep - view[3]) / view[0])) / 2,
  ];
}

/** And the other way round: what lies on the table under a place on the canvas. */
export function spot(
  { look, middle, view, aspect }: Camera,
  canvas: HTMLCanvasElement,
  [x, y]: Point,
): Point {
  // On the line of sight, everything is known but how deep: until it meets the table.
  const across = ((2 * x) / canvas.clientWidth - 1) * view[0] * aspect + view[2];
  const up = (1 - (2 * y) / canvas.clientHeight) * view[0] + view[3];
  const rows = [across, up].map((s, k) => look[k].map((v, i) => view[1] * v + s * look[2][i]));
  const right = [across, up].map((s, k) => s * view[1] + rows[k][2] * middle[2]);
  const det = rows[0][0] * rows[1][1] - rows[0][1] * rows[1][0];
  return [
    (right[0] * rows[1][1] - rows[0][1] * right[1]) / det + middle[0],
    (rows[0][0] * right[1] - right[0] * rows[1][0]) / det + middle[1],
  ];
}
