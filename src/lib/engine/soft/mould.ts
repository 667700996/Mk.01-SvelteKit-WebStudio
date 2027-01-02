/**
 * The mould for a letter, in two halves side by side with the hollow up: a block with the front
 * half of the letter taken out, and its mirror, which comes to lie on the first. It is open over
 * every end that the clamp will hold: there the gel is poured in.
 */
import { delaunay, inside, type Mesh, type Point } from "../ground/mesh";
import { type Face, type Spot, toStl } from "../stl";

/** So thick is the block around the letter and under it, and so far it goes on up into the clamp, in mm. */
const WALL = 8;
/** Between the two halves, in millimetres. */
const ASIDE = 10;

/** Every curved triangle as four flat ones, and every side of the rim as two. */
const FOURTHS = [
  [0, 3, 5],
  [3, 1, 4],
  [5, 4, 2],
  [3, 4, 5],
];

/** What is left of a block around the sides of a hollow, which has the hollow on its left. A side that
 * no triangle would keep to is halved until one does: `rims` has the points along every side. */
function cut(sides: readonly [Point, Point][], block: readonly Point[]) {
  const points = [...block];
  const known = new Map<string, number>();
  const number = (p: Point) => {
    const name = p.join();
    if (!known.has(name)) known.set(name, points.push(p) - 1);
    return known.get(name)!;
  };
  let rims = sides.map((side) => side.map(number));
  for (;;) {
    const all = delaunay(points);
    const drawn = new Set(all.flatMap(([a, b, c]) => [`${a},${b}`, `${b},${c}`, `${c},${a}`]));
    const before = points.length;
    rims = rims.map((line) =>
      line.flatMap((b, i) => {
        const a = line[i - 1];
        // On the edge of the block there is a triangle on one side only.
        if (!i || drawn.has(`${a},${b}`) || drawn.has(`${b},${a}`)) return [b];
        const [p, q] = [points[a], points[b]];
        return [number([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]), b];
      }),
    );
    if (points.length > before) continue;
    // From side to side until one is back where one began.
    const next = new Map(
      rims.flatMap((line) => line.slice(1).map((b, i) => [line[i], b] as const)),
    );
    const loops: Point[][] = [];
    for (const start of next.keys()) {
      const loop: Point[] = [];
      for (let p = start; next.has(p); ) {
        loop.push(points[p]);
        const after = next.get(p)!;
        next.delete(p);
        p = after;
      }
      loops.push(loop);
    }
    const triangles = all.filter((corners) => {
      const [x, y] = [0, 1].map((i) => corners.reduce((sum, p) => sum + points[p][i] / 3, 0));
      return !inside(loops, [x, y]);
    });
    return { points, rims, triangles };
  }
}

/** A flat face with corners and no dents, from its middle to all points along its edge. */
function fan(edge: readonly Spot[]): Face[] {
  const middle = [0, 1, 2].map((i) => {
    const all = edge.map((p) => p[i]);
    return (Math.min(...all) + Math.max(...all)) / 2;
  });
  return edge.map((p, i) => [[middle[0], middle[1], middle[2]], p, edge[(i + 1) % edge.length]]);
}

/**
 * `made`: the corners of a letter as it is to be cast, floor by floor from its middle to its front.
 * The cut between the two halves lies on z = 0, and the block below it.
 */
