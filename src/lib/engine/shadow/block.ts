/** The block that a solid is cut out of, and the largest solid that all the words leave. */
import type { Drawing } from "./drawing";

/** Which way each word is read, in radians: evenly spread over half a turn. */
export const facing = (word: number, words: number) => (word * Math.PI) / words;

/** Cells along a side of the block that all the words leave between them. It is odd or even as the
 * width is: seen straight on, columns of cells and columns of ink are then the same. */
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

/** The largest solid in one piece: whatever no word forbids, as far as it hangs together with the
 * plinth, through the faces of cells. Counts the cells that darken each place of a shadow. */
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

/** How many pieces of what the words leave hang in the air, once the solid is held. They count as held from now on. */
export function loosePieces({ side, mark, found }: Block) {
  const wide = side + 2;
  const steps = [1, wide, wide * wide];
  let pieces = 0;
  for (let cell = 0; cell < mark.length; cell++) {
    if (mark[cell] !== 1) continue;
    pieces++;
    mark[cell] = 2;
    found[0] = cell;
    for (let next = 0, all = 1; next < all; next++)
      for (const step of steps)
        for (const other of [found[next] - step, found[next] + step])
          if (mark[other] === 1) {
            mark[other] = 2;
            found[all++] = other;
          }
  }
  return pieces;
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

/** How far inside of every word each cell lies, from −0.5 to 0.5, and nought where the edge of a letter
 * runs: the least of what the words say. */
export function insideOf(drawings: Drawing[], side: number) {
  const { width, height } = drawings[0];
  const inside = new Float32Array(side * side * height).fill(0.5);
  drawings.forEach(({ ink, tone }, k) => {
    const cells = tone ?? ink.map((v) => 255 * v);
    const angle = facing(k, drawings.length);
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    for (let i = 0; i < side * side; i++) {
      const x = (i % side) + 0.5 - side / 2;
      const y = Math.floor(i / side) + 0.5 - side / 2;
      // Between the middles of two columns, as much of each as it is near to.
      const at = Math.min(width - 1, Math.max(0, x * c + y * s + width / 2 - 0.5));
      const left = Math.min(width - 2, Math.floor(at));
      const part = at - left;
      for (let z = 0; z < height; z++) {
        const from = z * width + left;
        const deep = (cells[from] * (1 - part) + cells[from + 1] * part) / 255 - 0.5;
        const cell = z * side * side + i;
        if (deep < inside[cell]) inside[cell] = deep;
      }
    }
  });
  return inside;
}
