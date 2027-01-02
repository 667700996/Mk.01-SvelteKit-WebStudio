/**
 * Where the number of each point stands. It is printed on the paper, so a bar that passes over it
 * hides it. It takes the side of its point that the machine leaves free for most of its run, and
 * where neither the path nor another point is in its way.
 */
import type { Point } from "../ground/planar";
import { HALF, toBar } from "./build";
import { far } from "./machine";
import type { Cover } from "./play";

const SIDES = 16;
/** What it costs to stand on the path or on another point, where to be hidden all the time costs one. */
const ON_PATH = 0.5;
const ON_POINT = 1;
/** And what is saved by standing on the side that the other points leave free. */
const OUTWARDS = 0.1;
/** A number that is this near to its side, as a part of the way from its point, has arrived. */
const ARRIVED = 0.02;

export interface Setting {
  /** Millimetres from a point to the middle of its number, and from there to the number's edge. */
  away: number;
  size: number;
  /** How far over the paper something one millimetre high is seen from where it is. */
  lean: Point;
  covers: readonly Cover[];
  /** The path of the pen, x and y by turns. */
  path: ArrayLike<number>;
}

/** Away from the other points, and from the nearest of them most of all. */
function outwards(points: readonly Point[], i: number): Point {
  let [x, y] = [0, 0];
  points.forEach((other, k) => {
    if (k === i) return;
    const near = far(points[i], other) ** 3 || 1;
    x += (points[i][0] - other[0]) / near;
    y += (points[i][1] - other[1]) / near;
  });
  const long = Math.hypot(x, y) || 1;
  return [x / long, y / long];
}

/** For each point, the way to its number, as long as one. */
export function besides(points: readonly Point[], setting: Setting): Point[] {
  const { away, size, lean, covers, path } = setting;
  const looks = new Set(covers.map(({ look }) => look)).size || 1;
  return points.map(([x, y], i) => {
    const out = outwards(points, i);
    const costOf = ([u, v]: Point) => {
      const at: Point = [x + away * u, y + away * v];
      const hidden = new Set<number>();
      for (const { ends, high, look } of covers) {
        const under: Point = [at[0] + high * lean[0], at[1] + high * lean[1]];
        if (!hidden.has(look) && toBar(under, ...ends) < HALF + size) hidden.add(look);
      }
      let cost = hidden.size / looks - OUTWARDS * (u * out[0] + v * out[1]);
      for (let k = 0; k < path.length; k += 2)
        if (far(at, [path[k], path[k + 1]]) < size) {
          cost += ON_PATH;
          break;
        }
      if (points.some((other, k) => k !== i && far(at, other) < 1.5 * size)) cost += ON_POINT;
      return cost;
    };
    const sides = Array.from({ length: SIDES }, (_, k): Point => {
      const angle = Math.atan2(out[1], out[0]) + (2 * Math.PI * k) / SIDES;
      return [Math.cos(angle), Math.sin(angle)];
    });
    const costs = sides.map(costOf);
    return sides[costs.indexOf(Math.min(...costs))];
  });
}

/** Keeps the numbers beside their points, and lets them go over to another side without a jump. */
export function createPlaces() {
  let ways: Point[] = [];
  let goals: Point[] = [];
  let settled: readonly unknown[] = [];
  return {
    /** Where the numbers are now, so many millimetres from their points. Their sides are found anew when
     * one of the things in `from` is another one, and they go this part of the way there. */
    at(
      points: readonly Point[],
      away: number,
      part: number,
      from: readonly unknown[],
      settingOf: () => Setting,
    ) {
      if (points.length !== goals.length || from.some((v, i) => v !== settled[i])) {
        settled = from;
        goals = besides(points, settingOf());
      }
      ways = goals.map((goal, i) => {
        const [u, v] = ways[i] ?? goal;
        const way: Point = [u + part * (goal[0] - u), v + part * (goal[1] - v)];
        return far(way, goal) < ARRIVED ? goal : way;
      });
      return {
        spots: points.map(([x, y], i): Point => [x + away * ways[i][0], y + away * ways[i][1]]),
        going: ways.some((way, i) => way !== goals[i]),
      };
    },
  };
}
