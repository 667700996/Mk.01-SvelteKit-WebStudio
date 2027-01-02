/** Where everything stands, in cells of the solid: a table, a wall behind it, and somebody who looks on. */
import { HEIGHT, WIDTH } from "./design";

const HALF = WIDTH / 2;
/** The turntable under the plinth, and the wall behind it. */
export const TABLE = { radius: HALF * 1.46, thick: 5 };
export const WALL = 1.75 * WIDTH;
export const FLOOR = -26;
/** How far the lamp's circle on the wall reaches from its middle, and how high that is. */
export const SPOT = WIDTH * 0.86;
export const MIDDLE = HEIGHT / 2;

/** Degrees to the right of the lamp, and down from the horizon, on a narrow stage and on a wide one. */
const ASIDE = [14, 36];
const DOWN = [25, 13];
/** The shapes, width to height, between which a stage gets from narrow to wide. */
const SHAPES = [0.8, 1.6];
/** How far off the eye is, and how much room is left round the picture. */
const AWAY = 4.4 * WIDTH;
const MARGIN = 1.05;
/** Points of the page that the words over the stage take, and the largest share of it. */
const LABEL = { high: 40, most: 0.1 };

const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Every so often round a circle. */
const ROUND = Array.from({ length: 24 }, (_, i) => {
  const a = (2 * Math.PI * i) / 24;
  return [Math.cos(a), Math.sin(a)];
});

/** What we see: the table and the lamp's circle on the wall, all of it, on a stage `tall` points high. */
export function lookAt(aspect: number, tall: number) {
  const wide = Math.min(1, Math.max(0, (aspect - SHAPES[0]) / (SHAPES[1] - SHAPES[0])));
  const [side, pitch] = [ASIDE, DOWN].map(([a, b]) => ((a + (b - a) * wide) * Math.PI) / 180);
  const [cs, ss, cp, sp] = [Math.cos(side), Math.sin(side), Math.cos(pitch), Math.sin(pitch)];
  const ahead = [-ss * cp, cs * cp, -sp];
  const right = [cs, ss, 0];
  const up = [-ss * sp, cs * sp, cp];
  const aim = [0, WALL * 0.45, HEIGHT * 0.4];
  const eye = aim.map((v, n) => v - ahead[n] * AWAY);
  const box = [Infinity, -Infinity, Infinity, -Infinity];
  const keep = (p: number[]) => {
    const to = p.map((v, n) => v - eye[n]);
    const deep = dot(to, ahead);
    const [x, y] = [dot(to, right) / deep, dot(to, up) / deep];
    box[0] = Math.min(box[0], x);
    box[1] = Math.max(box[1], x);
    box[2] = Math.min(box[2], y);
    box[3] = Math.max(box[3], y);
  };
  for (const [c, s] of ROUND) {
    keep([TABLE.radius * c, TABLE.radius * s, -TABLE.thick]);
    if (MIDDLE + SPOT * s > FLOOR) keep([SPOT * c, WALL, MIDDLE + SPOT * s]);
  }
  const [w, h] = [(box[1] - box[0]) / 2, (box[3] - box[2]) / 2];
  const label = Math.min(LABEL.most, LABEL.high / tall);
  const half = MARGIN * Math.max(h / (1 - label), w / aspect);
  return {
    uEye: eye,
    uAhead: ahead,
    uRight: right,
    uUp: up,
    uField: [half * aspect, half],
    uShift: [(box[0] + box[1]) / 2, (box[2] + box[3]) / 2 + half * label],
  };
}
