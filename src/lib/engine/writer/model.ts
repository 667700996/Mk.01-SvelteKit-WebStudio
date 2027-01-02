/** The machine as solid parts on a table, placed by turning the finished cams, not by the word. */
import { prism, type Piece, type Solid, type tintsOf } from "../gl/workshop";
import type { Point } from "../ground/planar";
import { block as plank, disc } from "../ground/shapes";
import type { Palette } from "../stage";
import { far, towards, type Line } from "./lines";
import { jointAt, restOf, rollerAt, type Machine } from "./linkage";
import { RISE, slideOf, TEETH, type Works } from "./machine";
import { BRACKET, CRANK, HALF, PAGE, PEN, PIN, plates, SHAFT } from "./parts";
import type { Turn } from "./turn";

type Build = (into: number[]) => void;
export type Solids = Record<string, Solid>;

/** What is of wood or paper. */
const NO_METAL = new Set(["base", "bed", "paper", "wedge"]);
/** What is brushed along, and not turned on a lathe. */
const LONG = /Arm|Rod|slide|bracket|handle/;
/** How far the edges of metal are taken off. */
const BEVEL = 0.3;
/** Every so many of the teeth of a cam are enough for the eye. */
const SEEN = 4;
/** The table under the machine, and the face of the paper, as heights. */
const TABLE = -6;
const FACE = 4.4;
/** The crank points this way while the cams are at nought. */
const HANDLE = -0.6;

const round =
  (radius: number, low: number, high: number): Build =>
  (into) =>
    prism(into, [0, 0], disc([0, 0], radius), low, high, BEVEL);
const slab =
  (wide: number, tall: number, low: number, high: number): Build =>
  (into) =>
    prism(into, [0, 0], plank(-wide, -tall, wide, tall), low, high);

/** As the slide goes out, its two wedges get under those on the bed. */
const wedge: Build = (into) => {
  for (const x of [-5, 5]) {
    const corner = (side: number, y: number, z: number) => [x + side, y, z];
    const faces = [
      [corner(-4, -1.3, 2), corner(4, -1.3, 2), corner(4, 1.3, -0.6), corner(-4, 1.3, -0.6)],
      [corner(-4, -1.3, -0.6), corner(4, -1.3, -0.6), corner(4, -1.3, 2), corner(-4, -1.3, 2)],
    ];
    const normals = [
      [0, Math.SQRT1_2, Math.SQRT1_2],
      [0, -1, 0],
    ];
    faces.forEach((face, f) => {
      for (const i of [0, 1, 2, 0, 2, 3]) into.push(...face[i], ...normals[f]);
    });
  }
};

/** The table, and the paper on its bed. */
const WIDE = 720;
export const PAPER = {
  ground: slab(WIDE, WIDE, TABLE - 1, TABLE),
  bed: slab(PAGE.width + 2, PAGE.height + 2, 2, 4),
  paper: slab(PAGE.width, PAGE.height, 4, FACE),
};

/** All parts of a machine, with a pen that writes so thick. */
export function partsOf(machine: Machine, cams: Works["cams"], thick: number) {
  const flat = Object.entries(plates(machine, cams)).map(([name, { points, low, high }]) => {
    const seen = points.length === TEETH ? points.filter((_, i) => i % SEEN === 0) : points;
    const middle = seen.reduce(
      ([x, y], [u, v]): Point => [x + u / seen.length, y + v / seen.length],
      [0, 0] as Point,
    );
    // An arm has no point that sees all of its outline but its pivot.
    const from: Point = name.endsWith("Arm") ? [0, 0] : middle;
    const bevel = NO_METAL.has(name) ? 0 : BEVEL;
    return [name, (into: number[]) => prism(into, from, seen, low, high, bevel)] as const;
  });
  return {
    ...PAPER,
    ...Object.fromEntries(flat),
    wedge,
    roller: round(machine.roller, 0, 3),
    shaft: round(SHAFT, TABLE, 24),
    knob: round(3, 21, 31),
    leftPost: round(PIN, TABLE, 6.2),
    rightPost: round(PIN, 15.4, 20.8),
    pillar: round(PIN, TABLE, 20.8),
    leftPin: round(PIN, 3.6, 9.4),
    rightPin: round(PIN, 9.6, 18.4),
    pen(into: number[]) {
      round(PEN, 6.4, 27)(into);
      round(thick / 2, FACE + RISE, 6.4)(into);
    },
    hub: round(HALF, 15, 15.6),
  };
}

/** A line that turns by more than this (the cosine) has a corner there, and gets a round one. */
const CORNER = Math.cos(0.2);

/** A pen that stands still trembles by a hundredth of a millimetre. Ink is laid when it has gone this far. */
const STEP = 0.15;

/** Lines as strips of ink on the paper, round at their ends and corners. `reach` tells how many points
 * of the strips belong to everything up to each point of the lines, one after the other. */
