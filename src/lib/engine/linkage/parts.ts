/** The parts of a machine as flat shapes, for the picture and for the workshop. */
import type { Point } from "../ground/planar";
import { bar, block, skin } from "../ground/shapes";
import { type Part, sheetOf } from "../ground/sheet";
import { AIR, HALF, PEN, PIN } from "./build";
import { type Form, LONGEST } from "./judge";
import { far, type Machine } from "./machine";

/** Millimetres: how thick the parts are, and how high each floor lies above the paper. */
export const THICK = 3;
export const floorAt = (floor: number) => 7 + 5 * floor;

/** An arm from its pivot along x, and the corners of the plate as they lie round the end of the first. */
export const armOf = (long: number) => bar([0, 0], [long, 0], HALF);
export const cornersOf = ({ joints: [c, d], pen }: Machine) =>
  [c, d, pen].map(([x, y]): Point => [x - c[0], y - c[1]]);

const sidesOf = (corners: readonly Point[]) =>
  corners.map((_, k) => far(corners[(k + 1) % 3], corners[(k + 2) % 3]));
/** The middle of the largest circle in the triangle: as far from each of its sides as from the others. */
export function middleOf(corners: readonly Point[]): Point {
  const sides = sidesOf(corners);
  const around = sides[0] + sides[1] + sides[2];
  const at = (i: number) => corners.reduce((sum, c, k) => sum + (c[i] * sides[k]) / around, 0);
  return [at(0), at(1)];
}

/** A window that no finger fits in is not worth a cut: half its width in millimetres. */
const SLIT = 1.5;
/** What is left open between the three bars of a plate, if anything is. */
export function windowOf(corners: readonly Point[]): Point[] {
  const [one, two, three] = sidesOf(corners);
  const [[ax, ay], [bx, by], [cx, cy]] = corners;
  const inside = Math.abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax)) / (one + two + three);
  if (!(inside - HALF > SLIT)) return [];
  // Towards the middle, all three edges come in alike.
  const middle = middleOf(corners);
  const left = 1 - HALF / inside;
  return corners.map(([x, y]) => [
    middle[0] + left * (x - middle[0]),
    middle[1] + left * (y - middle[1]),
  ]);
}

/** What a workshop should know before it cuts anything, if this machine will not do. */
const warnings = ({ kind, room, longest }: Form) => [
  ...(kind === "rockers"
    ? ["No arm of this machine goes all the way round: no motor can drive it."]
    : []),
  ...(room < 0
    ? ["Its parts would run into each other."]
    : room < AIR
      ? [`Its parts would come as near to each other as ${room.toFixed(2)}, and that is too near.`]
      : []),
  ...(longest > LONGEST ? [`Its longest part is over ${LONGEST} long.`] : []),
];

/** Every flat part on one sheet, in millimetres, and the nine points on the base. */
export function sheet(machine: Machine, form: Form, points: readonly Point[]): string {
  const { floors } = form;
  const {
    pivots: [a, b],
    joints: [c, d],
  } = machine;
  const arm = (title: string, long: number, floor: number): Part => ({
    title,
    points: armOf(long),
    holes: [
      [[0, 0], PIN],
      [[long, 0], PIN],
    ],
    note: `${THICK} thick, ${floorAt(floor)} above the base, ${long.toFixed(2)} from hole to hole`,
  });
  const corners = cornersOf(machine);
  const all = [a, b, ...points];
  const [xs, ys] = [0, 1].map((k) => all.map((point) => point[k]));
  const edge = 2 * HALF;
  const base: Part = {
    title: "Base",
    points: block(
      Math.min(...xs) - edge,
      Math.min(...ys) - edge,
      Math.max(...xs) + edge,
      Math.max(...ys) + edge,
    ),
    holes: [[a, PIN], [b, PIN], ...points.map((point) => [point, 0.5] as const)],
    note: "Two holes for the pivots, and nine small marks where the pen has to pass",
  };
  return sheetOf(
    "Parts of a machine for nine points",
    [
      base,
      arm("First arm", far(a, c), floors[0]),
      {
        title: "Plate",
        points: skin(corners, HALF),
        window: windowOf(corners),
        holes: corners.map((corner, k) => [corner, k < 2 ? PIN : PEN] as const),
        note: `${THICK} thick, ${floorAt(floors[1])} above the base`,
      },
      arm("Second arm", far(b, d), floors[2]),
    ],
    [
      ...warnings(form),
      "Four bars for nine points. Millimetres, seen from above: this side up.",
      `Not on this sheet: pins of ${2 * PIN}, and a pen of ${2 * PEN} that reaches from the plate to the paper.`,
    ],
  );
}
