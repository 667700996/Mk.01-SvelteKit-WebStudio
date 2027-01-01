/**
 * What a machine is good for, found out by running it. That its pen meets all nine points is how it
 * was found. Whether it does so in one go is another matter: many machines have to be taken apart
 * half way and put together the other way round, and many more meet the points in the wrong order.
 */
import type { Point } from "../ground/planar";
import { between, far, Hinge, type Machine, type Run } from "./machine";

/** Nearer than this, as a part of the size of the nine points, the pen is on the point. */
const ON = 1e-4;

export interface Visits {
  /** For each point the moments of the run at which the pen is there. */
  at: number[][];
  /** How far the pen stays away from each point at least. */
  off: number[];
}

/**
 * Goes through the run and, wherever the pen passes near a point, looks between the steps. The line
 * between two steps is a little off the path, so the machine itself is asked for the last digits.
 */
export function visits(
  machine: Machine,
  turns: Run,
  points: readonly Point[],
  size: number,
): Visits {
  const { pen } = turns;
  const steps = pen.length / 2;
  const at: number[][] = points.map(() => []);
  const off = points.map(() => Infinity);
  const near = 0.03 * size;
  const exact = finder(machine, turns);
  points.forEach(([x, y], k) => {
    for (let i = 0; i < steps; i++) {
      const j = (i + 1) % steps;
      if (!j && !turns.closed) continue;
      const [ux, uy] = [pen[2 * i], pen[2 * i + 1]];
      const [vx, vy] = [pen[2 * j] - ux, pen[2 * j + 1] - uy];
      const square = vx * vx + vy * vy;
      const share = square ? ((x - ux) * vx + (y - uy) * vy) / square : 0;
      if (share < -0.01 || share > 1.01) continue;
      const rough = Math.hypot(ux + share * vx - x, uy + share * vy - y);
      // Far out the steps are long, and so is what the line between them may be off.
      if (rough > near + 0.05 * Math.sqrt(square)) continue;
      const moment = i + Math.min(1, Math.max(0, share));
      const away = exact(moment, [x, y]);
      off[k] = Math.min(off[k], away);
      const before = at[k][at[k].length - 1] ?? -1;
      if (away < ON * size && moment - before > 0.5) at[k].push(moment);
    }
  });
  return { at, off };
}

/** How far the pen stays away from a point, near a moment of the run. */
function finder(machine: Machine, turns: Run) {
  const hinge = new Hinge(machine);
  return (from: number, [x, y]: Point) => {
    let [arm, plate] = [between(turns.first, from), between(turns.plate, from)];
    for (let round = 0; round < 12; round++) {
      hinge.look(arm, plate);
      if (!(hinge.steep > 1e-12)) break;
      const [alongArm, alongPlate, [vx, vy]] = hinge.along();
      const ahead = (x - hinge.pen[0]) * vx + (y - hinge.pen[1]) * vy;
      const step = Math.min(0.2, Math.max(-0.2, ahead / (vx * vx + vy * vy || 1)));
      const [a, p] = hinge.mend();
      arm += step * alongArm + a;
      plate += step * alongPlate + p;
      if (Math.abs(step) + Math.hypot(a, p) < 1e-15) break;
    }
    return far(hinge.pen, [x, y]);
  };
}

/**
 * Whether the run passes the points one after the other, forwards or backwards, and is through before
 * it begins again. A path may cross a point more than once, and then any time will do.
 */
export function inOrder({ at }: Visits, steps: number): boolean {
  const through = (way: readonly number[][]) =>
    way[0].some((start) => {
      let now = start;
      for (const moments of way.slice(1)) {
        const waits = moments.map((moment) => (moment - now + steps) % steps).filter((w) => w > 0);
        if (!waits.length) return false;
        now += Math.min(...waits);
      }
      return now - start < steps;
    });
  if (at.some((moments) => !moments.length)) return false;
  return through(at) || through([at[0], ...at.slice(1).reverse()]);
}
