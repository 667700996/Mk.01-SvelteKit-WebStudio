/**
 * A machine of four bars as it stands on the table, and how it moves.
 *
 * Nothing here knows how it was found. Given are five places: two pivots, the two ends of the arms,
 * and the pen. Then the arms and the plate are turned, and held together by their lengths alone.
 */
import type { Point } from "../ground/planar";

export interface Machine {
  pivots: readonly [Point, Point];
  /** The ends of the arms, where they hold the plate. */
  joints: readonly [Point, Point];
  pen: Point;
}

export const far = ([a, b]: Point, [c, d]: Point) => Math.hypot(a - c, b - d);
/** The point after everything has been turned about a pivot. */
function turned([x, y]: Point, [px, py]: Point, angle: number): Point {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return [px + c * (x - px) - s * (y - py), py + s * (x - px) + c * (y - py)];
}

export interface Lengths {
  ground: number;
  left: number;
  right: number;
  plate: number;
}
export const lengthsOf = ({ pivots: [a, b], joints: [c, d] }: Machine): Lengths => ({
  ground: far(a, b),
  left: far(a, c),
  right: far(b, d),
  plate: far(c, d),
});

/**
 * One whole run of a machine, until it is back where it began. Three angles say where everything
 * is: how far the first arm has turned, the plate, and the second arm. They are kept unwound, so that
 * an arm that goes all the way round ends a full turn further on.
 */
export interface Run {
  first: Float64Array;
  plate: Float64Array;
  second: Float64Array;
  /** Where the pen is, x and y by turns. */
  pen: Float64Array;
  /** It came back to where it began. If not, the numbers gave out. */
  closed: boolean;
}

/**
 * The machine held by its first arm and its plate. The one thing left to hold is the length of the
 * second arm: `miss` says how far it is off, and `byArm` and `byPlate` how that changes. All three are
 * parts of the longest part, so that a step means the same for any machine.
 */
export class Hinge {
  miss = 0;
  byArm = 0;
  byPlate = 0;
  /** How steep the miss is: none where both arms and the plate lie in one line. */
  steep = 0;
  /** The second arm, as it lies now. */
  arm: Point = [0, 0];
  pen: Point = [0, 0];
  /** Where the pen goes when only the arm turns, and when only the plate does. */
  penByArm: Point = [0, 0];
  penByPlate: Point = [0, 0];
  readonly #m: Machine;
  readonly #long: number;
  readonly #unit: number;

  constructor(machine: Machine) {
    this.#m = machine;
    const { left, right, plate } = lengthsOf(machine);
    this.#long = right;
    this.#unit = Math.max(left, right, plate, 1e-12);
  }

