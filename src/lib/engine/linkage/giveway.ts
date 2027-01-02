/**
 * Where no machine for the nine points can be built, the points can give way a little: this looks
 * for the machine with a crank whose path comes nearest to all of them in their order.
 *
 * It is the plain way to design a machine: get better step by step, from very many beginnings. It
 * says nothing about what it has not found, so the nine points themselves are not asked this way.
 */
import { solve } from "../ground/linear";
import type { Point } from "../ground/planar";
import type { Random } from "../random";
import { bend } from "./find";
import { answerOf, BUILT, EDGE, judge, machineOf } from "./judge";
import { far, type Machine } from "./machine";
import { givenBy } from "./points";

/** A machine with a crank, by what it is made of: both pivots, the crank, the plate, the second arm,
 * and the pen as seen from the end of the crank, along the plate and across it. */
type Made = [
  ax: number,
  ay: number,
  bx: number,
  by: number,
  crank: number,
  plate: number,
  arm: number,
  along: number,
  across: number,
];
const SIZES = 9;

interface Spot {
  joints: [Point, Point];
  pen: Point;
  /** How the pen moves when the crank does. */
  way: Point;
  /** And when one of the nine sizes changes. */
  by: Point[];
}

/** The machine with its crank at an angle. Its parts can be put together in two ways. */
function spotOf(
  [ax, ay, bx, by, crank, plate, arm, u, v]: Made,
  angle: number,
  side: 1 | -1,
): Spot {
  const [ex, ey] = [Math.cos(angle), Math.sin(angle)];
  const c: Point = [ax + crank * ex, ay + crank * ey];
  const [gx, gy] = [bx - c[0], by - c[1]];
  const gap = Math.hypot(gx, gy);
  const inside = (plate * plate + gap * gap - arm * arm) / (2 * plate * gap);
  const turn = Math.atan2(gy, gx) + side * Math.acos(Math.min(1, Math.max(-1, inside)));
  const [fx, fy] = [Math.cos(turn), Math.sin(turn)];
  const d: Point = [c[0] + plate * fx, c[1] + plate * fy];
  const [wx, wy] = [d[0] - bx, d[1] - by];
  const hold = plate * (wy * fx - wx * fy);
  const lever = [-u * fy - v * fx, u * fx - v * fy];
  // A change moves the end of the crank, or stretches something. The plate turns to make up for it.
  const moves = (cx: number, cy: number, stretch: number): Point => {
    const turns = (stretch - wx * cx - wy * cy) / hold;
    return [cx + turns * lever[0], cy + turns * lever[1]];
  };
  return {
    joints: [c, d],
    pen: [c[0] + u * fx - v * fy, c[1] + u * fy + v * fx],
    way: moves(-crank * ey, crank * ex, 0),
    by: [
      moves(1, 0, 0),
      moves(0, 1, 0),
      moves(0, 0, wx),
      moves(0, 0, wy),
      moves(ex, ey, 0),
      moves(0, 0, -(wx * fx + wy * fy)),
      moves(0, 0, arm),
      [fx, fy],
      [-fy, fx],
    ],
  };
}

/** How much room there is until the crank gets stuck, and how that changes with the sizes. */
function slack([ax, ay, bx, by, crank, plate, arm]: Made): { room: number; by: number[] }[] {
  const ground = Math.hypot(bx - ax, by - ay);
  const [gx, gy] = [(bx - ax) / ground, (by - ay) / ground];
  const [side, lean] = [Math.sign(ground - crank) || 1, Math.sign(plate - arm) || 1];
  return [
    { room: plate + arm - ground - crank, by: [gx, gy, -gx, -gy, -1, 1, 1, 0, 0] },
    {
      room: side * (ground - crank) - lean * (plate - arm),
      by: [-side * gx, -side * gy, side * gx, side * gy, -side, -lean, lean, 0, 0],
    },
  ];
}

const pathOf = (made: Made, side: 1 | -1, steps: number) =>
  Array.from({ length: steps }, (_, i) => spotOf(made, (2 * Math.PI * i) / steps, side).pen);

function machineAt(made: Made, side: 1 | -1, angle: number): Machine {
  const { joints, pen } = spotOf(made, angle, side);
  const [ax, ay, bx, by] = made;
  return {
    pivots: [
      [ax, ay],
      [bx, by],
    ],
    joints,
    pen,
  };
}

interface Try {
  made: Made;
  side: 1 | -1;
  angles: number[];
}

/** Angles of the crank that a start is looked at. */
const LOOKS = 36;

/** Any machine with a crank, whose pivots are one apart. */
function anyMade(random: Random): { made: Made; side: 1 | -1 } | null {
  const one = (least: number, most: number) => least + (most - least) * random();
  const made: Made = [
    0,
    0,
    1,
    0,
    one(0.15, 1.6),
    one(0.3, 2.4),
    one(0.3, 2.4),
    one(-2, 2),
    one(-2, 2),
  ];
  if (slack(made).some(({ room }) => room < 0.05)) return null;
  return { made, side: random() < 0.5 ? 1 : -1 };
}

