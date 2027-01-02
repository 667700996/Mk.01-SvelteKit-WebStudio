/** Takes from a solid whatever its shadows can spare, and puts flesh on the bone that is left. */
import type { Block } from "./block";

/** The 26 places round a cell, and for each of them those that touch it by a face. */
const AROUND = Array.from({ length: 27 }, (_, i) => [
  (i % 3) - 1,
  (Math.floor(i / 3) % 3) - 1,
  Math.floor(i / 9) - 1,
]);
const TOUCHING = AROUND.map((a) =>
  AROUND.flatMap((b, j) =>
    j !== 13 && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) === 1
      ? [j]
      : [],
  ),
);
const FACES = [4, 10, 12, 14, 16, 22];
const SIDES = FACES.map((i) => AROUND[i]);

/** Whether the neighbours of a cell would still hang together without it, close by. */
function spare(near: Uint8Array) {
  const first = FACES.find((i) => near[i]);
  if (first === undefined) return false;
  const stack = [first];
  const seen = new Uint8Array(27);
  seen[first] = 1;
  while (stack.length)
    for (const j of TOUCHING[stack.pop()!])
      if (near[j] && !seen[j]) {
        seen[j] = 1;
        stack.push(j);
      }
  return FACES.every((i) => !near[i] || seen[i]);
}

/** A solid in its block, with room to ask for the neighbours of a cell. */
export interface Body {
  solid: Uint8Array;
  side: number;
  height: number;
}

/** Calls back for every place beside a cell that is in the block. */
function beside(
  { side, height }: Body,
  cell: number,
  steps: readonly (readonly number[])[],
  visit: (at: number, step: number) => void,
) {
  const x = cell % side;
  const y = Math.floor(cell / side) % side;
  const z = Math.floor(cell / side ** 2);
  for (let step = 0; step < steps.length; step++) {
    const u = x + steps[step][0];
    const v = y + steps[step][1];
    const w = z + steps[step][2];
    if (u >= 0 && v >= 0 && w >= 0 && u < side && v < side && w < height)
      visit((w * side + v) * side + u, step);
  }
}

/** Peels a solid from outside, above the cells `under`. A cell goes if its shadows have another
 * cell to cast them, and its neighbours hang together without it. `dark` counts for each place of
 * each shadow how many cells cast it. Returns how many have gone. */
export function peel(
  body: Body,
  dark: Int32Array[],
  { columns }: Block,
  width: number,
  under: number,
) {
  const { solid, side } = body;
  const layer = side * side;
  const near = new Uint8Array(27);
  const casts = (cell: number, k: number) =>
    Math.floor(cell / layer) * width + columns[k][cell % layer];
  const take = (cell: number) => {
    if (dark.some((count, k) => count[casts(cell, k)] < 2)) return false;
    near.fill(0);
    beside(body, cell, AROUND, (at, j) => void (near[j] = solid[at]));
    if (!spare(near)) return false;
    solid[cell] = 0;
    dark.forEach((count, k) => count[casts(cell, k)]--);
    return true;
  };
  const open = (cell: number) => {
    let full = 0;
    beside(body, cell, SIDES, (at) => void (full += solid[at]));
    return full < SIDES.length;
  };
  let gone = 0;
  for (let before = -1; before < gone; ) {
    before = gone;
    const rim: number[] = [];
    for (let cell = under; cell < solid.length; cell++)
      if (solid[cell] && open(cell)) rim.push(cell);
    for (const cell of rim) if (take(cell)) gone++;
  }
  return gone;
}

/** Puts flesh round every cell over `under`, as far as `thick` cells, but never beyond the hull. */
export function fatten(body: Body, hull: Uint8Array, thick: number, under: number) {
  const { solid } = body;
  const reach = Math.ceil(thick);
  const ball: number[][] = [];
  for (let dz = -reach; dz <= reach; dz++)
    for (let dy = -reach; dy <= reach; dy++)
      for (let dx = -reach; dx <= reach; dx++)
        if (Math.hypot(dx, dy, dz) <= thick) ball.push([dx, dy, dz]);
  const bones: number[] = [];
  for (let cell = under; cell < solid.length; cell++) if (solid[cell]) bones.push(cell);
  for (const cell of bones)
    beside(body, cell, ball, (at) => {
      if (hull[at]) solid[at] = 1;
    });
}

/** Where two cells touch along an edge only, a third one joins them, if the shadows allow it. */
export function seal({ solid, side }: Body, hull: Uint8Array) {
  const steps = [1, side, side * side];
  for (let again = true; again; ) {
    again = false;
    for (let cell = 0; cell < solid.length; cell++) {
      const edge = [cell % side === side - 1, Math.floor(cell / side) % side === side - 1];
      for (const [u, v] of [
        [steps[0], steps[1]],
        [steps[1], steps[2]],
        [steps[0], steps[2]],
      ]) {
        if ((edge[0] && u === 1) || (edge[1] && (u === side || v === side))) continue;
        const [a, b, c, d] = [cell, cell + u, cell + v, cell + u + v];
        if (solid[a] !== solid[d] || solid[b] !== solid[c] || solid[a] === solid[b]) continue;
        const add = (solid[a] ? [b, c] : [a, d]).find((at) => hull[at]);
        if (add === undefined) continue;
        solid[add] = 1;
        again = true;
      }
    }
  }
}

/** Fills what is closed in. Flesh can meet again behind a hollow, and then nothing gets into it: neither
 * light, nor what a printer would have to take out of it. */
export function fill({ solid, side, height }: Body) {
  // One empty cell more all round: from there the air gets everywhere it can.
  const wide = side + 2;
  const layer = wide * wide;
  const full = new Uint8Array(layer * (height + 2));
  const each = (row: (from: number, to: number) => void) => {
    for (let z = 0; z < height; z++)
      for (let y = 0; y < side; y++)
        row((z * side + y) * side, ((z + 1) * wide + y + 1) * wide + 1);
  };
  each((from, to) => full.set(solid.subarray(from, from + side), to));
  const steps = [1, -1, wide, -wide, layer, -layer];
  const air = new Int32Array(full.length);
  let met = 1;
  full[0] = 1;
  for (let next = 0; next < met; next++)
    for (let n = 0; n < steps.length; n++) {
      const cell = air[next] + steps[n];
      if (full[cell] !== 0) continue;
      full[cell] = 1;
      air[met++] = cell;
    }
  // Whatever is neither solid nor air is a hollow.
  each((from, to) => {
    for (let x = 0; x < side; x++) if (!full[to + x]) solid[from + x] = 1;
  });
}
