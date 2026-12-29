/**
 * "Can one hear the shape of a drum?" (Kac, 1966). No: Gordon, Webb and
 * Wolpert (1992) found two drums of different shapes with the same pitches,
 * every one of them. Both are seven copies of one triangle, each unfolded over
 * an edge of the last. The recipes below differ only in the order of the edges.
 */
export type Point = readonly [number, number];
type Triangle = [Point, Point, Point];

/** Half a square. Any triangle would do, as long as the copies do not overlap. */
const TILE: Triangle = [
  [0, 0],
  [1, 0],
  [0, 1],
];

/**
 * How to unfold six more tiles from the first: [which one so far, over which of
 * its edges]. Both come from the symmetries of the Fano plane, one from how
 * they move its seven points, the other its seven lines (Buser, Conway, Doyle
 * and Semmler, 1994), and that is why a mode of either, cut up and added along
 * the lines, is a mode of the other.
 */
const RECIPES = [
  [
    [0, 0],
    [0, 2],
    [1, 1],
    [2, 1],
    [3, 0],
    [3, 2],
  ],
  [
    [0, 2],
    [1, 0],
    [1, 1],
    [2, 1],
    [4, 2],
    [5, 0],
  ],
];

/** Edge e is the one opposite corner e: mirroring over it moves that corner alone. */
function unfold(triangle: Triangle, edge: number): Triangle {
  const [p, q] = [triangle[(edge + 1) % 3], triangle[(edge + 2) % 3]];
  const c = triangle[edge];
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
  const t = ((c[0] - p[0]) * dx + (c[1] - p[1]) * dy) / (dx * dx + dy * dy);
  const mirrored = [...triangle] as Triangle;
  mirrored[edge] = [2 * (p[0] + t * dx) - c[0], 2 * (p[1] + t * dy) - c[1]];
  return mirrored;
}

/** Walks the edges that belong to one triangle only. */
function outline(triangles: Triangle[]): Point[] {
  const key = ([x, y]: Point) => `${Math.round(x * 1e6)},${Math.round(y * 1e6)}`;
  const edges = new Map<string, [Point, Point]>();
  for (const t of triangles)
    for (let e = 0; e < 3; e++) {
      const [a, b] = [t[e], t[(e + 1) % 3]];
      const name = [key(a), key(b)].sort().join(" ");
      if (!edges.delete(name)) edges.set(name, [a, b]);
    }
  const left = [...edges.values()];
  const path: Point[] = [left[0][0]];
  let end = left.shift()![1];
  while (left.length) {
    path.push(end);
    const i = left.findIndex(([a, b]) => key(a) === key(end) || key(b) === key(end));
    const [[a, b]] = left.splice(i, 1);
    end = key(a) === key(end) ? b : a;
  }
  return path;
}

export const twins = RECIPES.map((recipe) => {
  const tiles = [TILE];
  for (const [from, edge] of recipe) tiles.push(unfold(tiles[from], edge));
  return outline(tiles);
}) as [Point[], Point[]];

/** Distance to a polygon's outline, positive inside. */
export function polygonLevel(points: readonly Point[]) {
  return (x: number, y: number) => {
    let nearest = Infinity;
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [ax, ay] = points[j];
      const [bx, by] = points[i];
      const [dx, dy] = [bx - ax, by - ay];
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      nearest = Math.min(nearest, Math.hypot(x - ax - t * dx, y - ay - t * dy));
      if (ay > y !== by > y && x < ax + ((y - ay) / dy) * dx) inside = !inside;
    }
    return inside ? nearest : -nearest;
  };
}
