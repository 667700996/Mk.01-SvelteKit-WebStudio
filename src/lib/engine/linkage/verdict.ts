/**
 * What a machine is good for, found out by running it. Many have to be taken apart half way and put
 * together the other way round, and many more meet the points in the wrong order.
 */
import type { Point } from "../ground/planar";
import { between, far, Hinge, type Machine, type Run } from "./machine";

/** Nearer than this, as a part of the size of the nine points, the pen is on the point. */
const ON = 1e-4;
/** And this is near enough to look more closely. */
const NEAR = 0.03;

interface Visits {
  /** For each point the moments of the run at which the pen is there. */
  at: number[][];
  /** How far the pen stays away from each point at least. */
  off: number[];
}

/** Goes through the run and, wherever the pen comes nearest to a point for a while, looks between
 * the steps. The line there is a little off the path, so the machine has the last word. */
export function visits(
  machine: Machine,
  turns: Run,
  points: readonly Point[],
  size: number,
): Visits {
  const { pen } = turns;
  const steps = pen.length / 2;
  const lines = turns.closed ? steps : steps - 1;
  const at: number[][] = points.map(() => []);
  const off = points.map(() => Infinity);
  const exact = finder(machine, turns);
  /** For each line between two steps: how far it stays away from the point, and where it is nearest. */
  const [rough, moments, long] = Array.from({ length: 3 }, () => new Float64Array(lines));
  for (let i = 0; i < lines; i++) {
    const j = (i + 1) % steps;
    long[i] = Math.hypot(pen[2 * j] - pen[2 * i], pen[2 * j + 1] - pen[2 * i + 1]);
  }
  points.forEach(([x, y], k) => {
    for (let i = 0; i < lines; i++) {
      const j = (i + 1) % steps;
      const [ux, uy] = [pen[2 * i] - x, pen[2 * i + 1] - y];
      const [vx, vy] = [pen[2 * j] - x - ux, pen[2 * j + 1] - y - uy];
      const share = Math.min(1, Math.max(0, -(ux * vx + uy * vy) / (long[i] * long[i] || 1)));
      rough[i] = Math.hypot(ux + share * vx, uy + share * vy);
      moments[i] = i + share;
    }
    const beside = (i: number) => rough[turns.closed ? (i + lines) % lines : i] ?? Infinity;
    for (let i = 0; i < lines; i++) {
      // Far out the steps are long, and so is what the line between them may be off.
      if (rough[i] > NEAR * size + 0.05 * long[i]) continue;
      if (rough[i] > beside(i - 1) || rough[i] > beside(i + 1)) continue;
      const away = exact(moments[i], [x, y]);
      off[k] = Math.min(off[k], away);
      const before = at[k][at[k].length - 1] ?? -1;
      if (away < ON * size && moments[i] - before > 0.5) at[k].push(moments[i]);
    }
    // The end of a closed run is its beginning.
    const all = at[k];
    if (turns.closed && all.length > 1 && all[0] + lines - all[all.length - 1] <= 0.5) all.pop();
  });
  return { at, off };
}

/** How far the pen stays away from a point, near a moment of the run. */
function finder(machine: Machine, turns: Run) {
  const hinge = new Hinge(machine);
  return (from: number, [x, y]: Point) => {
    let [arm, plate] = [turns.first, turns.plate].map((angles) =>
      between(angles, from, turns.closed),
    );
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

/** Whether the run passes the points one after the other, forwards or backwards, and is through before
 * it begins again. A path may cross a point more than once, and then any time will do. */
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
