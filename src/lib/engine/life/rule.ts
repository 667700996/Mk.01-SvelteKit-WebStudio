/** Conway's Life: the rule forwards, and the same rule as clauses, for a solver to read backwards. */

export interface Field {
  width: number;
  height: number;
  /** 1 for a live cell, row by row from the top. */
  cells: Uint8Array;
}

/** For a cell of a goal that may come out alive or dead. */
export const EITHER = 2;

/** Whether a cell lives next, from its own state and how many of its eight neighbours live. */
export const lives = (self: number, neighbours: number) =>
  neighbours === 3 || (neighbours === 2 && self === 1);

/** One generation. Beyond the edges nothing lives. */
export function step({ width, height, cells }: Field): Field {
  const next = new Uint8Array(cells.length);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let v = Math.max(0, y - 1); v <= Math.min(height - 1, y + 1); v++)
        for (let u = Math.max(0, x - 1); u <= Math.min(width - 1, x + 1); u++)
          sum += cells[v * width + u];
      const self = cells[y * width + x];
      next[y * width + x] = lives(self, sum - self) ? 1 : 0;
    }
  return { width, height, cells: next };
}

/** A place in a neighbourhood, 0 to 7 around the cell and 8 for the cell itself, and a state. */
export type Term = [place: number, alive: 0 | 1];

/** Where the nine places are. */
export const AROUND = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
  [0, 0],
] as const;

/**
 * What must have been for a cell to be alive, or dead, now: clauses, each a list of terms of which
 * at least one holds. They are the prime ones. Each says no to a few places in given states that
 * settle the matter whatever the others are, and to no more places than that takes. So the solver
 * concludes as early as a neighbourhood allows.
 */
export function clausesFor(alive: 0 | 1): Term[][] {
  /** So many alive, so many dead, the cell itself in this state: is the wrong outcome certain? */
  const settles = (up: number, down: number, self: number | null) => {
    if (up < 0 || down < 0) return false;
    for (let n = up; n <= 8 - down; n++)
      for (const own of self === null ? [0, 1] : [self])
        if (lives(own, n) === (alive === 1)) return false;
    return true;
  };
  const clauses: Term[][] = [];
  for (const self of [null, 0, 1])
    for (let up = 0; up <= 8; up++)
      for (let down = 0; up + down <= 8; down++) {
        if (!settles(up, down, self)) continue;
        if (settles(up - 1, down, self) || settles(up, down - 1, self)) continue;
        if (self !== null && settles(up, down, null)) continue;
        // Every way to place them: 0 for a place that does not matter, 1 for alive, 2 for dead.
        const deal = (place: number, ups: number, downs: number, terms: Term[]) => {
          if (ups + downs > 8 - place) return;
          if (place === 8)
            return void clauses.push(self === null ? terms : [...terms, [8, self ? 0 : 1]]);
          deal(place + 1, ups, downs, terms);
          if (ups) deal(place + 1, ups - 1, downs, [...terms, [place, 0]]);
          if (downs) deal(place + 1, ups, downs - 1, [...terms, [place, 1]]);
        };
        deal(0, up, down, []);
      }
  return clauses;
}
