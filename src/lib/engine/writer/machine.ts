/**
 * A machine with one crank that writes a word. Two cams on one shaft move two arms, two rods join
 * the arms at a pen, and a third cam holds the paper up to it. Everything about the word is in the
 * outline of the cams.
 *
 * All lengths are in millimetres and all angles in radians. The shaft stands in the middle.
 */
import type { Point } from "../ground/planar";
import type { Line } from "./strokes";

export interface Machine {
  /** Of the rollers, which run on the cams. */
  roller: number;
  /** From a pivot to its roller, and to its joint with a rod. */
  short: number;
  long: number;
  /** How far the arms lean out above their pivots while they rest. */
  splay: number;
  /** The length of a rod. */
  rod: number;
  /** Where the pivots are: this far to the left and right of the shaft, and up from it. */
  side: number;
  up: number;
}

const SPLAY = (20 * Math.PI) / 180;
const LONG = 120;
/** The machine for cams of about this radius. */
export const machineOf = (radius: number): Machine => ({
  roller: 3,
  short: 26,
  long: LONG,
  splay: SPLAY,
  rod: Math.hypot(radius + LONG * Math.sin(SPLAY), 54),
  side: radius,
  up: 26,
});
/** Where the pen rests when both arms stand upright. */
export const restOf = (machine: Machine): Point => penFor(machine, 0, 0)!;

/** Where two circles meet: the crossing to the left of the way from the first to the second. */
function cross([ax, ay]: Point, a: number, [bx, by]: Point, b: number): Point | null {
  const [dx, dy] = [bx - ax, by - ay];
  const d = Math.hypot(dx, dy);
  const along = (a * a - b * b + d * d) / (2 * d);
  const off = a * a - along * along;
  if (off < 0 || !d) return null;
  const h = Math.sqrt(off) / d;
  return [ax + (along / d) * dx - h * dy, ay + (along / d) * dy + h * dx];
}

/** Which way an arm turns to push its roller out: 1 for the right one, -1 for the left one. */
export const SIDES = [-1, 1] as const;
type Side = (typeof SIDES)[number];
const pivot = ({ side, up }: Machine, hand: Side): Point => [hand * side, up];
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
/** Backwards: how far an arm has to be turned for the pen to stand there. */
export function armFor(machine: Machine, hand: Side, pen: Point): number | null {
  const at = pivot(machine, hand);
  // Outside of the straight line from the pivot to the pen.
  const joint =
    hand > 0
      ? cross(pen, machine.rod, at, machine.long)
      : cross(at, machine.long, pen, machine.rod);
  return joint && machine.splay - Math.atan2(hand * (joint[0] - at[0]), joint[1] - at[1]);
}
/** Forwards: where the pen stands when the arms are turned like this. */
export const penFor = (machine: Machine, left: number, right: number): Point | null =>
  cross(jointAt(machine, -1, left), machine.rod, jointAt(machine, 1, right), machine.rod);

// Backwards: from the word to the cams ----------------------------------------------

/** How steep a cam may be: the angle between its push on a roller and the way the roller goes. */
export const STEEP = (32 * Math.PI) / 180;
/** The least radius of a corner that sticks out, on the path of a roller. */
const ROUND = 4.2;
/** How far above the word the pen comes to rest. */
const HOME = 9;
/** Points along the way of the pen, one for so many millimetres. */
const APART = 0.12;

/** The way of the pen through one turn, and whether it writes there. */
export interface Way {
  points: Point[];
  down: boolean[];
  /** The angle of the crank at every point. */
  angles: Float64Array;
}

/** Evenly spaced points along a line, both ends included. */
function spaced(line: Line, apart: number): Line {
  const marks = [0];
  for (let i = 1; i < line.length; i++)
    marks.push(marks[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = marks[marks.length - 1];
  const count = Math.max(2, Math.ceil(total / apart));
  const out: Line = [];
  let k = 0;
  for (let i = 0; i <= count; i++) {
    const at = (total * i) / count;
    while (k < line.length - 2 && marks[k + 1] < at) k++;
    const part = marks[k + 1] > marks[k] ? (at - marks[k]) / (marks[k + 1] - marks[k]) : 0;
    out.push([
      line[k][0] + part * (line[k + 1][0] - line[k][0]),
      line[k][1] + part * (line[k + 1][1] - line[k][1]),
    ]);
  }
  return out;
}

/** Cuts a line where it turns back on itself. The pen stands still there. */
function stretches(line: Line): Line[] {
  const out: Line[] = [];
  let from = 0;
  for (let i = 1; i < line.length - 1; i++) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]];
    if ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) >= 0) continue;
    out.push(line.slice(from, i + 1));
    from = i;
  }
  return [...out, line.slice(from)];
}

