/**
 * One solid with a word in its shadow from each side.
 *
 * Every word says where its shadow may not fall, so whatever stands in the way of that light has
 * to go. What is left when all the words have had their say is the largest solid there can be:
 * where even that one casts no shadow, none could. The rest is a matter of taking away as much
 * again as the shadows can spare, without letting the solid fall apart.
 *
 * That three pictures may contradict each other, and that bending them a little helps, is from
 * Mitra and Pauly's Shadow Art (2009). Here letters move, and the solid stays in one piece.
 */

/** Cells of ink, 0 or 1, row 0 at the bottom. The first rows are dark all across: the plinth. */
export interface Drawing {
  ink: Uint8Array;
  width: number;
  height: number;
}

export interface CarveJob {
  drawings: Drawing[];
  /** How thick what is left should be, in cells, wherever the shadows allow it. */
  thick: number;
  /** Rows of plinth. It stays whole, so that the solid can stand, and is not counted below. */
  base: number;
}

export interface Carving {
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

/** Which way each word is read, in radians: evenly spread over half a turn. */
export const facing = (word: number, words: number) => (word * Math.PI) / words;

/**
 * Cells along a side of the block that all the words leave between them. It is odd or even as the
 * width is: seen straight on, columns of cells and columns of ink are then the same.
 */
export function sideOf(width: number, words: number) {
  const side = words < 3 ? width : Math.ceil(width / Math.cos(Math.PI / 6));
  return side + ((side - width) & 1);
}

/** For every cell of a layer, the column of a drawing whose light passes through it. Or -1. */
export function columnsOf(side: number, width: number, angle: number) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return Int16Array.from({ length: side * side }, (_, i) => {
    const x = (i % side) + 0.5 - side / 2;
    const y = Math.floor(i / side) + 0.5 - side / 2;
    const at = Math.floor(x * c + y * s + width / 2 + 1e-9);
    return at < 0 || at >= width ? -1 : at;
  });
}

/**
 * Joins the pieces of a drawing that would hang in the air. A solid in one piece casts a shadow in
 * one piece, so the dot of an i cannot be had without a bridge to it. Returns how many it took.
 */
export function brace({ ink, width, height }: Drawing, wide = 2) {
  let bridges = 0;
  for (;;) {
    const held = new Uint8Array(ink.length);
    const stack: number[] = [];
    const visit = (i: number) => {
      if (ink[i] && !held[i]) {
        held[i] = 1;
        stack.push(i);
      }
    };
    for (let x = 0; x < width; x++) visit(x);
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % width;
      if (x > 0) visit(i - 1);
      if (x < width - 1) visit(i + 1);
      if (i >= width) visit(i - width);
      if (i < width * (height - 1)) visit(i + width);
    }
    // The shortest way straight down from ink that hangs to ink that is held.
    let best: { x: number; from: number; to: number } | null = null;
    for (let x = 0; x < width; x++) {
      let below = -1;
      for (let y = 0; y < height; y++) {
        const i = y * width + x;
        if (!ink[i]) continue;
        if (held[i]) below = y;
        else if (!best || y - below < best.to - best.from) best = { x, from: below, to: y };
      }
    }
    if (!best) return bridges;
    bridges++;
    const left = Math.max(0, Math.min(width - wide, best.x - (wide >> 1)));
    for (let y = best.from; y <= best.to; y++)
      for (let x = left; x < left + wide; x++) ink[Math.max(0, y) * width + x] = 1;
  }
}

/** A block to look for solids in, again and again: its rays, and room to work. */
export interface Block {
  side: number;
  height: number;
  columns: Int16Array[];
  /** The cells of a layer that lie in the light of every word, column by column of the first. */
  inside: Int32Array;
  /** Where each of those columns begins. */
  begins: Int32Array;
  /** For each word, the column of ink that every such cell meets. */
  met: Int16Array[];
  /** The same, by the place of the cell in its layer. */
  at: Int16Array[];
  mark: Uint8Array;
  found: Int32Array;
}

