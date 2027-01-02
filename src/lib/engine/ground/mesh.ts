/**
 * Cuts a flat shape into triangles that are as good as all equal. Points are set along the outline
 * and on a lattice inside it, joined so that no triangle has another point in its circle (Delaunay,
 * 1934), and moved until they lie well. Round a notch they are small: there a pull is strongest.
 */
import { simplify } from "./outline";

export type Point = [number, number];

/** Twice the area of a triangle, above nought if it runs against the clock. */
export const twice = (a: Point, b: Point, c: Point) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** Whether d lies in the circle through a, b and c, which run against the clock. */
function rounds(a: Point, b: Point, c: Point, d: Point) {
  const [ax, ay, bx, by] = [a[0] - d[0], a[1] - d[1], b[0] - d[0], b[1] - d[1]];
  const [cx, cy] = [c[0] - d[0], c[1] - d[1]];
  return (
    (ax * ax + ay * ay) * (bx * cy - cx * by) -
      (bx * bx + by * by) * (ax * cy - cx * ay) +
      (cx * cx + cy * cy) * (ax * by - bx * ay) >
    0
  );
}

/** Three corners for each triangle, against the clock. One point comes after the other, and takes the
 * place of all triangles whose circle it lies in (Bowyer and Watson, 1981). */
export function delaunay(points: readonly Point[]): [number, number, number][] {
  const n = points.length;
  const reach = points.reduce((most, [x, y]) => Math.max(most, Math.abs(x), Math.abs(y)), 1);
  const far = 1e3 * reach;
  const all: Point[] = [...points, [-far, -far], [far, -far], [0, far]];
  interface Triangle {
    corners: [number, number, number];
    /** Across the side that lies opposite to each corner. */
    next: (Triangle | null)[];
    gone: boolean;
  }
  let last: Triangle = { corners: [n, n + 1, n + 2], next: [null, null, null], gone: false };
  const made = [last];
  for (let p = 0; p < n; p++) {
    const point = all[p];
    // Walk towards it, always across a side that it lies beyond.
    for (let walking = true; walking; ) {
      walking = false;
      for (let i = 0; i < 3; i++) {
        const [a, b] = [last.corners[(i + 1) % 3], last.corners[(i + 2) % 3]];
        const beyond = last.next[i];
        if (beyond && twice(all[a], all[b], point) < 0) {
          last = beyond;
          walking = true;
          break;
        }
      }
    }
    const hole = [last];
    last.gone = true;
    const rim: { a: number; b: number; out: Triangle | null }[] = [];
    for (let k = 0; k < hole.length; k++) {
      const { corners, next } = hole[k];
      next.forEach((out, i) => {
        if (out?.gone) return;
        const [x, y, z] = out?.corners ?? [0, 0, 0];
        if (out && rounds(all[x], all[y], all[z], point)) {
          out.gone = true;
          hole.push(out);
        } else rim.push({ a: corners[(i + 1) % 3], b: corners[(i + 2) % 3], out });
      });
    }
    const from = new Map<number, Triangle>();
    for (const { a, b, out } of rim) {
      const one: Triangle = { corners: [p, a, b], next: [out, null, null], gone: false };
      if (out) out.next[out.corners.findIndex((c) => c !== a && c !== b)] = one;
      from.set(a, one);
      made.push(one);
      last = one;
    }
    for (const one of from.values()) {
      const after = from.get(one.corners[2])!;
      one.next[1] = after;
      after.next[2] = one;
    }
  }
  return made.flatMap(({ corners, gone }) =>
    gone || corners.some((c) => c >= n) ? [] : [corners],
  );
}

/** Whether a point is inside of closed lines, by how often one crosses them on the way out. */
export function inside(loops: readonly Point[][], [x, y]: Point) {
  let odd = false;
  for (const loop of loops)
    for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
      const [[ax, ay], [bx, by]] = [loop[i], loop[j]];
      if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) odd = !odd;
    }
  return odd;
}

