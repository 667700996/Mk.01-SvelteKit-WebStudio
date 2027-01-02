/**
 * How fast the pen may go. The faster, the steeper the cams that drive it; the slower, the more of
 * its one turn the crank needs. So it goes as fast as the cams can stand: the fastest way along a
 * given path (Bobrow, Dubowsky and Gibson, "Time-optimal control of robotic manipulators along
 * specified paths", 1985).
 *
 * Time is the turn of the crank here. Speed is millimetres of the pen for a radian of the crank.
 */
import type { Point } from "../ground/planar";
import { far, type Line } from "./lines";
import { armFor, leanOf, rollerAt, SIDES, type Machine } from "./linkage";

/** How steep a cam may be: the angle between its push on a roller and the way the roller goes. */
export const STEEP = (32 * Math.PI) / 180;
/** The least radius of a corner that sticks out, on the path of a roller. */
const ROUND = 4.2;
/** In a hollow nothing can get too sharp, but a spring has to pull the roller in. Let it do so much more. */
export const HOLLOW = 1.6;
/** A cam never gets so small that this, in millimetres for a radian squared, is not allowed. */
const LEAST_BEND = 1;
/** Where a roller hardly moves for a step of the pen, going faster does not move it. Then only the bend counts. */
const LEVEL = 0.05;
/** In place of nought, where something is divided by it. */
const NOTHING = 1e-9;
/** Halvings until the braking speed is known to one part in a billion. */
const HALVINGS = 30;
/** From a stand to the first point: as slowly as this at least, or it would take for ever. */
const CRAWL = 0.5;

/** What one of the two cams says about the pen at every point of an even line. */
interface Cam {
  /** How far its roller goes in or out for a millimetre of the pen, and how that changes. */
  slope: Float64Array;
  bend: Float64Array;
  /** How fast it may go that way, for a radian of the crank. */
  steep: Float64Array;
  /** How much it may be thrown outwards, or let in, for a radian squared. */
  tip: Float64Array;
}
interface Limits {
  /** From one point of the line to the next, in millimetres. */
  step: number;
  count: number;
  cams: Cam[];
}

/** The limits along a line of evenly spaced points. Nothing, if the pen cannot get everywhere. */
export function limitsOf(machine: Machine, line: Line): Limits | null {
  const count = line.length;
  const step = far(line[0], line[1]);
  const cams: Cam[] = [];
  for (const hand of SIDES) {
    const turns = new Float64Array(count);
    for (let i = 0; i < count; i++) {
      const turn = armFor(machine, hand, line[i]);
      if (turn === null) return null;
      turns[i] = turn;
    }
    const slope = turns.map((_, i) => {
      const [a, b] = [Math.max(0, i - 1), Math.min(count - 1, i + 1)];
      return (machine.short * (turns[b] - turns[a])) / ((b - a) * step);
    });
    const bend = turns.map((_, i) => {
      const at = Math.min(count - 2, Math.max(1, i));
      return (machine.short * (turns[at - 1] - 2 * turns[at] + turns[at + 1])) / step ** 2;
    });
    // The cam pushes along the normal of its edge, and that may lean from the way the roller goes
    // by STEEP. The roller goes round its pivot, not straight away from the shaft: outwards and
    // inwards differ.
    const steep = turns.map((turn, i) => {
      const { along, across } = leanOf(machine, hand, turn);
      return Math.max(0, (slope[i] > 0 ? 1 : -1) * across + Math.tan(STEEP) * along);
    });
    // The curvature of a path that is r away and gets no farther is (r - r'') / r^2.
    const tip = turns.map((turn) => {
      const away = Math.hypot(...rollerAt(machine, hand, turn));
      return Math.max(LEAST_BEND, away ** 2 / ROUND - away);
    });
    cams.push({ slope, bend, steep, tip });
  }
  return { step, count, cams };
}

// From here on, x is the speed squared. Between two points it changes by 2 * step * (how much faster).

/** The most that x may be at a point, whatever comes before and after it. It stands still at both ends. */
function ceiling({ count, cams }: Limits): Float64Array {
  const most = new Float64Array(count).fill(Infinity);
  for (const { slope, bend, steep, tip } of cams)
    for (let i = 0; i < count; i++) {
      const moves = Math.abs(slope[i]);
      most[i] = Math.min(most[i], (steep[i] / Math.max(NOTHING, moves)) ** 2);
      const sharp = bend[i] < 0 ? tip[i] : HOLLOW * tip[i];
      if (moves < LEVEL) most[i] = Math.min(most[i], sharp / Math.max(NOTHING, Math.abs(bend[i])));
    }
  most[0] = most[count - 1] = 0;
  return most;
}

/** How much slower and how much faster the pen may get at a point where its speed squared is x. */
function range({ cams }: Limits, i: number, x: number): [slower: number, faster: number] {
  let [low, high] = [-Infinity, Infinity];
  for (const { slope, bend, tip } of cams) {
    if (Math.abs(slope[i]) < LEVEL) continue;
    const out = (-tip[i] - bend[i] * x) / slope[i];
    const held = (HOLLOW * tip[i] - bend[i] * x) / slope[i];
    low = Math.max(low, Math.min(out, held));
    high = Math.min(high, Math.max(out, held));
  }
  return [low, high];
}

/** Backwards over the line: the most that x may be for the pen to be able to brake for all that comes. */
function braked(limits: Limits): Float64Array {
  const reach = ceiling(limits);
  for (let i = limits.count - 2; i >= 0; i--) {
    const fits = (x: number) => {
      const [slower, faster] = range(limits, i, x);
      return slower <= faster && x + 2 * limits.step * slower <= reach[i + 1];
    };
    let [low, high] = [0, reach[i]];
    if (fits(high)) continue;
    for (let round = 0; round < HALVINGS; round++) {
      const middle = (low + high) / 2;
      if (fits(middle)) low = middle;
      else high = middle;
    }
    reach[i] = low;
  }
  return reach;
}

/** Forwards: as fast as that allows, and no faster than the pen can get. */
function driven(limits: Limits, reach: Float64Array): Float64Array {
  const x = new Float64Array(limits.count);
  for (let i = 0; i < limits.count - 1; i++) {
    const [, faster] = range(limits, i, x[i]);
    x[i + 1] = Math.max(0, Math.min(reach[i + 1], x[i] + 2 * limits.step * faster));
  }
  return x;
}

/** The angle of the crank at every point, from nought, for a pen that goes along within its limits. */
export type Pace = (limits: Limits) => Float64Array;

/** The least of a turn in which the pen can go along a line, standing still at both ends. */
export const hurry: Pace = (limits) => {
  const x = driven(limits, braked(limits));
  const angles = new Float64Array(limits.count);
  for (let i = 1; i < limits.count; i++)
    angles[i] =
      angles[i - 1] + (2 * limits.step) / Math.max(CRAWL, Math.sqrt(x[i - 1]) + Math.sqrt(x[i]));
  return angles;
};

/** Cuts a line where it turns back on itself. The pen stands still there. */
export function stretches(line: Line): Line[] {
  const out: Line[] = [];
  let from = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const [a, b, c]: Point[] = [line[i - 1], line[i], line[i + 1]];
    if ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) >= 0) continue;
    out.push(line.slice(from, i + 1));
    from = i;
  }
  return [...out, line.slice(from)];
}
