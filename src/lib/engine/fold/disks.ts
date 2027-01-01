/**
 * Fills a part of a sheet with disks that touch, until no gap between them has more than four sides
 * (Bern, Demaine, Eppstein and Hayes, 1998). It begins with chains of disks around the part, each
 * touching the next. Every disk that is added touches three others at least and overlaps none, and is
 * chosen so that it parts its gap as evenly as it can. So there are about as many disks in the end as
 * there were at the beginning, for each of the two.
 */
import type { Point } from "../ground/planar";

export interface Disk {
  at: Point;
  r: number;
}
export interface Packing {
  disks: Disk[];
  /** The disks around each gap, by their numbers, with the gap on the left: three or four. */
  gaps: number[][];
}

/** Disks nearer than this touch. */
const TOUCH = 1e-7;
/** A place on a chain of disks: which chain, and which of its disks. */
interface Place {
  chain: number;
  index: number;
}
interface Found extends Disk {
  /** Where it touches, clockwise around it. */
  places: Place[];
}

/** The disks that touch these three from outside: the one plane curve of Apollonius, met with a cone. */
export function touching([a, b, c]: readonly Disk[]): Disk[] {
  const [p, q] = [b, c].map(({ at, r }) => {
    const [x, y, z] = [at[0] - a.at[0], at[1] - a.at[1], r - a.r];
    return [x, y, z, (x * x + y * y - z * z) / 2];
  });
  // Both planes run along n, and through a point near a.
  const cross = (u: number[], v: number[]) =>
    [0, 1, 2].map((k) => u[(k + 1) % 3] * v[(k + 2) % 3] - u[(k + 2) % 3] * v[(k + 1) % 3]);
  const n = cross(p, q);
  const size = n[0] * n[0] + n[1] * n[1] + n[2] * n[2];
  if (size < 1e-18) return [];
  const [u, v] = [cross(q, n), cross(n, p)];
  const base = [0, 1, 2].map((k) => (p[3] * u[k] + q[3] * v[k]) / size);
  const dot = (s: number[], t: number[]) => s[0] * t[0] + s[1] * t[1] - s[2] * t[2];
  const [A, B, C] = [dot(n, n), dot(n, base), dot(base, base)];
  const root = B * B - A * C;
  if (root < 0) return [];
  const parts =
    Math.abs(A) < 1e-12 * size
      ? [-C / (2 * B)]
      : [(-B - Math.sqrt(root)) / A, (-B + Math.sqrt(root)) / A];
  return parts.flatMap((part) => {
    const [x, y, z] = base.map((v, k) => v + part * n[k]);
    const r = z - a.r;
    return r > TOUCH && Number.isFinite(r) ? [{ at: [a.at[0] + x, a.at[1] + y] as Point, r }] : [];
  });
}

const angleOf = (from: Point, to: Point) => Math.atan2(to[1] - from[1], to[0] - from[0]);
/** How far it is to turn from one angle to another, anticlockwise. */
export const turnFrom = (from: number, to: number) => {
  const turn = (to - from) % (2 * Math.PI);
  return turn < 0 ? turn + 2 * Math.PI : turn;
};

