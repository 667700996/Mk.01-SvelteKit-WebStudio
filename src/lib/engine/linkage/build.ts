/**
 * Whether the parts get past each other. Two arms and a plate lie one above the other, each on a floor
 * of its own, and pins go through the floors between: one under each pivot, one at each joint, and
 * the pen, which has to reach the paper. There are six ways to stack three parts. For each of them
 * the machine is run once, to see how near any part comes to any pin that passes its floor.
 */
import type { Point } from "../ground/planar";
import { poseOf, type Run, type Three } from "./machine";

/** Millimetres: half the width of arms and plates, the pins, and the pen. */
export const HALF = 4;
export const PIN = 2;
export const PEN = 2;
/** A part has to stay this far away from every pin. */
export const AIR = 1;

/** The floors of the first arm, the plate and the second arm, counted from the table. */
export type Floors = readonly [number, number, number];
export const STACKS: readonly Floors[] = [
  [0, 2, 1],
  [1, 2, 0],
  [0, 1, 2],
  [2, 1, 0],
  [1, 0, 2],
  [2, 0, 1],
];

export interface Built {
  floors: Floors;
  /** The least room between a part and a pin in a whole run, in millimetres. */
  room: number;
}

/** From a point to the line between two others. */
export function toBar([x, y]: Point, [ax, ay]: Point, [bx, by]: Point) {
  const [ux, uy] = [bx - ax, by - ay];
  const share = ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1);
  const t = Math.min(1, Math.max(0, share));
  return Math.hypot(x - ax - t * ux, y - ay - t * uy);
}

/** To a plate. It is a frame of three bars, so a pin may also pass through its window. */
const toPlate = (p: Point, a: Point, b: Point, c: Point) =>
  Math.min(toBar(p, a, b), toBar(p, b, c), toBar(p, c, a));

/** Moments of a run that are looked at. Between two of them no part moves by more than a little. */
const LOOKS = 240;

/** The best way to stack the three parts. */
export function build(three: Three, turns: Run): Built {
  const steps = turns.pen.length / 2;
  const [a, b] = three.machine.pivots;
  // What is nearest over the whole run, whatever the floors are.
  const nearest = new Float64Array(9).fill(Infinity);
  const [PEN_FIRST, PEN_SECOND, A_SECOND, B_FIRST, A_PLATE, B_PLATE, C_SECOND, D_FIRST, PEN_POSTS] =
    nearest.keys();
  const note = (which: number, distance: number) => {
    if (distance < nearest[which]) nearest[which] = distance;
  };
  for (let look = 0; look < LOOKS; look++) {
    const pose = poseOf(three, turns, (look * (steps - 1)) / LOOKS);
    const [c, d] = pose.joints;
    note(PEN_FIRST, toBar(pose.pen, a, c));
    note(PEN_SECOND, toBar(pose.pen, b, d));
    note(A_SECOND, toBar(a, b, d));
    note(B_FIRST, toBar(b, a, c));
    note(A_PLATE, toPlate(a, c, d, pose.pen));
    note(B_PLATE, toPlate(b, c, d, pose.pen));
    note(C_SECOND, toBar(c, b, d));
    note(D_FIRST, toBar(d, a, c));
    note(
      PEN_POSTS,
      Math.min(
        Math.hypot(a[0] - pose.pen[0], a[1] - pose.pen[1]),
        Math.hypot(b[0] - pose.pen[0], b[1] - pose.pen[1]),
      ) + HALF,
    );
  }
  const ways = STACKS.map((floors): Built => {
    const [first, plate, second] = floors;
    const between = (floor: number, from: number, to: number) =>
      (floor > from && floor < to) || (floor > to && floor < from);
    const rooms = [nearest[PEN_POSTS] - HALF - PIN - PEN];
    const meets = (which: number, pin: number) => rooms.push(nearest[which] - HALF - pin);
    // The pen goes from the plate down to the paper.
    if (first < plate) meets(PEN_FIRST, PEN);
    if (second < plate) meets(PEN_SECOND, PEN);
    // A post goes from the table up to its arm.
    if (second < first) meets(A_SECOND, PIN);
    if (first < second) meets(B_FIRST, PIN);
    if (plate < first) meets(A_PLATE, PIN);
    if (plate < second) meets(B_PLATE, PIN);
    // A joint goes from its arm to the plate.
    if (between(second, first, plate)) meets(C_SECOND, PIN);
    if (between(first, second, plate)) meets(D_FIRST, PIN);
    return { floors, room: Math.min(...rooms) };
  });
  return ways.reduce((best, way) => (way.room > best.room ? way : best));
}
