/** What a machine is worth, from "its pen meets the points" to "it can be built". */
import type { Point } from "../ground/planar";
import { AIR, build, type Floors, HALF } from "./build";
import { placed } from "./cognates";
import { far, kindOf, type Kind, lengthsOf, type Machine, run, threeOf } from "./machine";
import { inOrder, visits } from "./verdict";

/** How far a family gets, each step asking more than the one before: it is real; its pen meets all
 * nine without being taken apart; it meets them in order; a motor can drive it; it can be built. */
export const REAL = 0;
export const WHOLE = 1;
export const ORDER = 2;
export const CRANK = 3;
export const BUILT = 4;
export const STAGES = BUILT + 1;

/** Millimetres: no part may be longer than this, from one end to the other. */
export const LONGEST = 300;
/** Half the width and height of the sheet of paper, in millimetres. */
export const PAPER: Point = [120, 80];
/** How far from the middle a point may be put, and how far out one may come to lie by itself. */
export const ROOM: Point = [108, 68];
export const EDGE: Point = [117, 77];
/** Two points nearer to each other than this, in millimetres, are no longer two. */
export const CLOSE = 3;

export interface Form {
  kind: Kind;
  floors: Floors;
  room: number;
  longest: number;
  /** A motor turns it, its parts get past each other, and none is too long. */
  built: boolean;
}
export interface Family {
  stage: number;
  /** The farthest that the pen stays away from any of the points, in millimetres. */
  off: number;
  forms: [Form, Form, Form];
  /** Where the pen goes, x and y by turns. */
  path: Float32Array;
}

/** Points about as large as one, which is what the equations like best, and how large they were. */
export function within(points: readonly Point[]): { unit: Point[]; size: number } {
  const [xs, ys] = [0, 1].map((k) => points.map((point) => point[k]));
  const size = Math.max(...[xs, ys].map((v) => Math.max(...v) - Math.min(...v))) / 2 || 1;
  return { unit: points.map(([x, y]) => [x / size, y / size]), size };
}

/** The machine on the table that an answer speaks of, with its pen on the first point. */
export function machineOf(z: ArrayLike<number>, points: readonly Point[], size: number): Machine {
  const [x, a, y, b] = placed(z, size, points[0]);
  return { pivots: [a, b], joints: [x, y], pen: points[0] };
}

/** And the other way round: what the equations call a machine, seen from where its pen is. */
export function answerOf(
  { pivots: [a, b], joints: [c, d], pen }: Machine,
  size: number,
): Float64Array {
  return Float64Array.from(
    [c, a, d, b].flatMap(([x, y]) => {
      const [u, v] = [(x - pen[0]) / size, (y - pen[1]) / size];
      return [u, v, u, -v];
    }),
  );
}

export function judge(machine: Machine, points: readonly Point[], size: number): Family {
  const turns = run(machine, size);
  const seen = visits(machine, turns, points, size);
  const forms = threeOf(machine).map((three): Form => {
    const kind = kindOf(three, turns);
    const { joints, pen } = three.machine;
    const longest =
      2 * HALF +
      Math.max(
        ...Object.values(lengthsOf(three.machine)),
        ...joints.map((joint) => far(joint, pen)),
      );
    const { floors, room } = build(three, turns);
    return {
      kind,
      floors,
      room,
      longest,
      built: kind !== "rockers" && room >= AIR && longest <= LONGEST,
    };
  }) as Family["forms"];
  const asks = [
    seen.at.every((moments) => moments.length > 0),
    turns.closed && inOrder(seen, turns.first.length),
    forms.some(({ kind }) => kind !== "rockers"),
    forms.some(({ built }) => built),
  ];
  const fails = asks.indexOf(false);
  return {
    stage: fails < 0 ? BUILT : fails,
    off: Math.max(...seen.off),
    forms,
    path: Float32Array.from(turns.pen),
  };
}
