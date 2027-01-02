/** Nine points as the address of the page holds them: -58_-20*-30_-19*… */
import type { Point } from "$lib/engine/ground/planar";
import { CLOSE, EDGE } from "$lib/engine/linkage/judge";
import { far } from "$lib/engine/linkage/machine";
import { POINTS } from "$lib/engine/linkage/points";

export const same = (a: readonly Point[], b: readonly Point[]) =>
  a.every(([x, y], i) => x === b[i][0] && y === b[i][1]);

export const written = (points: readonly Point[]) =>
  points.map((point) => point.join("_")).join("*");

/** The points that an address holds, or nothing if it holds none that can be used. */
export function readFrom(said: string): Point[] | null {
  const points = said.split("*").map((point) => point.split("_").map(Number));
  const good =
    points.length === POINTS &&
    points.every(
      (point, i) =>
        point.length === 2 &&
        point.every((v, k) => Math.abs(v) <= EDGE[k]) &&
        points
          .slice(0, i)
          .every((other) => far(point as [number, number], other as [number, number]) >= CLOSE),
    );
  return good ? (points as unknown as Point[]) : null;
}