/**
 * The least of a turn in which the pen can go along a line, standing still at both ends, and the
 * angle at every point. No cam gets steeper than STEEP, and none turns a corner more sharply than a
 * roller can follow. Both are limits on how fast the pen goes and how much faster it gets, so
 * this is a question from robotics: the fastest way along a given path (Bobrow and others, 1985).
 * One sweep back finds how fast the pen may be at each point and still be able to brake; one sweep
 * forwards goes as fast as that allows.
 */
function hurry(machine: Machine, line: Line): Float64Array | null {
  const count = line.length;
  // How far each roller is out, along the line.
  const out = SIDES.map((hand) => {
    const turns = line.map((pen) => armFor(machine, hand, pen));
    return turns.some((turn) => turn === null)
      ? null
      : Float64Array.from(turns, (turn) => machine.short * turn!);
  });
  if (!out[0] || !out[1]) return null;
  /** How far each roller is from the shaft, and what that allows it. */
  const away = SIDES.map((hand, k) =>
    out[k]!.map((q) => Math.hypot(...rollerAt(machine, hand, q / machine.short))),
  );
  /**
   * How fast each roller may go in and out for a turn of the crank. The cam pushes it along the
   * normal of its edge, and that may lean from the way the roller goes by STEEP and no more. The
   * roller goes round its pivot, not straight away from the shaft, which is why the two differ.
   */
  const [inwards, outwards] = [-1, 1].map((way) =>
    SIDES.map((hand, k) =>
      out[k]!.map((q) => {
        const { along, across } = leanOf(machine, hand, q / machine.short);
        return way * across + Math.tan(STEEP) * along;
      }),
    ),
  );
  // Outwards a roller has to go round the tip of the cam. Inwards it only has to be held.
  const tip = away.map((all) => all.map((r) => Math.max(1, r ** 2 / ROUND - r)));
  const step = lengthBetween(line[0], line[1]);
  const slope = out.map((q) =>
    q!.map((_, i) => {
      const [a, b] = [Math.max(0, i - 1), Math.min(count - 1, i + 1)];
      return (q![b] - q![a]) / ((b - a) * step);
    }),
  );
  const bend = out.map((q) =>
    q!.map((_, i) => {
      const at = Math.min(count - 2, Math.max(1, i));
      return (q![at - 1] - 2 * q![at] + q![at + 1]) / step ** 2;
    }),
  );
  // x is the speed squared. Between two points it changes by 2 * step * (how much faster).
  const most = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    let x = Infinity;
    for (const k of [0, 1]) {
      const limit = Math.max(0, (slope[k][i] > 0 ? outwards : inwards)[k][i]);
      x = Math.min(x, (limit / Math.max(1e-9, Math.abs(slope[k][i]))) ** 2);
      // Where the slope is nothing, the bend alone sets a limit.
      const sharp = bend[k][i] < 0 ? tip[k][i] : 1.6 * tip[k][i];
      if (Math.abs(slope[k][i]) < 0.05)
        x = Math.min(x, sharp / Math.max(1e-9, Math.abs(bend[k][i])));
    }
    most[i] = x;
  }
  /** The least and the most that x may change by per step at a point where it is x. */
  const range = (i: number, x: number): [number, number] => {
    let [low, high] = [-Infinity, Infinity];
    for (const k of [0, 1]) {
      const a = slope[k][i];
      if (Math.abs(a) < 0.05) continue;
      const [p, q] = [(-tip[k][i] - bend[k][i] * x) / a, (1.6 * tip[k][i] - bend[k][i] * x) / a];
      low = Math.max(low, Math.min(p, q));
      high = Math.min(high, Math.max(p, q));
    }
    return [low, high];
  };
  most[0] = most[count - 1] = 0;
  const reach = most.slice();
  for (let i = count - 2; i >= 0; i--) {
    // The largest x from which the next point can be reached at no more than its own limit.
    let [low, high] = [0, reach[i]];
    const fits = (x: number) => {
      const [least, greatest] = range(i, x);
      return least <= greatest && x + 2 * step * least <= reach[i + 1];
    };
    if (fits(high)) continue;
    for (let round = 0; round < 30; round++) {
      const middle = (low + high) / 2;
      if (fits(middle)) low = middle;
      else high = middle;
    }
    reach[i] = low;
  }
  const speed = new Float64Array(count);
  for (let i = 0; i < count - 1; i++) {
    const [, greatest] = range(i, speed[i]);
    speed[i + 1] = Math.max(0, Math.min(reach[i + 1], speed[i] + 2 * step * Math.max(0, greatest)));
    if (greatest < 0)
      speed[i + 1] = Math.max(0, Math.min(speed[i + 1], speed[i] + 2 * step * greatest));
  }
  const angles = new Float64Array(count);
  const crawl = 0.5; // As fast as next to nothing: from a stand to the first point.
  for (let i = 1; i < count; i++)
    angles[i] =
      angles[i - 1] + (2 * step) / Math.max(crawl, Math.sqrt(speed[i - 1]) + Math.sqrt(speed[i]));
  return angles;
}
const lengthBetween = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** One turn of the crank: from home through every line, the paper down in between, and back. */
export function wayFor(machine: Machine, lines: Line[], home: Point): Way | null {
  const points: Point[] = [];
  const down: boolean[] = [];
  const angles: number[] = [];
  let at = 0;
  const pause = liftOf(machine);
  const go = (line: Line, writes: boolean) => {
    for (const stretch of stretches(line)) {
      const even = spaced(stretch, APART);
      const own = hurry(machine, even);
      if (!own) return false;
      even.forEach((point, i) => {
        points.push(point);
        down.push(writes);
        angles.push(at + own[i]);
      });
      at += own[own.length - 1];
    }
    at += pause;
    return true;
  };
  let here = home;
  for (const line of lines) {
    if (!go([here, line[0]], false) || !go(line, true)) return null;
    here = line[line.length - 1];
  }
  if (!go([here, home], false)) return null;
  return { points, down, angles: Float64Array.from([...angles, at]) };
}

