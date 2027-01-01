/**
 * Where to fold a sheet so that one straight cut frees a shape, whatever the shape is: the fold and
 * cut theorem, by the straight skeleton (Demaine, Demaine and Lubiw, 1998).
 *
 * Fold along the skeleton, and every edge of the outline comes to lie on one line, with the inside
 * on one side of it. But paper that has only those folds does not lie flat. So from every corner of
 * the skeleton a plumb line is dropped to the edges that meet there. Wherever it meets a line of the
 * skeleton it goes on in the next field, at right angles to that field's own edge, until it leaves
 * the paper or comes to another corner.
 */
import { type Line, plan, type Plan, type Point } from "../ground/planar";
import { parted } from "./pen";
import { seenFrom, type Shape, type Side, sidesOf } from "./shape";
import { type Ridge, skeleton } from "./skeleton";

/** The rim of the sheet, plumb lines, the outline, which is no fold, the skeleton, and mere seams. */
export type Kind = "rim" | "drop" | "cut" | "ridge" | "seam" | "tight";
export const isFold = (kind: Kind) => kind === "ridge" || kind === "drop";
/** All the lines there may be. Which of the plumb lines are folded is still open. */
export interface Lines {
  shape: Shape;
  sides: Side[];
  ridges: Line<Kind>[];
  drops: Drop[];
}
export interface Creased extends Plan<Kind> {
  shape: Shape;
  sides: Side[];
  /** The plumb line that each edge is a piece of, or -1. */
  dropOf: number[];
}

/** For most outlines the plumb lines come to an end. For some they would fill the sheet. */
const MOST_LINES = 5000;
const SAME = 1e-7;

/** The same sides, with the paper that stays on their left. */
export const outsides = (sides: readonly Side[]): Side[] =>
  sides.map(({ from, to, along, across, off, length }, i) => ({
    from: to,
    to: from,
    along: [-along[0], -along[1]],
    across: [-across[0], -across[1]],
    off: -off,
    length,
    next: sides.findIndex(({ next }) => next === i),
  }));

/** A plumb line from corner to corner, or off the sheet. */
export interface Drop {
  way: Point[];
  length: number;
}
const sameWay = (a: Point[], b: Point[]) =>
  a.length === b.length &&
  a.every(([x, y], i) => {
    const [u, v] = b[b.length - 1 - i];
    return Math.hypot(x - u, y - v) < 100 * SAME;
  });

/** A line of the skeleton, as seen from one of its two sides: from left to right. */
interface Roof {
  ridge: Ridge;
  u: [number, number];
  v: [number, number];
}