/** One like that, turned, moved and sized so that its path lies about the points. */
function begin(points: readonly Point[], random: Random): Try | null {
  const any = anyMade(random);
  if (!any) return null;
  const { made, side } = any;
  const path = pathOf(made, side, LOOKS);
  // How long the path is up to each place, and the places that cut it as the points cut theirs.
  const lengths = (line: readonly Point[]) => {
    let sum = 0;
    return [0, ...line.map((p, i) => (sum += far(p, line[(i + 1) % line.length])))];
  };
  const [own, asked] = [lengths(path), lengths(points)];
  const middle = (line: readonly Point[]) =>
    line.reduce(([x, y], [u, v]): Point => [x + u / line.length, y + v / line.length], [0, 0]);
  const to = middle(points);
  let best = { off: Infinity, turn: [0, 0] as Point, from: to, angles: [] as number[] };
  for (const way of [1, -1])
    for (let first = 0; first < LOOKS; first += 2) {
      const angles = points.map((_, k) => {
        const long =
          (own[first] + way * (asked[k] / asked[points.length]) * own[LOOKS]) % own[LOOKS];
        const there = long < 0 ? long + own[LOOKS] : long;
        const i = Math.max(0, own.findIndex((v) => v > there) - 1);
        return ((i + (there - own[i]) / (own[i + 1] - own[i])) * 2 * Math.PI) / LOOKS;
      });
      const places = angles.map((angle) => spotOf(made, angle, side).pen);
      const from = middle(places);
      let [dot, cross, square, all] = [0, 0, 0, 0];
      places.forEach(([x, y], k) => {
        const [u, v] = [x - from[0], y - from[1]];
        const [p, q] = [points[k][0] - to[0], points[k][1] - to[1]];
        dot += u * p + v * q;
        cross += u * q - v * p;
        square += u * u + v * v;
        all += p * p + q * q;
      });
      const off = all - (dot * dot + cross * cross) / square;
      if (off < best.off) best = { off, turn: [dot / square, cross / square], from, angles };
    }
  const { turn, from, angles } = best;
  const [scale, by] = [Math.hypot(...turn), Math.atan2(turn[1], turn[0])];
  const place = ([x, y]: Point): Point => {
    const [u, v] = [x - from[0], y - from[1]];
    return [to[0] + turn[0] * u - turn[1] * v, to[1] + turn[1] * u + turn[0] * v];
  };
  return {
    made: [...place([0, 0]), ...place([1, 0]), ...made.slice(4).map((v) => v * scale)] as Made,
    side,
    angles: angles.map((angle) => angle + by),
  };
}

/** As a part of the size of the points: how freely the crank has to turn. */
const FREE = 0.06;
const ROUNDS = 40;

/** Gauss and Newton's way, with Levenberg's brake. The angles are not among the unknowns: each is put
 * where the pen is nearest to its point, and what is left is the distance across the path. */
function improve({ made, side, angles }: Try, points: readonly Point[], size: number) {
  const look = (made: Made, from: readonly number[]) => {
    const now = [...from];
    const rows: number[][] = [];
    const gaps: number[] = [];
    let sum = 0;
    points.forEach(([x, y], k) => {
      let spot = spotOf(made, now[k], side);
      for (let round = 0; round < 3; round++) {
        const [vx, vy] = spot.way;
        const go = ((x - spot.pen[0]) * vx + (y - spot.pen[1]) * vy) / (vx * vx + vy * vy || 1);
        now[k] += Math.min(0.3, Math.max(-0.3, go));
        spot = spotOf(made, now[k], side);
      }
      const steep = Math.hypot(...spot.way) || 1;
      const [nx, ny] = [-spot.way[1] / steep, spot.way[0] / steep];
      rows.push(spot.by.map(([u, v]) => u * nx + v * ny));
      gaps.push((x - spot.pen[0]) * nx + (y - spot.pen[1]) * ny);
      sum += (x - spot.pen[0]) ** 2 + (y - spot.pen[1]) ** 2;
    });
    for (const { room, by } of slack(made)) {
      const lacks = FREE * size - room;
      if (lacks <= 0) continue;
      rows.push(by);
      gaps.push(lacks);
      sum += lacks * lacks;
    }
    return { made, now, rows, gaps, sum };
  };
  let best = look(made, angles);
  let brake = 1e-2;
  for (let round = 0; round < ROUNDS && brake < 1e6; round++) {
    const { rows, gaps } = best;
    const square = Array.from({ length: SIZES }, (_, i) =>
      Array.from({ length: SIZES }, (_, j) => {
        const sum = rows.reduce((all, row) => all + row[i] * row[j], 0);
        return i === j ? sum * (1 + brake) + 1e-9 : sum;
      }),
    );
    const step = solve(
      square,
      Array.from({ length: SIZES }, (_, i) =>
        rows.reduce((all, row, k) => all + row[i] * gaps[k], 0),
      ),
    );
    const next = look(best.made.map((v, i) => v + step[i]) as Made, best.now);
    if (next.sum < best.sum) {
      const gain = 1 - next.sum / best.sum;
      [best, brake] = [next, brake / 4];
      if (gain < 1e-5 || next.sum < 1e-20 * size * size) break;
    } else brake *= 6;
  }
  return best;
}

