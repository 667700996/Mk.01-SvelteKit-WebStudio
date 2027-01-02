/**
 * The bench that a word hangs from: a rail, a clamp on every end that is held, and a rod for each,
 * past the other letters where it can. All swing in one plane, and the metal stands behind it.
 */
import type { Point } from "../ground/mesh";
import type { Piece } from "./letters";

/** A piece of metal: its middle, how wide and high it is, and how round, in millimetres. */
export interface Metal {
  x: number;
  y: number;
  wide: number;
  high: number;
  round: number;
}
export interface Rig {
  /** How high the middle of the rail is above the line that the letters stand on. */
  rail: number;
  rods: Metal[];
  clamps: Metal[];
}

/** Over capitals the rail is so high, and over what is higher at least so far above its clamp. */
const RAIL = 196;
const OVER = 24;
const THICK = 7;
/** A clamp is so high and reaches so far beyond what it holds, where there is room. */
const CLAMP = { high: 11, least: 2.5, beside: 5 };
/** What stands next to a clamp is left so much of the room between them. */
const AIR = 1;
const ROD = 3;
/** Two rods stand so far apart, or they are one. */
const APART = 6;

/** A clamp from `from` to `to`, and the piece whose top it holds. */
interface Held {
  from: number;
  to: number;
  top: number;
  piece: number;
}
const bottom = ({ y, high }: Metal) => y - high / 2;

/** How much of an upright line above a place lies inside of a piece. */
function behind(outline: readonly Point[][], x: number, above: number): number {
  const ys = outline.flatMap((loop) =>
    loop.flatMap(([ax, ay], i) => {
      const [bx, by] = loop[(i + 1) % loop.length];
      return ax < x === bx < x ? [] : [ay + ((x - ax) / (bx - ax)) * (by - ay)];
    }),
  );
  const sorted = ys.sort((a, b) => a - b).map((y) => Math.max(y, above));
  return sorted.reduce((sum, y, i) => sum + (i % 2 ? y - sorted[i - 1] : 0), 0);
}

/** The clamp for an end, as large as what stands around it lets it be. */
function clampFor({ from, to, top, piece }: Held, pieces: readonly Piece[], placed: Metal[]) {
  const others = pieces.flatMap(({ outline }, i) => (i === piece ? [] : outline.flat()));
  // The ones above hang lower than what they hold by nothing: a few places of their lower side will do.
  const edges = placed.flatMap((metal) =>
    Array.from(
      { length: Math.ceil(metal.wide) + 1 },
      (_, i): Point => [metal.x + Math.min(i, metal.wide) - metal.wide / 2, bottom(metal)],
    ),
  );
  const around = [...others, ...edges];
  const over = around.filter(([x, y]) => x > from && x < to && y > top).map(([, y]) => y - top);
  const high = Math.max(CLAMP.least, Math.min(CLAMP.high, Math.min(...over) - AIR));
  const beside = around.filter(([, y]) => y > top - AIR && y < top + high + AIR);
  const left = beside.filter(([x]) => x <= from).map(([x]) => x + AIR);
  const right = beside.filter(([x]) => x >= to).map(([x]) => x - AIR);
  const [a, b] = [
    Math.min(from, Math.max(from - CLAMP.beside, ...left)),
    Math.max(to, Math.min(to + CLAMP.beside, ...right)),
  ];
  return { x: (a + b) / 2, y: top + high / 2, wide: b - a, high, round: Math.min(2.5, high / 2) };
}

/** Where the rod of a clamp goes up: past the other pieces if it can, and near the middle. */
function rodAt({ from, to, piece }: Held, clamp: Metal, pieces: readonly Piece[], above: Rig) {
  const middle = (from + to) / 2;
  const top = clamp.y + clamp.high / 2;
  const others = pieces.filter((_, i) => i !== piece);
  const hidden = (x: number) => {
    const half = ROD / 2 + AIR;
    const met = above.clamps.filter((c) => Math.abs(c.x - x) < c.wide / 2 + half).length;
    const close = above.rods.some((rod) => rod.x !== x && Math.abs(rod.x - x) < APART);
    const gel = others.reduce(
      (sum, { outline }) =>
        sum + Math.max(...[x - half, x, x + half].map((at) => behind(outline, at, top))),
      0,
    );
    // A rod that has to go past something anyway had better do it in the middle than at an edge.
    const aside = Math.abs(x - middle) * (gel || met ? 3 : 0.2);
    return gel + 40 * met + (close ? 60 : 0) + aside;
  };
  const room = Math.max(0, clamp.wide / 2 - ROD);
  const places = Array.from({ length: 41 }, (_, i) => middle + room * (i / 20 - 1));
  const shared = above.rods.map(({ x }) => x).filter((x) => Math.abs(x - middle) <= room);
  return [middle, ...places, ...shared]
    .map((x) => ({ x, cost: hidden(x) }))
    .reduce((best, next) => (next.cost < best.cost - 1e-9 ? next : best)).x;
}

export function rigged(pieces: readonly Piece[]): Rig {
  const held = pieces.flatMap(({ ends, top }, piece): Held[] => {
    const xs = ends.map(([x]) => x).sort((a, b) => a - b);
    return xs.flatMap((x, i) => (i % 2 ? [{ from: xs[i - 1], to: x, top, piece }] : []));
  });
  const highest = Math.max(0, ...held.map(({ top }) => top));
  const rig: Rig = { rail: Math.max(RAIL, highest + CLAMP.high + OVER), rods: [], clamps: [] };
  // From the top down: what hangs under another can go by the same rod.
  for (const end of held.toSorted((a, b) => b.top - a.top)) {
    const clamp = clampFor(end, pieces, rig.clamps);
    const x = rodAt(end, clamp, pieces, rig);
    const high = rig.rail - clamp.y;
    rig.rods.push({ x, y: clamp.y + high / 2, wide: ROD, high, round: 1 });
    rig.clamps.push(clamp);
  }
  return rig;
}

export const railOf = ({ rail }: Rig, left: number, right: number): Metal => ({
  x: (left + right) / 2,
  y: rail,
  wide: right - left,
  high: THICK,
  round: THICK / 2,
});