/** A cam as it is cut: how far it reaches in each of so many directions. */
export type Cam = Float64Array;
export const TEETH = 4096;
const TURN = 2 * Math.PI;

/** The angle of the arms and the paper at every one of so many turns of the crank. */
export interface Score {
  arms: [Float64Array, Float64Array];
  down: Uint8Array;
}
/** Reads a way at even turns of the crank. */
export function scoreOf(machine: Machine, way: Way, count: number): Score {
  const arms = [new Float64Array(count), new Float64Array(count)] as Score["arms"];
  const down = new Uint8Array(count);
  const turns = SIDES.map((hand) => way.points.map((pen) => armFor(machine, hand, pen)!));
  const whole = way.angles[way.points.length];
  let k = 0;
  for (let i = 0; i < count; i++) {
    const angle = (whole * i) / count;
    while (k < way.points.length - 1 && way.angles[k + 1] <= angle) k++;
    const next = Math.min(k + 1, way.points.length - 1);
    const gap = way.angles[next] - way.angles[k];
    const part = gap > 0 ? Math.min(1, (angle - way.angles[k]) / gap) : 0;
    for (const side of [0, 1])
      arms[side][i] = turns[side][k] + part * (turns[side][next] - turns[side][k]);
    down[i] = way.down[k] && way.down[next] ? 1 : 0;
  }
  return { arms, down };
}

/**
 * The outline a round cutter leaves when it goes where the roller has to be. Whatever the cutter
 * goes through is gone, so a cam cannot have more than this, even where it should.
 */
function milled(roller: number, count: number, at: (i: number) => Point): Cam {
  const cam = new Float64Array(TEETH).fill(Infinity);
  for (let i = 0; i < count; i++) {
    const [x, y] = at(i);
    // The shaft has turned: seen from the cam, the roller has gone round the other way.
    const away = Math.hypot(x, y);
    const around = Math.atan2(y, x) - (TURN * i) / count;
    const half = Math.asin(roller / away);
    const from = Math.ceil(((around - half) / TURN) * TEETH);
    const to = Math.floor(((around + half) / TURN) * TEETH);
    for (let tooth = from; tooth <= to; tooth++) {
      const off = (tooth / TEETH) * TURN - around;
      const near = away * Math.cos(off) - Math.sqrt(roller ** 2 - (away * Math.sin(off)) ** 2);
      const place = ((tooth % TEETH) + TEETH) % TEETH;
      if (near < cam[place]) cam[place] = near;
    }
  }
  return cam;
}
/** The cam for one arm. */
function armCam(machine: Machine, hand: Side, turns: Float64Array): Cam {
  const steps = turns.length;
  return milled(machine.roller, 2 * steps, (i) => {
    const k = Math.floor(i / 2);
    const turn = (turns[k] + turns[(k + (i % 2)) % steps]) / 2;
    return rollerAt(machine, hand, turn);
  });
}

