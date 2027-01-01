/**
 * What lines on a sheet cut it into: the points where they meet, the pieces of line between those,
 * and the faces around which the pieces run.
 *
 * The caller sees to it that lines cross only at the ends of one of them.
 */
export type Point = readonly [x: number, y: number];

export interface Line<Kind> {
  from: Point;
  to: Point;
  kind: Kind;
}
export interface Edge<Kind> {
  from: number;
  to: number;
  kind: Kind;
  /** The line it is a piece of, by its number. */
  line: number;
  /** The faces on its left and on its right. */
  left: number;
  right: number;
}
export interface Plan<Kind> {
  points: Point[];
  edges: Edge<Kind>[];
  /** The corners of each face, anticlockwise. The face around everything comes first. */
  faces: number[][];
  /** The edges at each point, anticlockwise. */
  around: number[][];
}

/** Points nearer than this are one, if nothing else is said. */
const NEAR = 1e-5;

/** Gives every point a number, and the same one to points that are the same. */
function counter(near: number) {
  const points: Point[] = [];
  const cells = new Map<string, number[]>();
  return {
    points,
    numberOf(point: Point) {
      const [cx, cy] = point.map((v) => Math.round(v * 64));
      for (let x = cx - 1; x <= cx + 1; x++)
        for (let y = cy - 1; y <= cy + 1; y++)
          for (const n of cells.get(`${x},${y}`) ?? [])
            if (Math.hypot(points[n][0] - point[0], points[n][1] - point[1]) < near) return n;
      const key = `${cx},${cy}`;
      cells.set(key, [...(cells.get(key) ?? []), points.length]);
      return points.push(point) - 1;
    },
  };
}

/** Where two lines lie on each other, the kind that `rank` names later is kept. */
export function plan<Kind>(
  lines: readonly Line<Kind>[],
  rank: readonly Kind[],
  near = NEAR,
): Plan<Kind> {
  const { points, numberOf } = counter(near);
  const ends = lines.map(({ from, to }) => [numberOf(from), numberOf(to)]);

  const found = new Map<number, { from: number; to: number; kind: Kind; line: number }>();
  ends.forEach(([a, b], i) => {
    if (a === b) return;
    const [[x, y], [u, v]] = [points[a], points[b]];
    const length = Math.hypot(u - x, v - y);
    const [dx, dy] = [(u - x) / length, (v - y) / length];
    const on: [number, number][] = [];
    points.forEach(([px, py], n) => {
      const along = (px - x) * dx + (py - y) * dy;
      const beside = (px - x) * dy - (py - y) * dx;
      if (Math.abs(beside) < near && along > -near && along < length + near) on.push([along, n]);
    });
    on.sort((p, q) => p[0] - q[0]);
    const { kind } = lines[i];
    for (let k = 1; k < on.length; k++) {
      const [from, to] = [on[k - 1][1], on[k][1]].sort((p, q) => p - q);
      const key = from * 2 ** 26 + to;
      const old = found.get(key);
      if (!old || rank.indexOf(kind) > rank.indexOf(old.kind))
        found.set(key, { from, to, kind, line: i });
    }
  });
  const pieces = [...found.values()];

  // Every piece is walked both ways, 2i from its first point and 2i + 1 back. With a face on the
  // left, the way goes on along the next piece clockwise.
  const tail = (way: number) => (way & 1 ? pieces[way >> 1].to : pieces[way >> 1].from);
  const ways: number[][] = points.map(() => []);
  for (let way = 0; way < 2 * pieces.length; way++) ways[tail(way)].push(way);
  const onwards = new Int32Array(2 * pieces.length);
  ways.forEach((list, n) => {
    const [x, y] = points[n];
    const angle = (way: number) => {
      const [u, v] = points[tail(way ^ 1)];
      return Math.atan2(v - y, u - x);
    };
    const angles = new Map(list.map((way) => [way, angle(way)]));
    list.sort((p, q) => angles.get(p)! - angles.get(q)!);
    list.forEach((way, k) => (onwards[way ^ 1] = list.at(k - 1)!));
  });

  const faceOf = new Int32Array(2 * pieces.length).fill(-1);
  const faces: number[][] = [];
  for (let first = 0; first < onwards.length; first++) {
    if (faceOf[first] >= 0) continue;
    const corners: number[] = [];
    for (let way = first; faceOf[way] < 0; way = onwards[way]) {
      faceOf[way] = faces.length;
      corners.push(tail(way));
    }
    faces.push(corners);
  }
  // Around everything the way goes clockwise.
  const area = (corners: number[]) =>
    corners.reduce((sum, a, k) => {
      const [p, q] = [points[a], points[corners[(k + 1) % corners.length]]];
      return sum + p[0] * q[1] - p[1] * q[0];
    }, 0);
  const areas = faces.map(area);
  const outside = areas.indexOf(Math.min(...areas));
  const renamed = (face: number) => (face === outside ? 0 : face < outside ? face + 1 : face);
  return {
    points,
    edges: pieces.map((piece, i) => ({
      ...piece,
      left: renamed(faceOf[2 * i]),
      right: renamed(faceOf[2 * i + 1]),
    })),
    faces: [faces[outside], ...faces.filter((_, face) => face !== outside)],
    around: ways.map((list) => list.map((way) => way >> 1)),
  };
}