export function awayFrom([x, y]: Point, [ax, ay]: Point, [bx, by]: Point) {
  const [dx, dy] = [bx - ax, by - ay];
  const share = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
  const t = Math.min(1, Math.max(0, share));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

/** Puts the corners back that were cut off when the outline was traced: where a very short side lies
 * between two others, those two are led on to where they meet. */
function sharpened(line: Point[], short: number): Point[] {
  const n = line.length;
  const out: Point[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [0, 1, 2, 3].map((k) => line[(i + k) % n]);
    const [ux, uy, vx, vy] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]];
    const across = ux * vy - uy * vx;
    const t = ((c[0] - b[0]) * vy - (c[1] - b[1]) * vx) / across;
    const meet: Point = [b[0] + t * ux, b[1] + t * uy];
    const near = Math.hypot(b[0] - c[0], b[1] - c[1]) < short;
    if (n > 4 && near && Math.hypot(meet[0] - b[0], meet[1] - b[1]) < short) {
      const rest = line.filter((_, k) => k !== (i + 1) % n && k !== (i + 2) % n);
      // Where b was, in the order that is left.
      const at = (i + 1) % n === n - 1 ? 0 : (i + 1) % n;
      return sharpened([...rest.slice(0, at), meet, ...rest.slice(at)], short);
    }
    out.push(a);
  }
  return out;
}

/** An outline as it was meant, for triangles with sides of so many millimetres, and not as it was traced. */
export const meant = (outline: readonly Point[][], size: number) =>
  outline
    .map((loop) => sharpened(simplify(loop, size / 60), size / 16))
    .filter(({ length }) => length > 2);

/** Into how many parts a side is cut to find out how many steps it takes. */
const MARKS = 64;
/** How much smaller the triangles are where that is asked for, and how fast they grow from there. */
const FINER = 4;
const GROWTH = 0.5;

/** From here on a bend in an outline is a corner, and gets a point of its own. */
const CORNER = 0.6;

/** How far a closed line turns at each of its points, above nought if to the left. */
const turns = (line: readonly Point[]) =>
  line.map((p, i) => {
    const [a, b] = [line.at(i - 1)!, line[(i + 1) % line.length]];
    return Math.atan2(
      twice(a, p, b),
      (p[0] - a[0]) * (b[0] - p[0]) + (p[1] - a[1]) * (b[1] - p[1]),
    );
  });

/** Triangles in a round notch have sides of this share of how far it is led round. */
const STEPS = 3;
/** In so many steps a notch is led round. */
const BENDS = 10;
/** A closed line without its notches: where one was, the line leaves its way so far before it, and comes
 * back so far behind it. A mould needs that, or the gel would tear there when it is pulled out. */
function rounded(line: readonly Point[], far: number): Point[] {
  const bends = turns(line);
  const n = line.length;
  /** Where the line is that far on the way from a notch, and the points that it has passed by then. */
  const gone = (from: number, way: 1 | -1) => {
    let left = far;
    for (let k = 1; k < n; k++) {
      const [a, b] = [line[(from + way * (k - 1) + n * k) % n], line[(from + way * k + n * k) % n]];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // Another corner keeps the half of what lies between them.
      const corner = Math.abs(bends[(from + way * k + n * k) % n]) > CORNER;
      const share = Math.min(left / long, corner ? 0.5 : Infinity);
      if (share <= 1)
        return { at: [0, 1].map((i) => a[i] + share * (b[i] - a[i])) as Point, passed: k - 1 };
      left -= long;
    }
    return { at: line[from], passed: 0 };
  };
  const dropped = new Set<number>();
  const led = new Map<number, Point[]>();
  bends.forEach((bend, i) => {
    if (bend > -CORNER) return;
    const [before, after] = [gone(i, -1), gone(i, 1)];
    for (let k = 1; k <= before.passed; k++) dropped.add((i - k + n) % n);
    for (let k = 1; k <= after.passed; k++) dropped.add((i + k) % n);
    led.set(
      i,
      Array.from({ length: BENDS + 1 }, (_, k): Point => {
        const t = k / BENDS;
        const [x, y] = [0, 1].map(
          (c) => (1 - t) ** 2 * before.at[c] + 2 * t * (1 - t) * line[i][c] + t * t * after.at[c],
        );
        return [x, y];
      }),
    );
  });
  const way = line.flatMap((p, i) => led.get(i) ?? (dropped.has(i) ? [] : [p]));
  // Two notches side by side may share the place where the one ends and the other begins.
  return way.filter(([x, y], i) => Math.hypot(x - way.at(i - 1)![0], y - way.at(i - 1)![1]) > 1e-6);
}

