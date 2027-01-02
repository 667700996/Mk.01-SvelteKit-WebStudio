/**
 * Whether the parts get past each other. Two arms and a plate lie one above the other, and pins go
 * through the floors between: under each pivot, at each joint, and the pen, which reaches the
 * paper. There are six ways to stack them, and in each other pins pass other parts.
 *
 * Something may happen between two moments. But a pin and a part that could meet always hang on one
 * joint, so how far they are apart depends on one angle only, and a run takes that angle through
 * all there is between its least and its most. So the nearest they come is found at once.
 */
import type { Point } from "../ground/planar";
import { between, type Run, type Three } from "./machine";

/** Millimetres: half the width of arms and plates, the pins, and the pen. */
export const HALF = 4;
export const PIN = 2;
export const PEN = 2;
/** A part has to stay this far away from every pin. */
export const AIR = 1;

/** The floors of the first arm, the plate and the second arm, counted from the table. */
export type Floors = readonly [first: number, plate: number, second: number];
export const STACKS: readonly Floors[] = [
  [0, 2, 1],
  [1, 2, 0],
  [0, 1, 2],
  [2, 1, 0],
  [1, 0, 2],
  [2, 0, 1],
];

interface Built {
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

/** The places of a machine: the pivots a and b, the ends of the arms over them, c and d, and the pen p. */
type Name = "a" | "b" | "c" | "d" | "p";
type Joint = Exclude<Name, "p">;
/** A pin and a part, or two pins, that could run into each other. */
interface Meeting {
  pin: Name;
  /** From where to where the part goes, or twice the same place for another pin. */
  bar: readonly [Name, Name];
  joint: Joint;
  /** How near their middles may come to each other. */
  thick: number;
  /** Whether they meet at all, with the parts on these floors. */
  on(floors: Floors): boolean;
}
const isBetween = (floor: number, from: number, to: number) =>
  floor > Math.min(from, to) && floor < Math.max(from, to);
/** A plate is a frame of three bars, so a pin may also pass through its window. */
const PLATE = [
  ["c", "d"],
  ["d", "p"],
  ["p", "c"],
] as const;
// prettier-ignore
const MEETINGS: readonly Meeting[] = [
  // The pen and the two posts all reach the table.
  { pin: "p", bar: ["a", "a"], joint: "c", thick: PEN + PIN, on: () => true },
  { pin: "p", bar: ["b", "b"], joint: "d", thick: PEN + PIN, on: () => true },
  // The pen goes from the plate down to the paper.
  { pin: "p", bar: ["a", "c"], joint: "c", thick: PEN + HALF, on: ([first, plate]) => first < plate },
  { pin: "p", bar: ["b", "d"], joint: "d", thick: PEN + HALF, on: ([, plate, second]) => second < plate },
  // A post goes from the table up to its arm.
  { pin: "a", bar: ["b", "d"], joint: "b", thick: PIN + HALF, on: ([first, , second]) => second < first },
  { pin: "b", bar: ["a", "c"], joint: "a", thick: PIN + HALF, on: ([first, , second]) => first < second },
  ...PLATE.flatMap((bar): Meeting[] => [
    { pin: "a", bar, joint: "c", thick: PIN + HALF, on: ([first, plate]) => plate < first },
    { pin: "b", bar, joint: "d", thick: PIN + HALF, on: ([, plate, second]) => plate < second },
  ]),
  // A joint goes from its arm to the plate.
  { pin: "c", bar: ["b", "d"], joint: "d", thick: PIN + HALF, on: ([first, plate, second]) => isBetween(second, first, plate) },
  { pin: "d", bar: ["a", "c"], joint: "c", thick: PIN + HALF, on: ([first, plate, second]) => isBetween(first, second, plate) },
];

type Stretch = readonly [from: number, to: number];

/** All angles that a part is seen at from another one in a whole run, where nought is how they lie
 * at first. Where a run turns back the very last may lie between two steps, never as far on as the
 * step beside it is long, so that much is added. */
function stretchOf({ by }: Three, turns: Run, part: 1 | null, from: 0 | 2): Stretch {
  const steps = turns.first.length;
  const angle = (k: 0 | 1 | 2, at: number) =>
    between(turns[by[k]] as Float64Array, at, turns.closed);
  const last = turns.closed ? steps : steps - 1;
  const seen = Float64Array.from(
    { length: last + 1 },
    (_, at) => (part === null ? 0 : angle(part, at)) - angle(from, at),
  );
  let [least, most] = [0, 0];
  for (let at = 1; at <= last; at++) {
    if (seen[at] < seen[least]) least = at;
    if (seen[at] > seen[most]) most = at;
  }
  const beside = (at: number) =>
    Math.max(...[at - 1, at + 1].map((other) => Math.abs((seen[other] ?? seen[at]) - seen[at])));
  return [seen[least] - beside(least), seen[most] + beside(most)];
}

/** How near a pin comes to a bar that lies still, while it is turned about the origin from one
 * angle to another: at an end of the turn, before an end or the middle of the bar, or where it runs
 * into it. */
export function nearest(pin: Point, [one, two]: readonly [Point, Point], [from, to]: Stretch) {
  const [ux, uy] = [two[0] - one[0], two[1] - one[1]];
  // The place on the line of the bar that is next to the origin.
  const off = (one[0] * uy - one[1] * ux) / (ux * ux + uy * uy || 1);
  const foot = Math.atan2(-off * ux || -ux, off * uy || uy);
  // How far from there the pin runs into the line. Nought if it never does, and then there is where it is nearest.
  const meets = Math.acos(Math.min(1, Math.hypot(off * ux, off * uy) / (Math.hypot(...pin) || 1)));
  const rest = Math.atan2(pin[1], pin[0]);
  const turn = 2 * Math.PI;
  const angles = [
    Math.atan2(one[1], one[0]),
    Math.atan2(two[1], two[0]),
    foot + meets,
    foot - meets,
  ]
    .map((angle) => from + ((((angle - rest - from) % turn) + turn) % turn))
    .filter((angle) => angle <= to);
  return Math.min(
    ...[from, to, ...angles].map((angle) => {
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      return toBar([c * pin[0] - s * pin[1], s * pin[0] + c * pin[1]], one, two);
    }),
  );
}

export function build(three: Three, turns: Run): Built {
  const {
    pivots: [a, b],
    joints: [c, d],
    pen: p,
  } = three.machine;
  const places: Record<Name, Point> = { a, b, c, d, p };
  /** What is carried by the plate, or by the table, as seen from the arm that hangs on the same joint. */
  const swings: Record<Joint, Stretch> = {
    a: stretchOf(three, turns, null, 0),
    b: stretchOf(three, turns, null, 2),
    c: stretchOf(three, turns, 1, 0),
    d: stretchOf(three, turns, 1, 2),
  };
  const rooms = MEETINGS.map(({ pin, bar, joint, thick }) => {
    const seen = ([x, y]: Point): Point => [x - places[joint][0], y - places[joint][1]];
    const [from, to] = swings[joint];
    // A pivot is on the arm, and from there it is the plate that turns, and the other way round.
    const back = (pin === "a" && joint === "c") || (pin === "b" && joint === "d");
    const ends = [seen(places[bar[0]]), seen(places[bar[1]])] as const;
    return nearest(seen(places[pin]), ends, back ? [-to, -from] : [from, to]) - thick;
  });
  const ways = STACKS.map(
    (floors): Built => ({
      floors,
      room: Math.min(...rooms.filter((_, i) => MEETINGS[i].on(floors))),
    }),
  );
  return ways.reduce((best, way) => (way.room > best.room ? way : best));
}