/** The third cam pushes a slide away from the shaft, and a wedge on it lifts the paper by as much. */
export const RISE = 1.2;
/** Where the roller of the slide runs, with the paper down. The slide goes straight up the drawing. */
export const slideOf = ({ side, roller }: Machine) => 0.85 * side + roller;
/** How much of a turn it takes to lift the paper without getting too steep, or to let it down. */
const liftOf = (machine: Machine) => (1.5 * RISE) / (Math.tan(STEEP) * slideOf(machine));
/** Paper above this height meets the pen. */
const MEETS = RISE / 2;
function liftCam(machine: Machine, down: Uint8Array): Cam {
  const steps = down.length;
  const ramp = Math.round((liftOf(machine) / TURN) * steps);
  // The paper is up as long as the pen writes, and on its way in the pause before and after it.
  const heights = Float64Array.from(down, Number);
  for (let i = 0; i < steps; i++)
    for (const way of [-1, 1])
      if (down[i] && !down[(i + way + steps) % steps])
        for (let k = 1; k < ramp; k++) {
          const part = 1 - k / ramp;
          const at = (i + way * k + steps) % steps;
          heights[at] = Math.max(heights[at], part * part * (3 - 2 * part));
        }
  return milled(machine.roller, 2 * steps, (i) => {
    const k = Math.floor(i / 2);
    const height = (heights[k] + heights[(k + (i % 2)) % steps]) / 2;
    return [0, slideOf(machine) + RISE * height];
  });
}

/** The smallest cams that have the word in one turn. */
export interface Works {
  machine: Machine;
  radius: number;
  way: Way;
  score: Score;
  /** For the left arm, the right arm and the paper. */
  cams: [Cam, Cam, Cam];
}
const STEPS = 7200;
/** The smallest cams that have room for a shaft and its pins, and the largest that are tried. */
export const LEAST = 18;
export const MOST = 140;
export function* build(lines: Line[]): Generator<{ radius: number; turn: number }, Works | null> {
  const spread = lines.flat();
  if (!spread.length) return null;
  const [left, right] = [Math.min(...spread.map(([x]) => x)), Math.max(...spread.map(([x]) => x))];
  const [top, bottom] = [
    Math.min(...spread.map(([, y]) => y)),
    Math.max(...spread.map(([, y]) => y)),
  ];
  /**
   * The word on the paper, for somebody who sits across from the shaft: the drawing's y runs down,
   * and the machine's runs towards them. The pen comes to rest where it hides nothing of it.
   */
  const attempt = (radius: number) => {
    const machine = machineOf(radius);
    const [x, y] = restOf(machine);
    const placed = lines.map((line) =>
      line.map(([u, v]): Point => [x - u + (left + right) / 2, y + v - (top + bottom) / 2]),
    );
    return { machine, way: wayFor(machine, placed, [x, y - (bottom - top) / 2 - HOME]) };
  };
  let [low, high] = [LEAST, MOST];
  let best: ReturnType<typeof attempt> | null = null;
  for (let round = 0; round < 12; round++) {
    const radius = round ? (low + high) / 2 : high;
    const now = attempt(radius);
    const turn = now.way ? now.way.angles[now.way.points.length] : Infinity;
    yield { radius, turn };
    if (turn <= TURN) [high, best] = [radius, now];
    else if (!round) return null;
    else low = radius;
  }
  const { machine, way } = best!;
  const score = scoreOf(machine, way!, STEPS);
  return {
    machine,
    radius: high,
    way: way!,
    score,
    cams: [
      armCam(machine, -1, score.arms[0]),
      armCam(machine, 1, score.arms[1]),
      liftCam(machine, score.down),
    ],
  };
}

// Forwards: from the cams to the word ------------------------------------------------

/**
 * How far an arm is pushed out by its cam when the crank has turned so far. A spring pulls the
 * roller in, so it goes as far as the outline lets it: each point of that keeps it a radius away.
 */
