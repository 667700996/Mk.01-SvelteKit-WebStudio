/**
 * Two arms on two pivots, two rods that join them at a pen: where the pen stands for how the arms
 * are turned, and the other way round. Lengths are in millimetres and angles in radians. The shaft
 * with the cams stands in the middle, at nought.
 */
import type { Point } from "../ground/planar";

export interface Machine {
  /** Of the rollers, which run on the cams. */
  roller: number;
  /** From a pivot to its roller, and to its joint with a rod. */
  short: number;
  long: number;
  /** How far the arms lean out above their pivots while they rest. */
  splay: number;
  rod: number;
  /** Where the pivots are: this far to the left and right of the shaft, and up from it. */
  side: number;
  up: number;
}

const ROLLER = 3;
/** An arm is this long on the side of the cam, and its pivot is as far up, so the roller is level with the shaft. */
const SHORT = 26;
const LONG = 120;
const SPLAY = (20 * Math.PI) / 180;
/** The pen rests so far beyond the joints. Flatter rods would reach less far to the sides. */
const BEYOND = 54;
/** The machine for cams of about this radius. */
export const machineOf = (radius: number): Machine => ({
  roller: ROLLER,
  short: SHORT,
  long: LONG,
  splay: SPLAY,
  rod: Math.hypot(radius + LONG * Math.sin(SPLAY), BEYOND),
  side: radius,
  up: SHORT,
});

/** Which way an arm turns to push its roller out: 1 for the right one, -1 for the left one. */
export const SIDES = [-1, 1] as const;
export type Side = (typeof SIDES)[number];
export const pivotOf = ({ side, up }: Machine, hand: Side): Point => [hand * side, up];
/** The roller and the joint of an arm that is turned by so much, outwards at the roller. */
export const rollerAt = (machine: Machine, hand: Side, turn: number): Point => [
  hand * (machine.side + machine.short * Math.sin(turn)),
  machine.up - machine.short * Math.cos(turn),
];
export const jointAt = (machine: Machine, hand: Side, turn: number): Point => [
  hand * (machine.side + machine.long * Math.sin(machine.splay - turn)),
  machine.up + machine.long * Math.cos(machine.splay - turn),
];

/** The way from the shaft to a roller, along the way the roller goes and across it. */
export function leanOf(machine: Machine, hand: Side, turn: number) {
  const [x, y] = rollerAt(machine, hand, turn);
  const [u, v] = [hand * Math.cos(turn), Math.sin(turn)];
  return { along: x * u + y * v, across: x * v - y * u };
}

/** Backwards: how far an arm has to be turned for the pen to stand there. Nothing, out of its reach. */
export function armFor(machine: Machine, hand: Side, [x, y]: Point): number | null {
  const { long, rod, splay } = machine;
  const [px, py] = pivotOf(machine, hand);
  const [dx, dy] = [x - px, y - py];
  const away = Math.hypot(dx, dy);
  // The joint is where the circle of the arm meets that of the rod, outside of the way to the pen.
  const along = (long ** 2 - rod ** 2 + away ** 2) / (2 * away);
  const off = long ** 2 - along ** 2;
  if (!(off >= 0)) return null;
  const aside = hand * Math.sqrt(off);
  const joint = [(along * dx + aside * dy) / away, (along * dy - aside * dx) / away];
  return splay - Math.atan2(hand * joint[0], joint[1]);
}

/** Forwards: where the pen stands when the arms are turned like this. Joints farther apart than
 * both rods are long would tear the machine; then the pen hangs in the middle between them. No cam
 * that fits its word gets there, a ruined one may. */
export function penFor(machine: Machine, left: number, right: number): Point {
  const [[ax, ay], [bx, by]] = [jointAt(machine, -1, left), jointAt(machine, 1, right)];
  const half = Math.hypot(bx - ax, by - ay) / 2;
  const off = half ? Math.sqrt(Math.max(0, machine.rod ** 2 - half ** 2)) / (2 * half) : 0;
  return [(ax + bx) / 2 - off * (by - ay), (ay + by) / 2 + off * (bx - ax)];
}
/** Where the pen rests when both arms stand as they were put in. */
export const restOf = (machine: Machine): Point => penFor(machine, 0, 0);
