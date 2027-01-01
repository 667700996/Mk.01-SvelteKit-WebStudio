/**
 * The other way to fold an outline onto one line, which never fails: with disks instead of a skeleton
 * (Bern, Demaine, Eppstein and Hayes, 1998). It takes more folds, so it comes second.
 *
 * Disks are set on the whole outline, each touching the next, and the paper on both sides is filled with
 * more of them until every gap is a triangle or has four sides. Folds run from the middle of one disk to
 * the middle of the next, and in each of these triangles along its bisectors and from its middle to where
 * its disks touch. Then all places where two disks touch come to lie on each other, and all of these
 * folds on one line. The outline has to be alone on its line. So a strip along it keeps both sides apart.
 *
 * The order of the layers needs no search either. Folded, the paper is a book: every triangle has two
 * pages for each of its disks, and all pages hang on one spine. Take a tree of disks that touch, growing
 * from the outline into the paper. Whoever walks along the outline, and at every disk around whatever
 * grows there, on the inside first and then on the outside, passes the pages in their order.
 */
import type { Line, Point } from "../ground/planar";
import { type Creased, drawnOn, type Kind } from "./creases";
import { type Disk, pack, type Packing, turnFrom } from "./disks";
import { type Flat, flat } from "./flat";
import type { Folded } from "./search";
import { apart, isInside, type Shape, type Side, sidesOf } from "./shape";
import { insideOf } from "./stack";

/** A disk on the outline. Its middle is moved off it a little, to the inside and to the outside. */
interface Bead {
  inner: Disk;
  outer: Disk;
  at: Point;
}
/** A piece of paper that is a part of one page. */
interface Page {
  corners: Point[];
}
/** Whether to walk around disks clockwise, as on the inside, or not. */
type Turn = 1 | -1;

/** How much room a disk leaves to the edges that it does not lie on: half of it would be all. */
const SHY = 0.44;
/** The largest part of a side that the disk on its corner may take. */
const CORNER = 0.42;
/** The widest that the strip on each side of the outline may be. */
const STRIP = 0.12;
/** Four sides that leave less than this between them meet in one point, and points nearer than this are one. */
const NEAR = 1e-7;
/** Pieces that a side is measured in, to share it out among its disks. */
const STEPS = 64;

const mix = (a: Point, b: Point, part: number): Point => [
  a[0] + part * (b[0] - a[0]),
  a[1] + part * (b[1] - a[1]),
];
const gapOf = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** A disk on a side of the outline: how far along, and how large. */
interface Spot {
  u: number;
  r: number;
}

/**
 * Disks along each side, from the one on its first corner on. Between corners there are as many as there
 * is room for and no more, each as wide as the paper beside it lets it be.
 */
function spotsOf(sides: readonly Side[]): Spot[][] {
  const count = sides.length;
  const room = (side: number, u: number, own: readonly number[]) => {
    const { from, along } = sides[side];
    const at: Point = [from[0] + u * along[0], from[1] + u * along[1]];
    const others = sides.filter((_, i) => !own.includes(i));
    return SHY * Math.min(...others.map((other) => apart(at, at, other.from, other.to)));
  };
  const corners = sides.map(({ length }, i) => {
    const last = (i + count - 1) % count;
    return Math.min(room(i, 0, [i, last]), CORNER * length, CORNER * sides[last].length);
  });
  return sides.map(({ length }, i) => {
    const [start, end] = [corners[i], length - corners[(i + 1) % count]];
    const step = (end - start) / STEPS;
    // How many disks there are from the start to here, if they are as large as they can be.
    const total = [0];
    for (let k = 0; k < STEPS; k++)
      total.push(total[k] + step / 2 / room(i, start + (k + 0.5) * step, [i]));
    for (let many = Math.ceil(total[STEPS]); ; many++) {
      const ends = Array.from({ length: many + 1 }, (_, n) => {
        const wanted = (n / many) * total[STEPS];
        // Rounding may put the last one past the end.
        const after = total.findIndex((sum, k) => k && sum >= wanted);
        const k = after < 0 ? STEPS : after;
        return start + (k - (total[k] - wanted) / (total[k] - total[k - 1])) * step;
      });
      const row = ends.slice(1).map((to, n) => ({ u: (to + ends[n]) / 2, r: (to - ends[n]) / 2 }));
      if (row.every(({ u, r }) => r < 1.02 * room(i, u, [i])))
        return [{ u: 0, r: corners[i] }, ...row];
    }
  });
}