export function linesOf(shape: Shape): Lines {
  const { width, height } = shape;
  const sides = sidesOf(shape.loops);
  const reach = 2 * (width + height);
  /** Inside the outline, and outside of it. */
  const halves = [sides, outsides(sides)].map((own) => {
    const ridges = skeleton(own, reach);
    const roofs = own.map((side, i) =>
      ridges
        .filter((ridge) => ridge.sides.includes(i))
        .map((ridge): Roof => {
          const [a, b] = [seenFrom(side, ridge.from), seenFrom(side, ridge.to)];
          const [p, q] = a[0] <= b[0] ? [a, b] : [b, a];
          return { ridge, u: [p[0], q[0]], v: [p[1], q[1]] };
        }),
    );
    return { sides: own, ridges, roofs };
  });

  // Corners of the skeleton, and the sides that meet at each.
  const corners = halves.map(({ ridges }) => {
    const all: { at: Point; sides: Set<number> }[] = [];
    const add = (at: Point, ridge: Ridge) => {
      const known = all.find((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < SAME);
      const corner = known ?? all[all.push({ at, sides: new Set() }) - 1];
      for (const side of ridge.sides) corner.sides.add(side);
    };
    for (const ridge of ridges) {
      if (ridge.since > SAME) add(ridge.from, ridge);
      if (!ridge.open) add(ridge.to, ridge);
    }
    return all;
  });
  const isCorner = (half: number, [x, y]: Point) =>
    corners[half].some(({ at }) => Math.hypot(at[0] - x, at[1] - y) < 10 * SAME);
  const drops: Drop[] = [];
  let drawn = 0;

  /** What a plumb line meets next in the field of a side, at u, on its way up or down from v. */
  const meets = (roofs: readonly Roof[], u: number, v: number, up: boolean) => {
    let met: { v: number; ridge: Ridge } | null = null;
    for (const { ridge, u: us, v: vs } of roofs) {
      // Upright ones are met at a corner, and their neighbours have it too.
      if (us[1] - us[0] < SAME || u < us[0] - SAME || u > us[1] + SAME) continue;
      const part = Math.min(1, Math.max(0, (u - us[0]) / (us[1] - us[0])));
      const at = vs[0] + part * (vs[1] - vs[0]);
      if (up ? at < v + SAME * 10 : at > v - SAME * 10) continue;
      if (!met || (up ? at < met.v - SAME : at > met.v + SAME)) met = { v: at, ridge };
    }
    return met;
  };

  /** Follows a plumb line from a corner as far as it goes. */
  const drop = (half: number, side: number, from: Point): Drop | null => {
    const way: Point[] = [from];
    let [u, v] = seenFrom(halves[half].sides[side], from);
    let up = false;
    while (drawn++ < MOST_LINES) {
      const { sides: own, roofs } = halves[half];
      const { along, across, from: origin, length, next } = own[side];
      const at = (height: number): Point => [
        origin[0] + u * along[0] + height * across[0],
        origin[1] + u * along[1] + height * across[1],
      ];
      const out = ([x, y]: Point) => x < 0 || y < 0 || x > width || y > height;
      const met = meets(roofs[side], u, v, up);
      if (!up && !met) {
        way.push(at(0));
        v = 0;
        up = true;
        if (Math.abs(u) < SAME || Math.abs(u - length) < SAME) {
          // Down at the very corner of the outline: away again from the other side of it.
          const before = own.findIndex((one) => one.next === side);
          side = Math.abs(u) < SAME ? before : next;
          u = Math.abs(u) < SAME ? own[before].length : 0;
        } else {
          half = 1 - half;
          u = length - u;
        }
        continue;
      }
      const place = at(met ? met.v : reach);
      way.push(place);
      if (!met || out(place)) return dropOf(way);
      if (up && isCorner(half, place)) return dropOf(way);
      const [a, b] = met.ridge.sides;
      side = side === a ? b : a;
      [u, v] = seenFrom(own[side], place);
      up = !up;
    }
    return null;
  };

  let ends = true;
  halves.forEach(({ sides: own, roofs }, half) => {
    for (const corner of corners[half])
      for (const side of corner.sides) {
        const [u, v] = seenFrom(own[side], corner.at);
        const us = roofs[side].flatMap((roof) => roof.u);
        if (u < Math.min(...us) + SAME || u > Math.max(...us) - SAME) continue;
        const upright = roofs[side].some(
          (roof) =>
            roof.u[1] - roof.u[0] < SAME &&
            Math.abs(roof.u[0] - u) < SAME &&
            Math.min(...roof.v) < v - SAME &&
            Math.max(...roof.v) < v + SAME,
        );
        const below = meets(roofs[side], u, v, false) || (u > -SAME && u < own[side].length + SAME);
        if (upright || !below || !ends) continue;
        const found = drop(half, side, corner.at);
        if (!found) ends = false;
        // The same line, met from its other end, is there already.
        else if (!drops.some((one) => sameWay(one.way, found.way))) drops.push(found);
      }
  });
  if (!ends) throw new Endless();
  // Between two edges on one line, the skeleton runs at right angles to both: it is a plumb line too.
  const ridges: Line<Kind>[] = [];
  halves.forEach(({ sides: own, ridges: found }) => {
    for (const {
      from,
      to,
      sides: [a, b],
    } of found) {
      const [[x, y], [u, v]] = [own[a].across, own[b].across];
      if (Math.abs(x * v - y * u) > SAME || x * u + y * v < 0) {
        ridges.push({ from, to, kind: "ridge" });
        continue;
      }
      const drop = dropOf([from, to]);
      if (!drops.some((one) => sameWay(one.way, drop.way))) drops.push(drop);
    }
  });
  return { shape, sides, ridges, drops };
}

const dropOf = (way: Point[]): Drop => ({
  way,
  length: way
    .slice(1)
    .reduce((sum, [x, y], i) => sum + Math.hypot(x - way[i][0], y - way[i][1]), 0),
});

/** The sheet with these plumb lines folded, by their numbers. */
export function creased(
  { shape, sides, ridges, drops }: Lines,
  folded: readonly number[],
): Creased {
  const plumb = folded.flatMap((k) =>
    drops[k].way
      .slice(1)
      .map((to, i) => ({ from: drops[k].way[i], to, kind: "drop" as Kind, drop: k })),
  );
  return drawnOn(shape, sides, [...ridges, ...plumb]);
}

/** A sheet with these lines on it, as far as they lie on it, and with the outline and its own rim. */
export function drawnOn(
  shape: Shape,
  sides: Side[],
  lines: readonly (Line<Kind> & { drop?: number })[],
  near?: number,
): Creased {
  const { width, height } = shape;
  const rim: Point[] = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
  ];
  const all: typeof lines = [
    ...lines,
    ...sides.map(({ from, to }) => ({ from, to, kind: "cut" as Kind })),
    ...rim.map((from, i) => ({ from, to: rim[(i + 1) % 4], kind: "rim" as Kind })),
  ];
  const kept = all.flatMap((line) => {
    const part = within(line.from, line.to, width, height);
    return part ? [{ ...line, from: part[0], to: part[1] }] : [];
  });
  const sheet = plan<Kind>(kept, ["seam", "drop", "cut", "ridge", "rim", "tight"], near);
  return { ...sheet, shape, sides, dropOf: sheet.edges.map(({ line }) => kept[line].drop ?? -1) };
}

