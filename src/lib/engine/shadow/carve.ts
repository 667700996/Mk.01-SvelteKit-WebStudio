/**
 * One solid with a word in its shadow from each side.
 *
 * Every word says where its shadow may not fall. What all the words leave is the largest solid
 * there can be: where even that one casts no shadow, none could. The rest is a matter of taking
 * away as much again as the shadows can spare, without letting the solid fall apart.
 *
 * That bending the pictures a little helps is from Mitra and Pauly's Shadow Art (2009). Here
 * letters move, and the solid stays in one piece.
 */
import { createBlock, hold, solidOf } from "./block";
import type { Drawing } from "./drawing";
import { type Body, fatten, fill, peel, seal } from "./flesh";

export { brace, type Drawing } from "./drawing";

interface CarveJob {
  drawings: Drawing[];
  /** How thick what is left should be, in cells, wherever the shadows allow it. */
  thick: number;
  /** Rows of plinth. It stays whole, so that the solid can stand, and is not counted below. */
  base: number;
}

interface Carving {
  /** One byte per cell, x first, then y, then upwards: 1 where there is material. */
  solid: Uint8Array;
  side: number;
  height: number;
  /** Cells over the plinth: of the largest solid, of the lightest found, of this one, and the
   * fewest that could cast these shadows. */
  largest: number;
  lightest: number;
  cells: number;
  floor: number;
  /** For each word, the share of its ink that no solid of these cells, in one piece, can darken. */
  missed: number[];
}

const sum = (cells: Uint8Array) => cells.reduce((all, v) => all + v, 0);

/** The share of the word over the plinth that no cell darkens. */
export function lostOf({ ink, aside, width }: Drawing, dark: ArrayLike<number>, base: number) {
  let [wanted, lit] = [0, 0];
  for (let at = base * width; at < ink.length; at++)
    if (ink[at] && !aside?.[at]) {
      wanted++;
      if (!dark[at]) lit++;
    }
  return wanted ? lit / wanted : 0;
}

/** In every layer, no fewer cells than the widest of its shadows is wide. */
function fewest(dark: Int32Array[], { width, height }: Drawing, base: number) {
  let floor = 0;
  for (let z = base; z < height; z++)
    floor += Math.max(
      ...dark.map((count) => count.subarray(z * width, (z + 1) * width).filter(Boolean).length),
    );
  return floor;
}

export function carve({ drawings, thick, base }: CarveJob): Carving {
  const { width, height } = drawings[0];
  const block = createBlock(drawings.length, width, height);
  const { side } = block;
  const { dark, cells: all } = hold(drawings, block);
  const hull = solidOf(block);
  const under = base * side * side;
  const plinth = sum(hull.subarray(0, under));
  const missed = drawings.map((drawing, k) => lostOf(drawing, dark[k], base));
  const floor = fewest(dark, drawings[0], base);

  const body: Body = { solid: hull.slice(), side, height };
  const largest = all - plinth;
  const lightest = largest - peel(body, dark, block, width, under);
  if (thick > 0) fatten(body, hull, thick, under);
  seal(body, hull);
  fill(body);
  const cells = sum(body.solid) - plinth;
  return { ...body, largest, lightest, cells, floor, missed };
}