/** What is nearer to a line than this lies on it. */
const ON = 1;
/** A closed line that has a point at the mark, if the mark lies on it. */
function threaded(line: readonly Point[], mark: Point): readonly Point[] {
  const away = line.map((p, i) => awayFrom(mark, p, line[(i + 1) % line.length]));
  const side = away.indexOf(Math.min(...away));
  if (away[side] > ON || line.some(([x, y]) => Math.hypot(x - mark[0], y - mark[1]) < ON / 2))
    return line;
  return line.toSpliced(side + 1, 0, mark);
}

/** Points along a closed line, as far apart as is asked for there, and one half way to the next. There
 * is one at every corner, and at every `mark` that lies on the line. */
function spaced(way: readonly Point[], sizeAt: (p: Point) => number, marks: readonly Point[]) {
  const line = marks.reduce(threaded, way);
  const n = line.length;
  const at = (i: number) => line[i % n];
  const corner = turns(line).map((bend) => Math.abs(bend) > CORNER);
  for (const [x, y] of marks) {
    const away = line.map(([a, b]) => Math.hypot(a - x, b - y));
    const nearest = away.indexOf(Math.min(...away));
    if (away[nearest] < ON) corner[nearest] = true;
  }
  let begin = corner.indexOf(true);
  if (begin < 0) {
    begin = 0;
    corner[0] = true;
  }
  const points: Point[] = [];
  const between: Point[] = [];
  for (let from = begin; from < begin + n; ) {
    let to = from + 1;
    while (!corner[to % n]) to += 1;
    const run = Array.from({ length: to - from + 1 }, (_, k) => at(from + k));
    const long = [0];
    for (let k = 1; k < run.length; k++)
      long.push(long[k - 1] + Math.hypot(run[k][0] - run[k - 1][0], run[k][1] - run[k - 1][1]));
    const total = long[run.length - 1];
    const along = (s: number): Point => {
      let k = 1;
      while (k < run.length - 1 && long[k] < s) k += 1;
      const t = (s - long[k - 1]) / (long[k] - long[k - 1] || 1);
      const [[ax, ay], [bx, by]] = [run[k - 1], run[k]];
      return [ax + t * (bx - ax), ay + t * (by - ay)];
    };
    // How many steps of the size that is asked for it takes to get to each mark.
    const taken = [0];
    for (let k = 1; k <= MARKS; k++)
      taken.push(taken[k - 1] + total / MARKS / sizeAt(along((total * (k - 0.5)) / MARKS)));
    // A ring that has no corner needs three.
    const steps = Math.max(to - from === n ? 3 : 1, Math.round(taken[MARKS]));
    let k = 1;
    const after = (step: number) => {
      const wanted = (taken[MARKS] * step) / steps;
      while (k < MARKS && taken[k] < wanted) k += 1;
      const share = (wanted - taken[k - 1]) / (taken[k] - taken[k - 1]);
      return (total * (k - 1 + share)) / MARKS;
    };
    for (let step = 0; step < steps; step++) {
      const [here, next] = [after(step), after(step + 1)];
      points.push(along(here));
      between.push(along((here + next) / 2));
      k = 1;
    }
    from = to;
  }
  return { points, between };
}

export interface Mesh {
  /** The corners of the triangles, and after them a point in the middle of every side. */
  points: Point[];
  /** Corners a, b, c against the clock, and the middles of ab, bc and ca. */
  triangles: [number, number, number, number, number, number][];
  /** Sides on the outline, with the shape on their left: from, middle, to. */
  rim: [number, number, number][];
}

/** A triangle that fills a corner has two sides on the rim, and only one neighbour to bend with.
 * The pair is joined the other way where it can be; else it is cut into three. */