/** Disks along the whole outline, each touching the next, the same ones seen from both of its sides. */
function beads(sides: readonly Side[]): Bead[] {
  const spots = spotsOf(sides);
  /** How far a line beside the outline is ahead of it at a corner, for each unit between them. */
  const slips = sides.map(({ along: [x, y] }, i) => {
    const [u, v] = sides.at(i - 1)!.along;
    const turn = Math.atan2(u * y - v * x, u * x + v * y);
    return Math.tan(turn / 2);
  });
  const set = (strip: number): Bead[] =>
    sides.flatMap(({ from, along, across }, i) =>
      spots[i].map(({ u, r }, n) => {
        const slip = n ? 0 : strip * slips[i];
        const point = (by: number, off: number): Point => [
          from[0] + (u + by) * along[0] + off * across[0],
          from[1] + (u + by) * along[1] + off * across[1],
        ];
        return {
          at: point(0, 0),
          inner: { at: point(slip, strip), r: r - slip },
          outer: { at: point(-slip, -strip), r: r + slip },
        };
      }),
    );
  const fits = (disks: readonly Disk[]) =>
    disks.every(
      ({ at, r }, i) =>
        r > 0 && disks.every((one, j) => j >= i || gapOf(at, one.at) > r + one.r - 1e-9),
    );
  let strip = Math.min(STRIP, ...spots.flat().map(({ r }) => r / 2));
  for (;;) {
    const chain = set(strip);
    if (fits(chain.map(({ inner }) => inner)) && fits(chain.map(({ outer }) => outer)))
      return chain;
    strip *= 0.7;
  }
}

/** Four disks around everything, each touching two others. Only the gap between them matters. */
function around(chain: readonly Disk[], [x, y]: Point): Disk[] {
  const room = 1.02 * Math.max(...chain.map(({ at, r }) => gapOf(at, [x, y]) + r));
  const r = room / (Math.SQRT2 - 1);
  return [
    [-r, -r],
    [r, -r],
    [r, r],
    [-r, r],
  ].map(([u, v]) => ({ at: [x + u, y + v], r }));
}