export function strips(lines: Line[], [x0, y0]: Point, thick: number) {
  const points: number[] = [];
  const reach: number[] = [];
  const half = thick / 2;
  const put = ([x, y]: Point) => points.push(x - x0, y - y0, FACE + 0.05, 0, 0, 1);
  const dot = (at: Point) => {
    const rim = disc(at, half);
    rim.forEach((a, i) => [at, a, rim[(i + 1) % rim.length]].forEach(put));
  };
  for (const line of lines) {
    const last = line.length - 1;
    // Where the pen has really gone on, and how it goes on from there.
    const marks = [0];
    line.forEach((at, i) => {
      if (i && (i === last || far(at, line[marks[marks.length - 1]]) >= STEP)) marks.push(i);
    });
    const ways = marks.map((i, k) => towards(line[i], line[marks[k + 1] ?? i]));
    const edges = marks.map((i, k) => {
      const [[u, v], [p, q], [x, y]] = [ways[Math.max(0, k - 1)], ways[k], line[i]];
      // Both pieces that meet at a mark share its two edges, or paper would shine through between them.
      const turns = k > 0 && k < marks.length - 1 && u * p + v * q < CORNER;
      const [a, b] =
        k === marks.length - 1 ? [u, v] : turns || !k ? [p, q] : towards([0, 0], [u + p, v + q]);
      return { at: [x, y] as Point, round: turns || !k, side: [-half * b, half * a] as const };
    });
    let k = 0;
    dot(line[0]);
    for (let i = 0; i <= last; i++) {
      if (i && i === marks[k + 1]) {
        const [from, to] = [edges[k], edges[k + 1]];
        const beside = ({ at: [x, y], side: [a, b] }: typeof from, way: 1 | -1): Point => [
          x + way * a,
          y + way * b,
        ];
        const [a, b, c, d] = [beside(from, 1), beside(from, -1), beside(to, -1), beside(to, 1)];
        for (const corner of [a, b, c, a, c, d]) put(corner);
        k += 1;
        if (to.round || i === last) dot(to.at);
      }
      reach.push(points.length / 6);
    }
  }
  return { points, reach };
}

/** Between two steps of a turn. */
const at = (values: Float64Array, step: number) => {
  const k = Math.floor(step);
  return values[k] + (step - k) * (values[(k + 1) % values.length] - values[k]);
};

/** Height above its place at which each part hangs while the machine is put together, from 0 to 1. */
type Lift = (place: number) => number;

/** Every part where it stands when the crank has turned by `share` of a turn. */
export function piecesAt(
  solids: Solids,
  machine: Machine,
  turn: Turn,
  share: number,
  { uAccent }: Palette,
  tints: ReturnType<typeof tintsOf>,
  lift: Lift,
): Piece[] {
  const steps = turn.pen.length;
  const step = Math.min(steps - 1, share * steps);
  const crank = 2 * Math.PI * share;
  const [left, right] = turn.arms.map((all) => at(all, step));
  const paper = at(turn.paper, step);
  const rest = restOf(machine);
  const k = Math.floor(step);
  const [p, n] = [turn.pen[k], turn.pen[(k + 1) % steps]];
  const pen: Point = [p[0] + (step - k) * (n[0] - p[0]), p[1] + (step - k) * (n[1] - p[1])];
  const joints = [jointAt(machine, -1, left), jointAt(machine, 1, right)];
  const rod = ([x, y]: Point): [number, number, number] => [
    x,
    y,
    Math.atan2(pen[1] - y, pen[0] - x),
  ];
  type Part = [
    name: string,
    tint: Piece["tint"],
    x?: number,
    y?: number,
    turned?: number,
    height?: number,
  ];
  // What the paper lies on is there from the start.
  const table: Part[] = [
    ["base", tints.base],
    ["slide", tints.metal, 0, paper],
    ["bed", tints.bed, 0, rest[1], 0, paper],
    ["paper", tints.page, 0, rest[1], 0, paper],
    ["wedge", tints.bed, 0, rest[1] - PAGE.height + 4 + paper],
  ];
  // The rest in the order in which somebody would put it together.
  const parts: Part[] = [
    ["pillar", tints.bright, machine.side + BRACKET, machine.up],
    ["leftPost", tints.bright, -machine.side, machine.up],
    ["shaft", tints.bright],
    ["lift", tints.metal, 0, 0, crank],
    ["roller", tints.bright, 0, slideOf(machine) + paper],
    // An arm that pushes its roller out turns against its side.
    ["leftArm", tints.metal, -machine.side, machine.up, -left],
    ["roller", tints.bright, ...rollerAt(machine, -1, left), 0, 7],
    ["left", uAccent, 0, 0, crank],
    ["leftRod", tints.metal, ...rod(joints[0])],
    ["leftPin", tints.bright, ...joints[0]],
    ["right", tints.bright, 0, 0, crank],
    ["roller", tints.bright, ...rollerAt(machine, 1, right), 0, 12],
    ["hub", tints.metal],
    ["rightRod", tints.metal, ...rod(joints[1])],
    ["rightArm", tints.metal, machine.side, machine.up, right],
    ["rightPin", tints.bright, ...joints[1]],
    ["rightPost", tints.bright, machine.side, machine.up],
    ["bracket", tints.metal, machine.side, machine.up],
    ["pen", uAccent, ...pen],
    ["handle", tints.metal, 0, 0, crank + HANDLE],
    ["knob", uAccent, CRANK * Math.cos(crank + HANDLE), CRANK * Math.sin(crank + HANDLE)],
  ];
  return [...table, ...parts].map(([name, tint, x, y, turned, height = 0], i) => ({
    solid: solids[name],
    tint,
    grain: NO_METAL.has(name) ? undefined : LONG.test(name) ? "along" : "round",
    x,
    y,
    turned,
    height: height + (i < table.length ? 0 : lift((i - table.length) / parts.length)),
  }));
}