/** To a hundredth of a millimetre, as an address can hold it. */
const rounded = ([x, y]: Point): Point => [Math.round(100 * x) / 100, Math.round(100 * y) / 100];

/** Points that an address can hold, and a machine that can be built and meets them there. */
interface Fitted {
  points: Point[];
  machine: Machine;
}

/** Puts points that a machine meets on hundredths of a millimetre, and takes the machine along.
 * That may move a pivot by millimetres, so whether it can still be built is asked again. */
function fitted(machine: Machine, onto: readonly Point[], size: number): Fitted | null {
  const points = onto.map(rounded);
  const given = (some: readonly Point[]) => givenBy(some.map(([x, y]) => [x / size, y / size]));
  const bent = bend(answerOf(machine, size), given(onto), given(points));
  if (!bent) return null;
  const there = machineOf(bent, points, size);
  return judge(there, points, size).stage === BUILT ? { points, machine: there } : null;
}

export interface Given extends Fitted {
  /** The farthest that a point had to move, in millimetres. */
  moved: number;
}

/** As many starts for one piece of news. */
const BATCH = 50;
/** A path that stays farther away than this, in the square mean and as a part of the size of the points, is
 * not an answer to them any more. */
const LIKE = 0.18;

/** The best that so many starts lead to, of those that could be built: with a crank that goes
 * round, past the points in their order, with parts that get past each other, all on the paper. */
export function* giveWay(
  points: readonly Point[],
  size: number,
  starts: number,
  random: Random,
): Generator<{ tries: number; best: Given | null }> {
  let best: Given | null = null;
  for (let tries = 1; tries <= starts; tries++) {
    const first = begin(points, random);
    if (first) {
      const { made, now, sum } = improve(first, points, size);
      if (Number.isFinite(sum) && sum < points.length * (LIKE * size) ** 2) {
        const onto = now.map((angle) => spotOf(made, angle, first.side).pen);
        const away = (from: readonly Point[]) => Math.max(...from.map((p, k) => far(p, points[k])));
        const onPaper = onto.every((p) => p.every((v, k) => Math.abs(v) < EDGE[k]));
        if (onPaper && away(onto) < (best?.moved ?? Infinity)) {
          const found = fitted(machineAt(made, first.side, now[0]), onto, size);
          if (found) best = { ...found, moved: away(found.points) };
        }
      }
    }
    if (tries % BATCH === 0 || tries === starts) yield { tries, best };
  }
}

/** Half the width and height that the path of a machine by lot is made to fit in, in millimetres. */
const LOT: Point = [64, 42];
/** And how far its points stay away from each other. */
const APART = 12;

/** Nine points by lot, taken from the path of a machine that is made up by lot. So there is a machine
 * that can be built for them, and whoever gets the points does not know which. */
export function byLot(random: Random): Fitted {
  for (;;) {
    const any = anyMade(random);
    if (!any) continue;
    const { side } = any;
    const turn = 2 * Math.PI * random();
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const raw: Made = [
      0,
      0,
      c,
      s,
      ...(any.made.slice(4) as [number, number, number, number, number]),
    ];
    const line = pathOf(raw, side, 360);
    const [[left, right], [low, high]] = [0, 1].map((k) => {
      const own = line.map((p) => p[k]);
      return [Math.min(...own), Math.max(...own)];
    });
    const [wide, tall] = [(right - left) / 2, (high - low) / 2];
    // A path that is as good as a straight line says little.
    if (Math.min(wide, tall) < 0.35 * Math.max(wide, tall)) continue;
    const scale = Math.min(LOT[0] / wide, LOT[1] / tall);
    const [x, y] = [(-scale * (left + right)) / 2, (-scale * (low + high)) / 2];
    const sizes = raw.slice(4).map((v) => scale * v);
    const made = [x, y, x + scale * c, y + scale * s, ...sizes] as Made;
    const first = 2 * Math.PI * random();
    const steps = Array.from(
      { length: 9 },
      (_, i) => first + ((i + 0.5 * random()) * 2 * Math.PI) / 9,
    );
    const points = steps.map((angle) => spotOf(made, angle, side).pen);
    if (points.some((p, i) => points.some((q, k) => k < i && far(p, q) < APART))) continue;
    const found = fitted(machineAt(made, side, steps[0]), points, scale);
    if (found) return found;
  }
}