export function pushed(machine: Machine, hand: Side, cam: Cam, crank: number): number {
  const at = pivot(machine, hand);
  let most = -Infinity;
  // Only what is near the roller can touch it.
  const middle = ((hand > 0 ? 0 : Math.PI) - crank) / TURN;
  const reach = Math.ceil(
    (((machine.roller + 0.2 * machine.short) / machine.side + 0.1) / TURN) * TEETH,
  );
  for (let k = -reach; k <= reach; k++) {
    const tooth = Math.round(middle * TEETH) + k;
    const place = ((tooth % TEETH) + TEETH) % TEETH;
    const angle = (tooth / TEETH) * TURN + crank;
    const point: Point = [cam[place] * Math.cos(angle), cam[place] * Math.sin(angle)];
    // The roller touches this point where its circle round the pivot meets one round the point.
    const [dx, dy] = [point[0] - at[0], point[1] - at[1]];
    const d = Math.hypot(dx, dy);
    if (d > machine.short + machine.roller || d < machine.short - machine.roller) continue;
    const cos = (machine.short ** 2 + d * d - machine.roller ** 2) / (2 * machine.short * d);
    const turn = Math.atan2(hand * dx, -dy) + Math.acos(Math.min(1, Math.max(-1, cos)));
    if (turn > most) most = turn;
  }
  return most;
}

/** How high the paper stands. */
export function lifted(machine: Machine, cam: Cam, crank: number): number {
  const middle = ((Math.PI / 2 - crank) / TURN) * TEETH;
  const reach = Math.ceil((machine.roller / slideOf(machine) / 5) * TEETH);
  let most = -Infinity;
  for (let k = -reach; k <= reach; k++) {
    const tooth = Math.round(middle) + k;
    const angle = (tooth / TEETH) * TURN + crank;
    const far = cam[((tooth % TEETH) + TEETH) % TEETH];
    const beside = far * Math.cos(angle);
    if (Math.abs(beside) > machine.roller) continue;
    most = Math.max(most, far * Math.sin(angle) + Math.sqrt(machine.roller ** 2 - beside ** 2));
  }
  return most - slideOf(machine);
}

/** One turn of the crank, as the parts go: the arms, the height of the paper, and the pen. */
export interface Turn {
  arms: [Float64Array, Float64Array];
  paper: Float64Array;
  pen: Line;
  down: Uint8Array;
}
/** Turns the crank. Nothing is used but the outlines of the cams and the lengths of the parts. */
export function* run(
  machine: Machine,
  cams: Works["cams"],
  steps: number,
): Generator<number, Turn> {
  const turn: Turn = {
    arms: [new Float64Array(steps), new Float64Array(steps)],
    paper: new Float64Array(steps),
    pen: [],
    down: new Uint8Array(steps),
  };
  for (let i = 0; i < steps; i++) {
    const crank = (TURN * i) / steps;
    SIDES.forEach((hand, k) => (turn.arms[k][i] = pushed(machine, hand, cams[k], crank)));
    turn.paper[i] = lifted(machine, cams[2], crank);
    turn.down[i] = turn.paper[i] > MEETS ? 1 : 0;
    turn.pen.push(penFor(machine, turn.arms[0][i], turn.arms[1][i])!);
    if (i % 200 === 0) yield i / steps;
  }
  return turn;
}

/**
 * How far off the written word is, in millimetres: the largest distance from any point of it to the
 * word, and from any point of the word to it.
 */
export function misses(way: Way, { pen, down }: Turn): number {
  const wanted = way.points.map((point, i) => (way.down[i] ? point : null));
  const written = pen.map((point, i) => (down[i] ? point : null));
  const farthest = (from: (Point | null)[], to: (Point | null)[]) =>
    from.reduce((most, point) => (point ? Math.max(most, toLine(point, to)) : most), 0);
  return Math.max(farthest(written, wanted), farthest(wanted, written));
}
/** The distance from a point to the nearest stretch of a line with gaps. */
function toLine([x, y]: Point, line: (Point | null)[]) {
  let least = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    if (!a || !b) continue;
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const size = dx * dx + dy * dy;
    const part = size ? Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / size)) : 0;
    const off = (x - a[0] - part * dx) ** 2 + (y - a[1] - part * dy) ** 2;
    if (off < least) least = off;
  }
  return Math.sqrt(least);
}

/** The same cams from a poor saw: every edge waves in and out by up to so many millimetres. */
export function sawn(cams: Works["cams"], off: number, random: () => number): Works["cams"] {
  return cams.map((cam) => {
    // A few waves of different lengths, from once round to one every five degrees.
    const waves = Array.from({ length: 12 }, () => ({
      often: 1 + Math.floor(71 * random()),
      at: TURN * random(),
      much: random(),
    }));
    const wave = Float64Array.from(cam, (_, tooth) =>
      waves.reduce((sum, { often, at, much }) => {
        return sum + much * Math.sin((often * TURN * tooth) / TEETH + at);
      }, 0),
    );
    const most = wave.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
    return cam.map((far, tooth) => far + (off * wave[tooth]) / most);
  }) as Works["cams"];
}