export function createBlock(words: number, width: number, height: number): Block {
  const side = sideOf(width, words);
  // One cell more all round, never filled, so that nothing has to ask whether it is at the edge.
  const wide = side + 2;
  const columns = Array.from({ length: words }, (_, k) => columnsOf(side, width, facing(k, words)));
  const all = [...columns[0].keys()]
    .filter((i) => columns.every((column) => column[i] >= 0))
    .sort((a, b) => columns[0][a] - columns[0][b] || a - b);
  const inside = Int32Array.from(all, (i) => (Math.floor(i / side) + 1) * wide + (i % side) + 1);
  const met = columns.map((column) => Int16Array.from(all, (i) => column[i]));
  const begins = new Int32Array(width + 1);
  for (const column of met[0]) begins[column + 1]++;
  for (let i = 0; i < width; i++) begins[i + 1] += begins[i];
  return {
    side,
    height,
    columns,
    inside,
    begins,
    met,
    at: met.map((column) => {
      const at = new Int16Array(wide * wide).fill(-1);
      inside.forEach((cell, i) => (at[cell] = column[i]));
      return at;
    }),
    mark: new Uint8Array(wide * wide * (height + 2)),
    found: new Int32Array(all.length * height),
  };
}

/**
 * The largest solid in one piece: whatever no word forbids, as far as it hangs together with the
 * plinth, through the faces of cells. Counts how many of its cells darken each place of each
 * shadow.
 */
export function hold(drawings: Drawing[], block: Block) {
  const { side, height, inside, begins, met, at, mark, found } = block;
  const { width } = drawings[0];
  const wide = side + 2;
  const layer = wide * wide;
  // 1 where no word forbids, and 2 once it hangs together with the plinth.
  mark.fill(0);
  const [first, second = first, third = second] = drawings.map(({ ink }) => ink);
  const [, two = met[0], three = two] = met;
  for (let z = 0; z < height; z++) {
    const row = z * width;
    const above = (z + 1) * layer;
    for (let column = 0; column < width; column++) {
      if (!first[row + column]) continue;
      for (let i = begins[column]; i < begins[column + 1]; i++)
        if (second[row + two[i]] && third[row + three[i]]) mark[above + inside[i]] = 1;
    }
  }
  let cells = 0;
  const visit = (cell: number) => {
    if (mark[cell] !== 1) return;
    mark[cell] = 2;
    found[cells++] = cell;
  };
  for (const cell of inside) visit(layer + cell);
  for (let next = 0; next < cells; next++) {
    const cell = found[next];
    visit(cell - 1);
    visit(cell + 1);
    visit(cell - wide);
    visit(cell + wide);
    visit(cell - layer);
    visit(cell + layer);
  }
  const dark = drawings.map(() => new Int32Array(width * height));
  for (let i = 0; i < cells; i++) {
    const z = Math.floor(found[i] / layer);
    const cell = found[i] - z * layer;
    for (let k = 0; k < dark.length; k++) dark[k][(z - 1) * width + at[k][cell]]++;
  }
  return { dark, cells };
}

/** The solid that was last held, a byte for each cell, without the empty ones round it. */
export function solidOf({ side, height, mark }: Block) {
  const wide = side + 2;
  const solid = new Uint8Array(side * side * height);
  for (let z = 0; z < height; z++)
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++)
        solid[(z * side + y) * side + x] = mark[((z + 1) * wide + y + 1) * wide + x + 1] >> 1;
  return solid;
}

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

/** Where two cells touch along an edge only, a third one joins them, if the shadows allow it. */
function seal(solid: Uint8Array, hull: Uint8Array, side: number) {
  const steps = [1, side, side * side];
  let more = 0;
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
        more++;
        again = true;
      }
    }
  }
  return more;
}

