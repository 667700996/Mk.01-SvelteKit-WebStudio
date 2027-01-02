/**
 * Everything that lived, generation by generation, as the picture needs it: where each cell is, for
 * how long it has been alive, who stands around it, and how high it is to stand out. Nothing here is
 * made up for the look: a cell is deep or light in the picture because of these numbers.
 */
import { AROUND, step, type Field } from "./rule";

/**
 * Numbers for a cell: column, row, generation; how many generations it has lived, two rings of
 * neighbours, its own and the next generation's, and how high it stands.
 */
export const NUMBERS = 7;
/** Heights come in such parts of a cell, and each neighbour lifts a cell by so many of them. */
export const FINE = 16;
const LIFT = 2;
/** The first cells of a garden stand out this far. */
export const HIGHEST = 6.5;

export interface History {
  /** So many numbers for every cell, the oldest generation first. */
  readonly cells: number[];
  /** The oldest generation there is, and the newest. */
  readonly first: number;
  readonly last: number;
  /** Where the cells of a generation begin in the list. One past the newest is the end of it. */
  at(generation: number): number;
  /**
   * Begins again with these generations, the first of them at this time. Heights are for a garden:
   * otherwise a cell stands the higher the more neighbours it has.
   */
  load(line: readonly Field[], first: number, heights?: ArrayLike<number>): void;
  /** Runs on by the rule until this generation is there. Tells whether anything was new. */
  follow(generation: number): boolean;
}

export function createHistory(): History {
  let cells: number[] = [];
  let starts = [0];
  let first = 0;
  let newest: Field | null = null;
  /** For each place of the newest generation: how many generations it has been alive without a gap. */
  let ages = new Uint16Array(0);

  /** The eight places around one, as bits in the order of the rule. */
  const ring = ({ width, height, cells: on }: Field, x: number, y: number) => {
    let bits = 0;
    for (let k = 0; k < 8; k++) {
      const [u, v] = [x + AROUND[k][0], y + AROUND[k][1]];
      if (u >= 0 && v >= 0 && u < width && v < height && on[v * width + u]) bits |= 1 << k;
    }
    return bits;
  };

  const add = (field: Field, heights?: ArrayLike<number>) => {
    const same = newest !== null && ages.length === field.cells.length;
    const older = same ? ages : new Uint16Array(field.cells.length);
    // What comes out in front of the last generation throws its shade on it.
    if (same)
      for (let i = NUMBERS * starts[starts.length - 2]; i < cells.length; i += NUMBERS)
        cells[i + 5] = ring(field, cells[i], cells[i + 1]);
    ages = new Uint16Array(field.cells.length);
    const time = first + starts.length - 1;
    field.cells.forEach((on, i) => {
      if (!on) return;
      ages[i] = older[i] + 1;
      const [x, y] = [i % field.width, Math.floor(i / field.width)];
      const around = ring(field, x, y);
      let near = 0;
      for (let bits = around; bits; bits &= bits - 1) near += 1;
      cells.push(x, y, time, ages[i] - 1, around, 0, heights ? heights[i] : LIFT * near);
    });
    starts.push(cells.length / NUMBERS);
    newest = field;
  };

  return {
    get cells() {
      return cells;
    },
    get first() {
      return first;
    },
    get last() {
      return first + starts.length - 2;
    },
    at: (generation) => starts[Math.min(starts.length - 1, Math.max(0, generation - first))],
    load(line, from, heights) {
      [cells, starts, first, newest] = [[], [0], from, null];
      for (const field of line) add(field, heights);
    },
    follow(generation) {
      const had = starts.length;
      while (newest && first + starts.length - 2 < generation) add(step(newest));
      return starts.length > had;
    },
  };
}
