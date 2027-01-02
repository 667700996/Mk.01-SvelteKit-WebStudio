/**
 * A machine with one crank that writes a word. Two cams on one shaft move two arms, two rods join
 * the arms at a pen, and a third cam holds the paper up to it. This goes from the lines of the word
 * to the cams. What the finished cams write is for turn.ts to find out.
 */
import type { Point } from "../ground/planar";
import { extentOf, spaced, type Line } from "./lines";
import { armFor, machineOf, restOf, rollerAt, SIDES, type Machine, type Side } from "./linkage";
import { hurry, limitsOf, STEEP, stretches, type Pace } from "./pace";

/** How far above the word the pen comes to rest. */
const HOME = 9;
/** Points along the way of the pen, one for so many millimetres. */
const APART = 0.12;

/** The way of the pen through one turn, and whether it writes there. */
export interface Way {
  points: Point[];
  down: boolean[];
  /** The angle of the crank at every point, and at last how much of a turn all of it takes. */
  angles: Float64Array;
}
export const wholeOf = ({ angles }: Way) => angles[angles.length - 1];

/** One turn of the crank: from home through every line, the paper down in between, and back. */
function wayFor(machine: Machine, lines: Line[], home: Point, pace: Pace): Way | null {
  const points: Point[] = [];
  const down: boolean[] = [];
  const angles: number[] = [];
  let at = 0;
  const pause = liftOf(machine);
  const go = (line: Line, writes: boolean) => {
    for (const stretch of stretches(line)) {
      const even = spaced(stretch, APART);
      const limits = limitsOf(machine, even);
      if (!limits) return false;
      const own = pace(limits);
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
export const TURN = 2 * Math.PI;

/** The angle of the arms and the paper at every one of so many turns of the crank. */
interface Score {
  arms: [Float64Array, Float64Array];
  down: Uint8Array;
}
/** Reads a way at even turns of the crank. */
function scoreOf(machine: Machine, way: Way, count: number): Score {
  const arms = [new Float64Array(count), new Float64Array(count)] as Score["arms"];
  const down = new Uint8Array(count);
  const turns = SIDES.map((hand) => way.points.map((pen) => armFor(machine, hand, pen)!));
  const whole = wholeOf(way);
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

/** The outline a round cutter leaves when it goes where the roller has to be. Whatever the cutter
 * goes through is gone, so a cam cannot have more than this, even where it should. */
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
  /** The point in the middle of the lines, as they were given. */
  middle: Point;
  /** For the left arm, the right arm and the paper. */
  cams: [Cam, Cam, Cam];
}
/** The steps of a turn in which the cams are cut. */
const STEPS = 7200;
/** The smallest cams that have room for a shaft and its pins, and the largest that are tried. */
export const LEAST = 18;
export const MOST = 140;
/** Halvings between the two: the radius is then known to a twentieth of a millimetre. */
const TRIES = 12;

/** The lines on the paper, for somebody who sits across from the shaft: the drawing's y runs down, and
 * the machine's runs towards them. And back again, from what the pen wrote to the drawing. */
const placed = (machine: Machine, [u, v]: Point, lines: Line[]) => {
  const [x, y] = restOf(machine);
  return lines.map((line) => line.map(([a, b]): Point => [x - a + u, y + b - v]));
};
export const unplaced = ({ machine, middle: [u, v] }: Works, [x, y]: Point): Point => {
  const rest = restOf(machine);
  return [u + rest[0] - x, v + y - rest[1]];
};

/** Tries cams of different sizes. Every step tells how much of a turn the word takes with them, and
 * the first one is for the largest: if that is more than a turn, nothing comes of it. */
export function* build(
  lines: Line[],
  pace: Pace = hurry,
  most = MOST,
): Generator<{ radius: number; turn: number }, Works | null> {
  const all = lines.flat();
  if (!all.length) return null;
  const { middle, tall } = extentOf(all);
  const attempt = (radius: number) => {
    const machine = machineOf(radius);
    const [x, y] = restOf(machine);
    // The pen comes to rest where it hides nothing of the word.
    const way = wayFor(machine, placed(machine, middle, lines), [x, y - tall / 2 - HOME], pace);
    return way && { machine, radius, way };
  };
  let best = attempt(most);
  yield { radius: most, turn: best ? wholeOf(best.way) : Infinity };
  if (!best || wholeOf(best.way) > TURN) return null;
  let low = LEAST;
  for (let round = 1; round < TRIES; round++) {
    const now = attempt((low + best.radius) / 2);
    const turn = now ? wholeOf(now.way) : Infinity;
    yield { radius: (low + best.radius) / 2, turn };
    if (now && turn <= TURN) best = now;
    else low = (low + best.radius) / 2;
  }
  const { arms, down } = scoreOf(best.machine, best.way, STEPS);
  return {
    ...best,
    middle,
    cams: [
      armCam(best.machine, -1, arms[0]),
      armCam(best.machine, 1, arms[1]),
      liftCam(best.machine, down),
    ],
  };
}
