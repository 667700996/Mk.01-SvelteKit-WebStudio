/** Flat shapes with round ends, as outlines: what a workshop cuts from a plate. */
import type { Point } from "./planar";

/** From one angle to the other about a middle, in steps that no eye can see. */
export const arc = ([x, y]: Point, radius: number, from: number, to: number): Point[] => {
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 0.2));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [x + radius * Math.cos(a), y + radius * Math.sin(a)];
  });
};
export const disc = (at: Point, radius: number): Point[] =>
  arc(at, radius, 0, 2 * Math.PI).slice(1);

/** A bar with round ends. */
export function bar(a: Point, b: Point, half: number): Point[] {
  const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [
    ...arc(b, half, way - Math.PI / 2, way + Math.PI / 2),
    ...arc(a, half, way + Math.PI / 2, way + (3 * Math.PI) / 2),
  ];
}

/** Four corners. */
export const block = (left: number, low: number, right: number, high: number): Point[] => [
  [left, low],
  [right, low],
  [right, high],
  [left, high],
];

/** Several round places under one skin: a plate with room around each of them. */
export function skin(places: readonly Point[], half: number): Point[] {
  const all = places.flatMap((place) => disc(place, half));
  const sorted = [...all].sort(([a, b], [c, d]) => a - c || b - d);
  const edge = (points: readonly Point[]) => {
    const out: Point[] = [];
    for (const [x, y] of points) {
      for (;;) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if (!b || !a || (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > 1e-9) break;
        out.pop();
      }
      out.push([x, y]);
    }
    return out.slice(0, -1);
  };
  return [...edge(sorted), ...edge(sorted.reverse())];
}