export function pack(chains: readonly (readonly Disk[])[]): Packing {
  const disks = chains.flat();
  let count = 0;
  const open: number[][][] = [
    chains.map((chain) => {
      count += chain.length;
      return chain.map((_, i) => count - chain.length + i);
    }),
  ];
  const gaps: number[][] = [];

  /** The place in the gap where it is touched from here, or null if that is not in this gap. */
  const placeOf = (gap: number[][], id: number, from: Point): Place | null => {
    for (const [chain, ids] of gap.entries())
      for (const [index, one] of ids.entries()) {
        if (one !== id) continue;
        const [last, next] = [ids.at(index - 1)!, ids[(index + 1) % ids.length]];
        const { at } = disks[id];
        const start = angleOf(at, disks[next].at);
        if (turnFrom(start, angleOf(at, from)) < turnFrom(start, angleOf(at, disks[last].at)))
          return { chain, index };
      }
    return null;
  };
  /** The gaps that are left around a new disk: along a chain to where it is touched next, and back. */
  const gapsAround = (gap: number[][], places: readonly Place[], id: number) => {
    const left = new Set(places);
    const parts: number[][] = [];
    for (const start of left) {
      const part: number[] = [];
      let place = start;
      do {
        left.delete(place);
        const { chain, index } = place;
        const ids = gap[chain];
        part.push(id, ids[index]);
        let to: Place | undefined;
        for (let step = 1; !to; step++) {
          const at = (index + step) % ids.length;
          part.push(ids[at]);
          to = places.find((other) => other.chain === chain && other.index === at);
        }
        place = places[(places.indexOf(to) + 1) % places.length];
      } while (place !== start);
      parts.push(part);
    }
    return parts;
  };
  /** The largest empty disk that touches these two and one of the others, at a place that will do. */
  const third = (
    gap: number[][],
    pair: readonly number[],
    others: readonly number[],
    will: (index: number) => boolean = () => true,
  ) => {
    const ids = [...new Set(gap.flat())];
    let found: Found | null = null;
    for (const id of others) {
      if (pair.includes(id)) continue;
      for (const { at, r } of touching([disks[pair[0]], disks[pair[1]], disks[id]])) {
        if (found && r <= found.r * (1 + TOUCH)) continue;
        const near: number[] = [];
        const free = ids.every((one) => {
          const { at: other, r: size } = disks[one];
          const room = Math.hypot(at[0] - other[0], at[1] - other[1]) - r - size;
          if (room < TOUCH) near.push(one);
          return room > -TOUCH;
        });
        if (!free) continue;
        const places = near
          .map((one) => ({ place: placeOf(gap, one, at), turn: angleOf(at, disks[one].at) }))
          .sort((one, other) => other.turn - one.turn)
          .flatMap(({ place }) => place ?? []);
        if (places.length < Math.max(3, near.length)) continue;
        if (places.some(({ index }) => will(index))) found = { at, r, places };
      }
    }
    return found;
  };
  /**
   * A disk that parts a gap well. All of those that touch three others are the knots of a tree. Begin
   * at any, and go on to where the largest part is, for as long as that makes it smaller.
   */
  const best = (gap: number[][]): Found => {
    const [chain, ...rest] = gap;
    const failed = new Error("no disk fits into a gap");
    if (rest.length) {
      // Chains apart have to be tied together first, where they are nearest.
      let [pair, least] = [[0, 0], Infinity];
      for (const a of chain)
        for (const b of rest.flat()) {
          const [p, q] = [disks[a], disks[b]];
          const room = Math.hypot(p.at[0] - q.at[0], p.at[1] - q.at[1]) - p.r - q.r;
          if (room < least) [pair, least] = [[a, b], room];
        }
      const found = third(gap, pair, gap.flat());
      if (!found) throw failed;
      return found;
    }
    const size = chain.length;
    let now = third(gap, [chain[0], chain[1]], chain);
    let [found, most]: [Found | null, number] = [null, size - 2];
    while (now) {
      const stops = now.places.map(({ index }) => index).sort((a, b) => a - b);
      const parts = stops.map((from, i) => ({
        from,
        length: i + 1 < stops.length ? stops[i + 1] - from : stops[0] + size - from,
      }));
      const { from, length } = parts.reduce((a, b) => (b.length > a.length ? b : a));
      // A part has two sides more than that: those of the disk itself.
      if (length < most) [found, most] = [now, length];
      else if (found) break;
      if (length <= size / 2) break;
      const part = Array.from({ length: length + 1 }, (_, k) => chain[(from + k) % size]);
      // A disk may be a part of the chain twice, and be touched on its other side.
      const within = (index: number) => {
        const steps = (index - from + size) % size;
        return steps > 0 && steps < length;
      };
      now = third(gap, [part[0], part[length]], part.slice(1, -1), within);
    }
    if (!found) throw failed;
    return found;
  };
  for (let gap = open.pop(); gap; gap = open.pop()) {
    if (gap.length === 1 && gap[0].length <= 4) {
      gaps.push(gap[0]);
      continue;
    }
    const { at, r, places } = best(gap);
    const id = disks.push({ at, r }) - 1;
    open.push(...gapsAround(gap, places, id).map((part) => [part]));
  }
  return { disks, gaps };
}