/**
 * The sheet before anything is known of its folds, in upright strips with a seam at every corner. Edges
 * that are too tight are marked, and may even cross.
 */
export function printed(shape: Shape, tight: readonly Side[] = []): Creased {
  const sides = sidesOf(shape.loops);
  const places = [...new Set(sides.map(({ from: [x] }) => x))];
  const seams = places.flatMap((x) => {
    const met = sides.flatMap(({ from: [a, b], to: [c, d] }) => {
      if (a === c || x < Math.min(a, c) || x > Math.max(a, c)) return [];
      return [b + ((d - b) * (x - a)) / (c - a)];
    });
    const stops = [0, ...met, shape.height].sort((a, b) => a - b);
    return stops.slice(1).flatMap((y, i) => {
      const line = { from: [x, stops[i]] as Point, to: [x, y] as Point, kind: "seam" as Kind };
      return y - stops[i] > SAME ? [line] : [];
    });
  });
  const wrong = parted(tight.map(({ from, to }) => ({ from, to, kind: "tight" as Kind })));
  return drawnOn(shape, sides, [...seams, ...wrong]);
}

/** The plumb lines of this outline go on and on. */
export class Endless extends Error {
  constructor() {
    super("the folds of this outline have no end");
  }
}

/** The part of a line that lies on the sheet (Liang and Barsky, 1984). */
function within(from: Point, to: Point, width: number, height: number): [Point, Point] | null {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  let [first, last] = [0, 1];
  for (const [step, room] of [
    [-dx, from[0]],
    [dx, width - from[0]],
    [-dy, from[1]],
    [dy, height - from[1]],
  ]) {
    if (Math.abs(step) < 1e-12) {
      if (room < 0) return null;
      continue;
    }
    const part = room / step;
    if (step < 0) first = Math.max(first, part);
    else last = Math.min(last, part);
  }
  if (last - first < 1e-9) return null;
  const at = (part: number): Point => [from[0] + part * dx, from[1] + part * dy];
  return [first === 0 ? from : at(first), last === 1 ? to : at(last)];
}
