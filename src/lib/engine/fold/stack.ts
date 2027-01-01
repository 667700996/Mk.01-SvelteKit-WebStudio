/**
 * What comes to lie on what, read off the sheet without any search. The walls and corridors of the sheet
 * are a tree, and so everything has its place: whoever comes next on a walk around a wall lies next.
 *
 * There are sheets where a wall closes a part of the paper in. Then the walk has no beginning, and
 * the riddle in `layers.ts` has to be solved.
 */
import type { Point } from "../ground/planar";
import { type Choice, groups, type Survey } from "./corridors";
import type { Creased } from "./creases";
import { type Flat, moved } from "./flat";
import { meeting, ordered } from "./layers";
import { areaOf } from "./shape";

/** A corridor where it touches a wall: its layers in the order in which a walk around the wall meets them. */
interface Arc {
  corridor: number;
  layers: number[];
}

/**
 * All faces of the sheet from the lowest to the highest, those of one layer together. Only what lies on
 * each other can be compared. Null if some wall closes a part of the sheet in: then there is no first and
 * no last.
 *
 * On the way around a wall, one corridor follows another only where the paper ends. There, the last layer
 * of the one and the first of the other are two sides of the same line. So if the door's layers go up along
 * the way, those of all the others have to come down.
 */
function stack({ sheet, corridorOf, wallOf }: Survey, { root }: Choice): number[][] | null {
  const { edges, faces, around } = sheet;
  // The outline is no fold: what it parts lies in one layer, and goes by the name of one face.
  const layers = groups(faces.length);
  for (const { left, right, kind } of edges) if (kind === "cut") layers.join(left, right);
  const beside: number[][] = faces.map(() => []);
  for (const { left, right, kind } of edges) {
    if (kind !== "ridge") continue;
    const [a, b] = [layers.of(left), layers.of(right)];
    if (!beside[a].includes(b)) beside[a].push(b);
    if (!beside[b].includes(a)) beside[b].push(a);
  }
  const pleats = new Map<number, number[]>();
  for (let face = 1; face < faces.length; face++) {
    const corridor = corridorOf(face);
    if (layers.of(face) !== face || pleats.has(corridor) || beside[face].length > 1) continue;
    const pleat = [face];
    for (let at = face, from = -1; ; ) {
      const next = beside[at].filter((one) => one !== from);
      if (next.length > 1) return null;
      if (!next.length) break;
      [from, at] = [at, next[0]];
      pleat.push(at);
    }
    pleats.set(corridor, pleat);
  }

  // Once around each wall, with the paper on the left.
  const rounds = new Map<number, Arc[]>();
  const wallsOf = new Map<number, number[]>();
  const walked = new Set<number>();
  const wayFrom = (edge: number, point: number) => 2 * edge + (edges[edge].from === point ? 0 : 1);
  const leftOf = (way: number) => (way & 1 ? edges[way >> 1].right : edges[way >> 1].left);
  const headOf = (way: number) => (way & 1 ? edges[way >> 1].from : edges[way >> 1].to);
  for (let first = 0; first < 2 * edges.length; first++) {
    if (edges[first >> 1].kind !== "drop" || walked.has(first)) continue;
    const wall = wallOf(headOf(first));
    // A wall that is closed has an inside and an outside, and two ways around.
    if (rounds.has(wall)) return null;
    const passed: number[] = [];
    let way = first;
    do {
      walked.add(way);
      passed.push(leftOf(way));
      const point = headOf(way);
      const list = around[point];
      let k = list.indexOf(way >> 1);
      for (;;) {
        k = (k + list.length - 1) % list.length;
        way = wayFrom(list[k], point);
        if (edges[list[k]].kind === "drop") break;
        passed.push(leftOf(way));
      }
    } while (way !== first);
    // Begin where the paper ends. A wall that never gets there is closed in, and has no order.
    const end = passed.indexOf(0);
    if (end < 0) return null;
    const round: Arc[] = [];
    for (const face of [...passed.slice(end), ...passed.slice(0, end)]) {
      if (!face) {
        round.push({ corridor: -1, layers: [] });
        continue;
      }
      const arc = round.at(-1)!;
      const layer = layers.of(face);
      arc.corridor = corridorOf(face);
      if (arc.layers.at(-1) !== layer) arc.layers.push(layer);
    }
    const arcs = round.filter((arc) => arc.layers.length);
    rounds.set(wall, arcs);
    for (const { corridor } of arcs)
      wallsOf.set(corridor, [...(wallsOf.get(corridor) ?? []), wall]);
  }

  /** A corridor and all that is reached through it, in order. Its own layers come in the order given. */
  const placed = (corridor: number, pleat: readonly number[], through: number): number[] | null => {
    const blocks: { low: number; high: number; list: number[] }[] = [];
    for (const wall of wallsOf.get(corridor) ?? []) {
      if (wall === through) continue;
      let arcs = rounds.get(wall)!;
      const own = arcs.findIndex((arc) => arc.corridor === corridor);
      const places = arcs[own].layers.map((layer) => pleat.indexOf(layer));
      const [low, high] = [Math.min(...places), Math.max(...places)];
      arcs = [...arcs.slice(own + 1), ...arcs.slice(0, own)];
      const up = places[0] <= places.at(-1)!;
      const list: number[] = [];
      for (const { corridor: child, layers: met } of up ? arcs.reverse() : arcs) {
        const all = pleats.get(child);
        if (!all || child === corridor) return null;
        const [first, last] = [all.indexOf(met[0]), all.indexOf(met.at(-1)!)];
        const inner = placed(child, first <= last === up ? all.toReversed() : all, wall);
        if (!inner) return null;
        list.push(...inner);
      }
      blocks.push({ low, high, list });
    }
    blocks.sort((a, b) => a.low - b.low || a.high - b.high);
    return pleat.flatMap((layer, i) => [
      layer,
      ...blocks.flatMap(({ low, list }) => (low === i ? list : [])),
    ]);
  };
  const pleat = pleats.get(root);
  const order = pleat && placed(root, pleat, -1);
  if (!order) return null;
  const parts = new Map<number, number[]>();
  for (let face = 1; face < faces.length; face++)
    parts.set(layers.of(face), [...(parts.get(layers.of(face)) ?? []), face]);
  return order.map((layer) => parts.get(layer)!);
}