function split(triangles: [number, number, number][], points: Point[]) {
  const sides = new Map<string, number>();
  triangles.forEach(([a, b, c], k) => {
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ])
      sides.set(`${p},${q}`, k);
  });
  const all = [...triangles];
  const ears: number[] = [];
  const moved = new Set<number>();
  all.forEach((corners, k) => {
    const open = [0, 1, 2].filter((i) => sides.has(`${corners[(i + 1) % 3]},${corners[i]}`));
    if (open.length !== 1 || moved.has(k)) return;
    const [a, c, b] = [0, 1, 2].map((i) => corners[(open[0] + i) % 3]);
    const other = sides.get(`${c},${a}`)!;
    const d = all[other].find((p) => p !== a && p !== c)!;
    const flat = 0.3 * Math.hypot(points[a][0] - points[c][0], points[a][1] - points[c][1]) ** 2;
    const narrow = Math.min(
      twice(points[b], points[a], points[d]),
      twice(points[b], points[d], points[c]),
    );
    // It may be that the other one lies on the rim too, or has gone to another corner.
    const inner = all[other].every((p, i, { [(i + 1) % 3]: q }) => sides.has(`${q},${p}`));
    if (!inner || moved.has(other) || narrow < flat) {
      ears.push(k);
      return;
    }
    all[k] = [b, a, d];
    all[other] = [b, d, c];
    moved.add(k).add(other);
  });
  for (const k of ears) {
    const [a, b, c] = all[k];
    const middle = [0, 1].map((i) => (points[a][i] + points[b][i] + points[c][i]) / 3);
    const p = points.push([middle[0], middle[1]]) - 1;
    all[k] = [a, b, p];
    all.push([b, c, p], [c, a, p]);
  }
  return all;
}

/** Which middle of a side is farthest from where it would be if the side were straight. */
const bulging = (six: Mesh["triangles"][number], points: readonly Point[]) => {
  const off = [0, 1, 2].map((i) => {
    const [[ax, ay], [x, y], [bx, by]] = [six[i], six[i + 3], six[(i + 1) % 3]].map(
      (p) => points[p],
    );
    return Math.hypot(x - (ax + bx) / 2, y - (ay + by) / 2);
  });
  return six[3 + off.indexOf(Math.max(...off))];
};
/** Whether a triangle with curved sides is turned over at any of its corners. */
const folded = (six: Mesh["triangles"][number], points: readonly Point[]) =>
  [0, 1, 2].some((i) => {
    // At a corner the sides leave towards a point as far beyond their middles as those are beyond it.
    const [p, next, last] = [six[i], six[(i + 1) % 3], six[(i + 2) % 3]].map((q) => points[q]);
    const [to, from] = [six[3 + i], six[3 + ((i + 2) % 3)]].map((q) => points[q]);
    const leaves = (middle: Point, end: Point): Point => [
      4 * middle[0] - 2 * p[0] - end[0],
      4 * middle[1] - 2 * p[1] - end[1],
    ];
    return twice(p, leaves(to, next), leaves(from, last)) <= 0;
  });

const ROUNDS = 12;

/** Triangles with sides of about `size` for the inside of an outline, which has the shape on its
 * left. The middles of the sides at the rim lie on the outline, so a round shape stays round.
 * Nothing if the shape is too thin for this size. `near`: where, besides in a notch, the triangles
 * are to be small. `round`: so far on both sides of a notch it is led round, as a sharp one has no
 * greatest pull. */