/** The folds in one gap, and the pages at each of its corners: from the side before it to the one after. */
function molecule(disks: readonly Disk[]) {
  const size = disks.length;
  const lines: [Point, Point][] = [];
  const at = (k: number) => disks[(k + size) % size];
  const touch = (k: number) => mix(at(k).at, at(k + 1).at, at(k).r / (at(k).r + at(k + 1).r));
  const middle = ([a, b, c]: Point[]): Point => {
    const [x, y, z] = [gapOf(b, c), gapOf(c, a), gapOf(a, b)];
    return [0, 1].map((k) => (x * a[k] + y * b[k] + z * c[k]) / (x + y + z)) as unknown as Point;
  };
  const star = (heart: Point) => {
    disks.forEach((_, k) => lines.push([at(k).at, heart], [touch(k), heart]));
    return disks.map((_, k): Page[] => [
      { corners: [at(k).at, touch(k - 1), heart] },
      { corners: [at(k).at, touch(k), heart] },
    ]);
  };
  if (size === 3) return { lines, pages: star(middle(disks.map(({ at }) => at))) };

  // Move all four sides inwards until two disks that do not touch would.
  const bisector = disks.map(({ at: here }, k) => {
    const [[a, b], [c, d]] = [at(k + 1).at, at(k - 1).at].map(([x, y]) => {
      const length = Math.hypot(x - here[0], y - here[1]);
      return [(x - here[0]) / length, (y - here[1]) / length];
    });
    const half = turnFrom(Math.atan2(b, a), Math.atan2(d, c)) / 2;
    const slip = 1 / Math.tan(half);
    return { step: [slip * a - b, slip * b + a] as Point, slip };
  });
  const inwards = (k: number, by: number): Disk => ({
    at: [at(k).at[0] + by * bisector[k].step[0], at(k).at[1] + by * bisector[k].step[1]],
    r: at(k).r - by * bisector[k].slip,
  });
  const meets = [0, 1].map((k) => {
    // |p + h·v| = r − h·s, for the difference of the two and their sum.
    const [a, b, s, t] = [at(k), at(k + 2), bisector[k], bisector[k + 2]];
    const [x, y] = [b.at[0] - a.at[0], b.at[1] - a.at[1]];
    const [u, v] = [t.step[0] - s.step[0], t.step[1] - s.step[1]];
    const [r, slip] = [a.r + b.r, s.slip + t.slip];
    const [A, B, C] = [
      u * u + v * v - slip * slip,
      x * u + y * v + r * slip,
      x * x + y * y - r * r,
    ];
    const root = Math.sqrt(Math.max(0, B * B - A * C));
    const all = Math.abs(A) < 1e-12 ? [-C / (2 * B)] : [(-B - root) / A, (-B + root) / A];
    return Math.min(...all.filter((h) => h > -1e-9 && r - h * slip > -1e-9));
  });
  const first = meets[0] <= meets[1] ? 0 : 1;
  const inner = [0, 1, 2, 3].map((k) => inwards(k, meets[first]));
  // All four sides may touch one circle. Then nothing is left between them.
  if (Math.max(...inner.map(({ r }) => r)) < NEAR) return { lines, pages: star(inner[0].at) };

  const [a, c] = [inner[first], inner[first + 2]];
  const knot = mix(a.at, c.at, a.r / (a.r + c.r));
  // The hearts of the triangles on both sides of the line between them.
  const hearts = [1, 3].map((k) => middle([a.at, inner[(first + k) % 4].at, c.at]));
  const heartOf = (side: number) => hearts[(side - first + 4) % 4 < 2 ? 0 : 1];
  disks.forEach((_, k) => lines.push([touch(k), heartOf(k)]));
  for (const one of [a, c]) lines.push([one.at, knot]);
  for (const heart of hearts) lines.push([knot, heart], [a.at, heart], [c.at, heart]);
  const pages = disks.map((_, k): Page[] => {
    const here = at(k).at;
    const [before, after] = [heartOf((k + 3) % 4), heartOf(k)];
    if (k % 2 !== first) {
      lines.push([here, after]);
      return [{ corners: [here, touch(k - 1), after] }, { corners: [here, touch(k), after] }];
    }
    const tip = inner[k].at;
    lines.push([here, tip]);
    return [
      { corners: [here, touch(k - 1), before, tip] },
      { corners: [tip, before, knot] },
      { corners: [tip, after, knot] },
      { corners: [here, touch(k), after, tip] },
    ];
  });
  return { lines, pages };
}

/** One side of the outline, with the disks and folds in it, and a walk around what grows there. */
function half({ disks, gaps }: Packing, count: number, turn: Turn) {
  const lines: Line<Kind>[] = [];
  const add = (from: Point, to: Point) => lines.push({ from, to, kind: "ridge" });
  const beside = disks.map(() => new Set<number>());
  /** The pages at a disk that come after its neighbour, on a walk around it. */
  const after = disks.map(() => new Map<number, Page[]>());
  gaps.forEach((gap) => {
    const { lines: own, pages } = molecule(gap.map((id) => disks[id]));
    for (const [from, to] of own) add(from, to);
    gap.forEach((id, k) => {
      const [last, next] = [gap.at(k - 1)!, gap[(k + 1) % gap.length]];
      const ring = id < count && next < count && [1, count - 1].includes(Math.abs(id - next));
      if (!beside[id].has(next)) {
        beside[id].add(next);
        beside[next].add(id);
        if (!ring) add(disks[id].at, disks[next].at);
      }
      after[id].set(turn > 0 ? last : next, turn > 0 ? pages[k] : pages[k].toReversed());
    });
  });
  // The tree: whatever is nearest to the outline, by the number of disks on the way.
  const children = disks.map(() => new Set<number>());
  const seen = new Set(Array.from({ length: count }, (_, i) => i));
  for (const id of seen)
    for (const other of beside[id])
      if (!seen.has(other)) {
        seen.add(other);
        children[id].add(other);
      }
  /** All that is passed around a disk, from one neighbour to another. */
  const walk = (id: number, from: number, to: number): Page[] => {
    const angle = (other: number) =>
      Math.atan2(disks[other].at[1] - disks[id].at[1], disks[other].at[0] - disks[id].at[0]);
    const start = angle(from);
    const swept = (other: number) =>
      other === from ? 0 : turnFrom(0, turn * (start - angle(other)));
    const end = to === from ? Infinity : swept(to);
    const others = [...beside[id]].filter((other) => swept(other) <= end);
    others.sort((a, b) => swept(a) - swept(b));
    return others.flatMap((other) => [
      ...(children[id].has(other) ? walk(other, id, id) : []),
      ...(other === to && to !== from ? [] : (after[id].get(other) ?? [])),
    ]);
  };
  return { lines, walk };
}