/**
 * The height of every facet, by the walk around the walls. A facet may reach through several corridors:
 * of two that lie on each other, the order of their faces decides that share a corridor's width.
 */
export function heightsOf(
  found: Survey,
  choice: Choice,
  { facets }: Flat,
  folded: Creased,
): Int32Array | null {
  const order = stack(found, choice);
  if (!order) return null;
  const { sheet } = found;
  const place = new Int32Array(sheet.faces.length);
  order.forEach((faces, i) => faces.forEach((face) => (place[face] = i)));
  // The faces of the sheet with all lines on it, by the facet that they are a part of.
  const areas = facets.map(({ faces }) =>
    faces.map((face) => folded.faces[face].map((corner) => folded.points[corner])),
  );
  const parts: { height: number; from: number; to: number }[][] = facets.map(() => []);
  for (const face of order.flat()) {
    const corners = sheet.faces[face].map((corner) => sheet.points[corner]);
    const middle = insideOf(corners);
    const facet = areas.findIndex((all) => all.some((area) => holds(area, middle)));
    if (facet < 0) return null;
    const xs = corners.map((corner) => moved(facets[facet].move, corner)[0]);
    parts[facet].push({ height: place[face], from: Math.min(...xs), to: Math.max(...xs) });
  }
  const below = meeting(facets).map((others, i) =>
    others.flatMap((j) => {
      for (const a of parts[i])
        for (const b of parts[j])
          if (Math.min(a.to, b.to) - Math.max(a.from, b.from) > 1e-6)
            return a.height > b.height ? [j] : [];
      return [];
    }),
  );
  return ordered(below);
}

/** A facet as wide as this, from its middle to its edges, has the thickness of paper. */
const WIDE_ENOUGH = 0.5;

/**
 * How high each facet lies, in layers. It may lie as low as all that is under it lets it, or as high as
 * all that is over it does. Half-way between the two, neither the top nor the foot of the stack has steps
 * where many layers meet in a point. A facet that is hardly larger than a point is no thicker than it is wide.
 */
export function levelsOf({ facets }: Flat, heights: ArrayLike<number>): Float32Array {
  const others = meeting(facets);
  const rising = facets.map((_, i) => i).sort((a, b) => heights[a] - heights[b]);
  const thick = facets.map(({ corners }) => {
    const round = corners.reduce((sum, [x, y], i) => {
      const [u, v] = corners[(i + 1) % corners.length];
      return sum + Math.hypot(u - x, v - y);
    }, 0);
    return Math.min(1, (2 * areaOf(corners)) / round / WIDE_ENOUGH);
  });
  /** The longest pile that ends at each facet, gone through from one end. */
  const piles = (order: readonly number[]) => {
    const pile = new Float32Array(facets.length).fill(-1);
    for (const one of order)
      pile[one] = others[one].reduce(
        (high, other) =>
          pile[other] < 0 ? high : Math.max(high, pile[other] + Math.min(thick[one], thick[other])),
        0,
      );
    return pile;
  };
  const [under, over] = [piles(rising), piles(rising.toReversed())];
  const most = under.reduce((a, b) => Math.max(a, b), 0);
  return Float32Array.from(under, (below, i) => (below + most - over[i]) / 2);
}

/** A point inside: the middle of the largest triangle that three corners in a row make. */
export function insideOf(corners: readonly Point[]): Point {
  let [best, most] = [corners[0], 0];
  corners.forEach(([x, y], i) => {
    const [[a, b], [c, d]] = [corners[(i + 1) % corners.length], corners[(i + 2) % corners.length]];
    const area = (a - x) * (d - y) - (b - y) * (c - x);
    if (area > most) [best, most] = [[(x + a + c) / 3, (y + b + d) / 3], area];
  });
  return best;
}
const holds = (area: readonly Point[], [x, y]: Point) =>
  area.every(([a, b], i) => {
    const [c, d] = area[(i + 1) % area.length];
    return (c - a) * (y - b) - (d - b) * (x - a) > -1e-9;
  });