  /** Turns the arm and the plate by these angles from where they were at first. */
  look(arm: number, plate: number) {
    const {
      pivots: [a, b],
      joints: [c, d],
      pen: p,
    } = this.#m;
    const [s, u, t, v] = [Math.sin(arm), Math.cos(arm), Math.sin(plate), Math.cos(plate)];
    const [rx, ry] = [(c[0] - a[0]) * u - (c[1] - a[1]) * s, (c[0] - a[0]) * s + (c[1] - a[1]) * u];
    const [fx, fy] = [(d[0] - c[0]) * v - (d[1] - c[1]) * t, (d[0] - c[0]) * t + (d[1] - c[1]) * v];
    const [gx, gy] = [(p[0] - c[0]) * v - (p[1] - c[1]) * t, (p[0] - c[0]) * t + (p[1] - c[1]) * v];
    const [dx, dy] = [a[0] + rx + fx - b[0], a[1] + ry + fy - b[1]];
    // The distance itself and not its square: for very long arms the square has no digits left.
    const now = Math.hypot(dx, dy);
    const unit = now * this.#unit;
    this.miss = (now - this.#long) / this.#unit;
    this.byArm = (dy * rx - dx * ry) / unit;
    this.byPlate = (dy * fx - dx * fy) / unit;
    this.steep = Math.hypot(this.byArm, this.byPlate);
    this.arm = [dx, dy];
    this.pen = [a[0] + rx + gx, a[1] + ry + gy];
    this.penByArm = [-ry, rx];
    this.penByPlate = [-gy, gx];
  }

  /** Which way the two angles can go together, and how fast the pen goes then. */
  along(): [arm: number, plate: number, pen: Point] {
    const [arm, plate] = [-this.byPlate / this.steep, this.byArm / this.steep];
    const [[ax, ay], [px, py]] = [this.penByArm, this.penByPlate];
    return [arm, plate, [ax * arm + px * plate, ay * arm + py * plate]];
  }

  /** The smallest change of both angles that gives the second arm its length again. */
  mend(): [arm: number, plate: number] {
    const by = -this.miss / (this.steep * this.steep);
    return [by * this.byArm, by * this.byPlate];
  }
}

/**
 * The same parts, put together so that the pen is on another point. The end of the first arm can be
 * in two places then, and only in one of them does the plate reach the second arm as well.
 */
export function assembled({ pivots, joints: [c, d], pen }: Machine, at: Point): Machine {
  const [a, b] = pivots;
  const [arm, reach] = [far(a, c), far(c, pen)];
  const gap = far(a, at);
  const along = (arm * arm - reach * reach + gap * gap) / (2 * gap);
  const up = Math.sqrt(Math.max(0, arm * arm - along * along));
  const [ux, uy] = [(at[0] - a[0]) / gap, (at[1] - a[1]) / gap];
  const ways = [1, -1].map((side) => {
    const e: Point = [a[0] + along * ux - side * up * uy, a[1] + along * uy + side * up * ux];
    const turn = Math.atan2(e[1] - at[1], e[0] - at[0]) - Math.atan2(c[1] - pen[1], c[0] - pen[0]);
    const h = turned([d[0] - pen[0], d[1] - pen[1]], [0, 0], turn);
    const joints: readonly [Point, Point] = [e, [at[0] + h[0], at[1] + h[1]]];
    return { off: Math.abs(far(joints[1], b) - far(d, b)), joints };
  });
  return { pivots, joints: ways[ways[1].off < ways[0].off ? 1 : 0].joints, pen: at };
}

/** How far the pen goes in one step, as a part of the size asked for, and the largest angle. */
const STRIDE = 0.012;
const SWING = 0.05;
const MOST = 8000;
/**
 * The line may bend by about a quarter of a right angle in a step, and no more. Where the arms and the
 * plate come close to lying in one line, two ways to put the same parts together nearly meet. Whoever
 * steps across from one to the other goes on straight ahead, but with the slope turned about.
 */
const STRAIGHT = 0.9;

/**
 * Turns the machine until it is back. Its two angles go along a closed line, which is followed by its
 * direction and mended at every step. Where the first arm has to turn back, the line simply bends.
 */
export function run(machine: Machine, size: number, stride = STRIDE): Run {
  const hinge = new Hinge(machine);
  const turns: Kept = {
    first: [],
    plate: [],
    second: [],
    pen: [],
  };
  let [arm, plate, wound] = [0, 0, 0];
  let before: Point | null = null;
  let closed = false;
  hinge.look(0, 0);
  for (let n = 0; n < MOST && !closed && hinge.steep > 1e-12; n++) {
    const [x, y] = hinge.arm;
    if (before) wound += Math.atan2(before[0] * y - before[1] * x, before[0] * x + before[1] * y);
    before = [x, y];
    turns.first.push(arm);
    turns.plate.push(plate);
    turns.second.push(wound);
    turns.pen.push(...hinge.pen);
    const [alongArm, alongPlate, pace] = hinge.along();
    // Far from the table it may hurry.
    const away = Math.max(size, 0.5 * far(hinge.pen, machine.pen));
    let step = Math.min(SWING, (stride * away) / (Math.hypot(...pace) + 1e-12));
    for (; ; step /= 2) {
      const [a, p] = settle(hinge, arm + step * alongArm, plate + step * alongPlate);
      const [nextArm, nextPlate] = hinge.along();
      if (nextArm * alongArm + nextPlate * alongPlate > STRAIGHT && Math.abs(hinge.miss) < 1e-12) {
        [arm, plate] = [a, p];
        break;
      }
      if (step < 1e-9) return { ...kept(turns), closed: false };
    }
    closed = n > 3 && Math.hypot(rest(arm), rest(plate)) < 2 * step && passes(hinge, arm, plate);
    hinge.look(arm, plate);
  }
  return { ...kept(turns), closed };
}

type Kept = Record<"first" | "plate" | "second" | "pen", number[]>;
const kept = ({ first, plate, second, pen }: Kept) => ({
  first: Float64Array.from(first),
  plate: Float64Array.from(plate),
  second: Float64Array.from(second),
  pen: Float64Array.from(pen),
});

/** Gives the second arm its length again. */
function settle(hinge: Hinge, arm: number, plate: number): [arm: number, plate: number] {
  for (let round = 0; round < 6; round++) {
    hinge.look(arm, plate);
    if (!(hinge.steep > 1e-12) || Math.abs(hinge.miss) < 1e-15) break;
    const [a, p] = hinge.mend();
    arm += a;
    plate += p;
  }
  hinge.look(arm, plate);
  return [arm, plate];
}

/**
 * Whether the place where both angles are none lies on the step that ended here. From the end of the
 * step it goes along the line to where it is nearest to that place. It is there, or passes it by.
 */
function passes(hinge: Hinge, arm: number, plate: number) {
  for (let round = 0; round < 8; round++) {
    hinge.look(arm, plate);
    if (!(hinge.steep > 1e-12)) return false;
    const [alongArm, alongPlate] = hinge.along();
    const [a, p] = hinge.mend();
    const ahead = -(rest(arm) * alongArm + rest(plate) * alongPlate);
    arm += ahead * alongArm + a;
    plate += ahead * alongPlate + p;
  }
  return Math.hypot(rest(arm), rest(plate)) < 1e-6;
}

/** An angle without its full turns. */
const rest = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** Full turns that an angle has made in one run, either way. */
const turnsOf = (angle: Float64Array) => {
  const [a, b] = [angle[angle.length - 1], angle[angle.length - 2]];
  // The last step back to the beginning is not among the angles.
  return Math.round((a + (a - b) / 2) / (2 * Math.PI));
};

export type Kind = "crank" | "two cranks" | "rockers";
export interface Three {
  machine: Machine;
  /** Which of the three angles of the first machine turn this one's first arm, plate and second arm. */
  by: readonly [keyof Run, keyof Run, keyof Run];
}

/**
 * The two others that draw the same path, and how they turn with the first. Nothing of them has to
 * be followed: a part that is parallel to another turns with it.
 */
export function threeOf(machine: Machine): readonly [Three, Three, Three] {
  const {
    pivots: [a, b],
    joints: [c, d],
    pen: p,
  } = machine;
  // The third pivot stands to the first two as the pen stands to the ends of the plate.
  const [ex, ey] = [d[0] - c[0], d[1] - c[1]];
  const [qx, qy] = [p[0] - c[0], p[1] - c[1]];
  const square = ex * ex + ey * ey;
  const [along, across] = [(qx * ex + qy * ey) / square, (qy * ex - qx * ey) / square];
  const like = (from: Point, to: Point): Point => {
    const [x, y] = [to[0] - from[0], to[1] - from[1]];
    return [from[0] + along * x - across * y, from[1] + along * y + across * x];
  };
  const third = like(a, b);
  const e: Point = [a[0] + p[0] - c[0], a[1] + p[1] - c[1]];
  const h: Point = [b[0] + p[0] - d[0], b[1] + p[1] - d[1]];
  return [
    { machine, by: ["first", "plate", "second"] },
    {
      machine: { pivots: [a, third], joints: [e, like(e, p)], pen: p },
      by: ["plate", "first", "second"],
    },
    {
      machine: { pivots: [b, third], joints: [h, like(p, h)], pen: p },
      by: ["plate", "second", "first"],
    },
  ];
}

/** Where the ends of the arms and the pen are, at a moment of the run. */
export function poseOf({ machine, by }: Three, turns: Run, at: number) {
  const {
    pivots: [a, b],
    joints: [c, d],
    pen,
  } = machine;
  const angle = (k: 0 | 1 | 2) => between(turns[by[k]] as Float64Array, at);
  const left = turned(c, a, angle(0));
  const moved = turned(pen, c, angle(1));
  return {
    joints: [left, turned(d, b, angle(2))] as [Point, Point],
    pen: [moved[0] + left[0] - c[0], moved[1] + left[1] - c[1]] as Point,
  };
}

/** A value between two entries. */
export function between(values: Float64Array, at: number) {
  const k = Math.min(values.length - 1, Math.max(0, Math.floor(at)));
  const next = values[Math.min(values.length - 1, k + 1)];
  return values[k] + (at - k) * (next - values[k]);
}

/** Which arms of a machine can go all the way round. */
export function kindOf({ by }: Three, turns: Run): Kind {
  const round = [by[0], by[2]].filter((name) => turnsOf(turns[name] as Float64Array) !== 0);
  return round.length === 2 ? "two cranks" : round.length ? "crank" : "rockers";
}