/** Folds the sheet for an outline of one loop. */
export function packed(shape: Shape): Folded {
  const sides = sidesOf(shape.loops);
  const chain = beads(sides);
  const count = chain.length;
  const inside = pack([chain.map(({ inner }) => inner)]);
  const outline = chain.map(({ outer }) => outer).toReversed();
  const outside = pack([outline, around(outline, [shape.width / 2, shape.height / 2])]);
  const inner = half(inside, count, 1);
  const outer = half(outside, count, -1);

  const lines = [...inner.lines, ...outer.lines];
  const pages: Page[] = [];
  /** From one side of the strip to the other, and through the outline where it stands in the way. */
  const across = (from: Point, at: Point, to: Point) =>
    lines.push({ from, to: at, kind: "ridge" }, { from: at, to, kind: "ridge" });
  chain.forEach(({ at, inner: a, outer: b }, i) => {
    const [last, next] = [(i + count - 1) % count, (i + 1) % count];
    across(a.at, at, b.at);
    const [c, d] = [chain[next].inner, chain[next].outer];
    const [from, to] = [mix(a.at, c.at, a.r / (a.r + c.r)), mix(b.at, d.at, b.r / (b.r + d.r))];
    across(from, mix(from, to, 0.5), to);
    // The first and the last page run through under the outline, so they are the same on both sides.
    const [own, others] = [
      inner.walk(i, last, next),
      outer.walk(count - 1 - i, count - 1 - last, count - 1 - next),
    ];
    const under = (side: Point, there: Point): Page => ({ corners: [a.at, side, there, b.at] });
    const [before, outside] = [chain[last].inner, chain[last].outer];
    pages.push(
      own[0],
      under(
        mix(a.at, before.at, a.r / (a.r + before.r)),
        mix(b.at, outside.at, b.r / (b.r + outside.r)),
      ),
      others[0],
      ...own.slice(1, -1),
      ...others.slice(1, -1),
      others.at(-1)!,
      under(from, to),
      own.at(-1)!,
    );
  });

  const creased = drawnOn(shape, sides, lines, NEAR);
  const lying = flat(creased);
  return {
    creased,
    flat: lying,
    heights: boundIn(pages, creased, lying),
    how: "packed",
  };
}

/** The place of every facet: that of the first page that it is a part of. */
function boundIn(pages: readonly Page[], { faces, points }: Creased, { facets }: Flat) {
  const boxes = pages.map(({ corners }) => {
    const [xs, ys] = [0, 1].map((k) => corners.map((corner) => corner[k]));
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  });
  const placeOf = (point: Point) =>
    pages.findIndex(({ corners }, i) => {
      const [left, right, low, high] = boxes[i];
      const [x, y] = point;
      return x > left && x < right && y > low && y < high && isInside({ loops: [corners] }, point);
    });
  const places = facets.map(({ faces: own }) => {
    for (const face of own) {
      const corners = faces[face].map((corner) => points[corner]);
      const place = placeOf(insideOf(corners));
      if (place >= 0) return place;
    }
    return -1;
  });
  const order = places.map((_, i) => i).sort((a, b) => places[a] - places[b]);
  const heights = new Int32Array(facets.length);
  order.forEach((facet, i) => (heights[facet] = i));
  if (places.includes(-1)) throw new Error("a facet that is no part of a page");
  return heights;
}