export function carve({ drawings, thick, base }: CarveJob): Carving {
  const { width, height } = drawings[0];
  const words = drawings.length;
  const block = createBlock(words, width, height);
  const { side, columns } = block;
  const layer = side * side;
  const { dark, cells: all } = hold(drawings, block);
  const hull = solidOf(block);
  const under = base * layer;
  const largest = all - hull.subarray(0, under).reduce((sum, v) => sum + v, 0);
  const missed = drawings.map(({ ink }, k) => {
    let [wanted, lit] = [0, 0];
    for (let at = base * width; at < ink.length; at++)
      if (ink[at]) {
        wanted++;
        if (!dark[k][at]) lit++;
      }
    return wanted ? lit / wanted : 0;
  });
  let floor = 0;
  for (let z = base; z < height; z++)
    floor += Math.max(
      ...dark.map((count) => count.subarray(z * width, (z + 1) * width).filter(Boolean).length),
    );

  // Peels it from outside. A cell goes if every shadow it is in has another cell to cast it,
  // and if its neighbours do not need it to hang together.
  const solid = hull.slice();
  const near = new Uint8Array(27);
  let cells = largest;
  const peel = (cell: number) => {
    const [x, y, z] = [cell % side, Math.floor(cell / side) % side, Math.floor(cell / layer)];
    if (columns.some((column, k) => dark[k][z * width + column[cell % layer]] < 2)) return false;
    AROUND.forEach(([dx, dy, dz], j) => {
      const inside =
        x + dx >= 0 &&
        x + dx < side &&
        y + dy >= 0 &&
        y + dy < side &&
        z + dz >= 0 &&
        z + dz < height;
      near[j] = inside ? solid[cell + dx + dy * side + dz * layer] : 0;
    });
    if (!spare(near)) return false;
    solid[cell] = 0;
    cells--;
    columns.forEach((column, k) => dark[k][z * width + column[cell % layer]]--);
    return true;
  };
  const open = (cell: number) => {
    const [x, y] = [cell % side, Math.floor(cell / side) % side];
    return (
      x === 0 ||
      y === 0 ||
      x === side - 1 ||
      y === side - 1 ||
      cell < layer ||
      cell >= layer * (height - 1) ||
      !solid[cell - 1] ||
      !solid[cell + 1] ||
      !solid[cell - side] ||
      !solid[cell + side] ||
      !solid[cell - layer] ||
      !solid[cell + layer]
    );
  };
  for (let gone = 1; gone; ) {
    gone = 0;
    const rim: number[] = [];
    for (let cell = under; cell < solid.length; cell++)
      if (solid[cell] && open(cell)) rim.push(cell);
    for (const cell of rim) if (peel(cell)) gone++;
  }
  const lightest = cells;

  // Puts flesh on it again, never beyond the largest.
  if (thick > 0) {
    const reach = Math.ceil(thick);
    const ball: number[][] = [];
    for (let dz = -reach; dz <= reach; dz++)
      for (let dy = -reach; dy <= reach; dy++)
        for (let dx = -reach; dx <= reach; dx++)
          if (Math.hypot(dx, dy, dz) <= thick) ball.push([dx, dy, dz]);
    const bones: number[] = [];
    for (let cell = under; cell < solid.length; cell++) if (solid[cell]) bones.push(cell);
    for (const cell of bones) {
      const [x, y, z] = [cell % side, Math.floor(cell / side) % side, Math.floor(cell / layer)];
      for (const [dx, dy, dz] of ball) {
        if (x + dx < 0 || x + dx >= side || y + dy < 0 || y + dy >= side) continue;
        if (z + dz < 0 || z + dz >= height) continue;
        const at = cell + dx + dy * side + dz * layer;
        if (hull[at] && !solid[at]) {
          solid[at] = 1;
          cells++;
        }
      }
    }
  }
  cells += seal(solid, hull, side);
  return { solid, side, height, largest, lightest, cells, floor, missed };
}