export function mouldFaces(
  { points: written, triangles, rim }: Mesh,
  made: Float64Array,
  floors: number,
) {
  const flat = written.length;
  /** What lies under a point of the letter, from the cut down to the front. */
  const under = (p: number) =>
    Array.from({ length: floors }, (_, floor): Spot => {
      const from = 3 * (floor * flat + p);
      return [made[from], made[from + 1], -made[from + 2]];
    });
  const [xs, ys, zs] = [0, 1, 2].map((i) =>
    Array.from({ length: flat * floors }, (_, p) => made[3 * p + i]),
  );
  const [left, right] = [Math.min(...xs) - WALL, Math.max(...xs) + WALL];
  const [low, high] = [Math.min(...ys) - WALL, Math.max(...ys) + WALL];
  const floor = -Math.max(...zs) - WALL;

  const faces: Face[] = [];
  const quad = (a: Spot, b: Spot, c: Spot, d: Spot) => faces.push([a, b, c], [a, c, d]);
  // What touches the gel. It looks into the hollow.
  for (const corners of triangles)
    for (const some of FOURTHS) {
      const [a, b, c] = some.map((i) => under(corners[i]).at(-1)!);
      faces.push([a, b, c]);
    }
  // At the top the hollow goes on, straight up and out of the block.
  const top = Math.max(...written.map(([, y]) => y));
  const isTop = (p: number) => written[p][1] > top - 1e-6;
  const raised = (column: readonly Spot[]) => column.map(([x, , z]): Spot => [x, high, z]);
  const halves = rim.flatMap(([a, middle, b]) => [
    [a, middle],
    [middle, b],
  ]);
  const walls: [Spot[], Spot[]][] = [];
  const mouths: [Spot[], Spot[]][] = [];
  const open = halves.filter((side) => side.every(isTop));
  for (const side of halves) {
    const [a, b] = side.map(under);
    if (!side.every(isTop)) {
      walls.push([a, b]);
      continue;
    }
    quad(a.at(-1)!, raised(a).at(-1)!, raised(b).at(-1)!, b.at(-1)!);
    mouths.push([raised(a), raised(b)]);
    // Where the mouth begins and ends it has a wall.
    if (!open.some(([, end]) => end === side[0])) walls.push([a, raised(a)]);
    if (!open.some(([start]) => start === side[1])) walls.push([raised(b), b]);
  }
  for (const [a, b] of walls)
    for (let k = 1; k + 1 < floors; k++) quad(a[k], b[k], b[k + 1], a[k + 1]);

  // The cut, from the rim of the hollow to the sides of the block.
  const block: Point[] = [
    [left, low],
    [right, low],
    [right, high],
    [left, high],
  ];
  const onCut = ([[x, y]]: readonly Spot[]): Point => [x, y];
  const {
    points,
    rims,
    triangles: around,
  } = cut(
    [...walls, ...mouths].map(([a, b]) => [onCut(a), onCut(b)] as [Point, Point]),
    block,
  );
  const up = ([x, y]: Point): Spot => [x, y, 0];
  for (const corners of around) {
    const [a, b, c] = corners.map((p) => up(points[p]));
    faces.push([a, b, c]);
  }
  // The uppermost row of the walls, which keeps to the cut.
  walls.forEach(([a, b], k) => {
    const line = rims[k].map((p) => up(points[p]));
    for (let i = 0; i + 1 < line.length; i++) faces.push([line[i], line[i + 1], b[1]]);
    faces.push([line[0], b[1], a[1]]);
  });

  // Three sides of the block and its back, and then the top with its mouths.
  const down = ([x, y]: Point): Spot => [x, y, floor];
  const [a, b, c, d] = block;
  quad(up(d), down(d), down(a), up(a));
  quad(up(a), down(a), down(b), up(b));
  quad(up(b), down(b), down(c), up(c));
  // A mouth runs from right to left, as the rim does.
  const wholes: Spot[][][] = [];
  for (const [from, to] of mouths.toSorted(([p], [q]) => q[0][0] - p[0][0])) {
    const before = wholes.at(-1);
    if (before?.at(-1)![0].join() === from[0].join()) before!.push(to);
    else wholes.push([from, to]);
  }
  let last: Spot[] = [up(c)];
  const back: Spot[] = [down(c)];
  for (const whole of wholes) {
    const [right, left] = [whole[0], whole.at(-1)!];
    const [r, l]: Spot[] = [right, left].map(([[x]]) => [x, high, floor]);
    // Beside it, and behind it.
    faces.push(...fan([...last, back.at(-1)!, r, ...right.toReversed()]));
    faces.push(...fan([...whole.map((column) => column.at(-1)!), l, r].toReversed()));
    last = left;
    back.push(r, l);
  }
  faces.push(...fan([...last, back.at(-1)!, down(d), up(d)]));
  faces.push(...fan([...back, down(d), down(a), down(b)].toReversed()));
  return faces;
}

/** The same solid in a mirror, to the right of itself. */
export function beside(faces: readonly Face[]): Face[] {
  const right = faces.flat().reduce((most, [x]) => Math.max(most, x), -Infinity);
  const there = ([x, y, z]: Spot): Spot => [2 * right + ASIDE - x, y, z];
  return faces.map(([a, b, c]) => [there(a), there(c), there(b)]);
}

export function mouldOf(mesh: Mesh, made: Float64Array, floors: number) {
  const front = mouldFaces(mesh, made, floors);
  return toStl([...front, ...beside(front)]);
}