export function meshed(
  outline: readonly Point[][],
  size: number,
  near: readonly Point[] = [],
  round = 0,
  tries = 5,
): Mesh | null {
  const written = meant(outline, size);
  const notches = written.flatMap((loop) => {
    const bends = turns(loop);
    return loop.filter((_, i) => bends[i] < -CORNER);
  });
  const loops = round ? written.map((loop) => rounded(loop, round)) : written;
  const inNotch = round ? round / STEPS : size / FINER;
  const sharp = [
    ...near.map((p) => [p, size / FINER] as const),
    ...notches.map((p) => [p, inNotch] as const),
  ];
  const sizeAt = ([x, y]: Point) =>
    sharp.reduce(
      (least, [[a, b], small]) => Math.min(least, small + GROWTH * Math.hypot(x - a, y - b)),
      size,
    );
  const edges = loops.map((loop) => spaced(loop, sizeAt, near));
  const points = edges.flatMap(({ points: some }) => some);
  const fixed = points.length;
  const rings = edges.map(({ points: some }) => some);
  const ring = loops.flatMap((loop) =>
    loop.map((p, i) => [p, loop[(i + 1) % loop.length]] as const),
  );
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  const [left, low] = [Math.min(...xs), Math.min(...ys)];
  // First a wide lattice, then closer ones for what it has left open.
  for (let step = size; step >= Math.min(size / FINER, inNotch); step /= 2) {
    const row = (step * Math.sqrt(3)) / 2;
    for (let j = 0; low + j * row < Math.max(...ys); j++)
      for (let i = 0; left + i * step < Math.max(...xs); i++) {
        // A hair off the lattice, or four of them would lie on one circle.
        const wild = Math.sin(12.9898 * i + 78.233 * j) * 1e-3 * step;
        const p: Point = [left + (i + (j % 2) / 2) * step + wild, low + j * row - wild];
        const room = sizeAt(p);
        if (room > 1.5 * step || !inside(loops, p)) continue;
        if (ring.some(([a, b]) => awayFrom(p, a, b) < 0.6 * room)) continue;
        if (points.every(([x, y], k) => k < fixed || Math.hypot(p[0] - x, p[1] - y) > 0.8 * room))
          points.push(p);
      }
  }

  const kept = () =>
    delaunay(points).filter(([a, b, c]) =>
      inside(rings, [
        (points[a][0] + points[b][0] + points[c][0]) / 3,
        (points[a][1] + points[b][1] + points[c][1]) / 3,
      ]),
    );
  let triangles = kept();
  for (let round = 0; round < ROUNDS; round++) {
    const sum = points.map(() => [0, 0, 0]);
    for (const corners of triangles)
      for (const c of corners)
        for (const other of corners) {
          if (other === c) continue;
          sum[c][0] += points[other][0];
          sum[c][1] += points[other][1];
          sum[c][2] += 1;
        }
    for (let i = fixed; i < points.length; i++)
      if (sum[i][2]) points[i] = [sum[i][0] / sum[i][2], sum[i][1] / sum[i][2]];
    triangles = kept();
  }

  triangles = split(triangles, points);

  // What is on the rim has one side only, and it has to be the whole outline.
  const middles = new Map<string, number>();
  let first = 0;
  const rim: Mesh["rim"] = [];
  const wanted = new Map<string, Point>();
  for (const { points: some, between } of edges) {
    some.forEach((_, i) =>
      wanted.set(`${first + i},${first + ((i + 1) % some.length)}`, between[i]),
    );
    first += some.length;
  }
  const middle = (a: number, b: number) => {
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    let found = middles.get(key);
    if (found === undefined) {
      const onRim = wanted.get(`${a},${b}`) ?? wanted.get(`${b},${a}`);
      found =
        points.push(
          onRim ?? [(points[a][0] + points[b][0]) / 2, (points[a][1] + points[b][1]) / 2],
        ) - 1;
      middles.set(key, found);
      if (onRim) {
        rim.push([a, found, b]);
        wanted.delete(`${a},${b}`);
        wanted.delete(`${b},${a}`);
      }
    }
    return found;
  };
  const whole = triangles.map(([a, b, c]): Mesh["triangles"][number] => [
    a,
    b,
    c,
    middle(a, b),
    middle(b, c),
    middle(c, a),
  ]);
  // Another side runs too close by for triangles as large as that, or the rim is too round for them.
  const closer = [
    ...wanted.values(),
    ...whole.filter((six) => folded(six, points)).map((six) => points[bulging(six, points)]),
  ];
  if (!closer.length) return { points, triangles: whole, rim };
  return tries ? meshed(outline, size, [...near, ...closer], round, tries - 1) : null;
}
