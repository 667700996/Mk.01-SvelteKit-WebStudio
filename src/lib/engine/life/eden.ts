/**
 * A Garden of Eden: a pattern that nothing can become, so that it can only stand at a beginning.
 *
 * That a search found nothing proves little. This one writes down every clause it learns on its way
 * to "no", and a second program, which shares no line with the solver, goes through them one by one.
 */
import { AROUND, clausesFor, lives, type Field } from "./rule";
import { createSolver } from "../ground/logic";

export interface Proof {
  /** Whose past is asked for. Nothing is assumed about the cells around it. */
  field: Field;
  /** Learned clauses, end to end, each with its length in front. The last one is empty. */
  lemmas: Int32Array;
}

/** The nine cells of the past that decide about a cell, as variables. The past is wider by a ring. */
const around = ({ width }: Field, x: number, y: number) =>
  AROUND.map(([dx, dy]) => (y + dy + 1) * (width + 2) + x + dx + 1);

/** What the field asks of its past: every clause of the rule, at every cell. */
function* asked(field: Field) {
  const rules = [clausesFor(0), clausesFor(1)];
  for (let y = 0; y < field.height; y++)
    for (let x = 0; x < field.width; x++) {
      const places = around(field, x, y);
      for (const terms of rules[field.cells[y * field.width + x]])
        yield terms.map(([place, alive]) => 2 * places[place] + (alive ? 0 : 1));
    }
}

/** Rows of a garden that is grown here: as high as the letters. */
export const TALL = 7;
/** How many gardens are grown side by side. */
const BEDS = 24;

export interface Growth {
  /** Column by column. The last one may be short: whatever stands there, it is impossible. */
  cells: number[];
  /** In how many ways a past of these cells can end at the edge where they grow. */
  left: number;
}

/**
 * Grows a garden cell by cell. A past is read along with it, column by column, and all that the
 * cells to come can still see of it are its last two columns and three cells: `2 (TALL + 2) + 3`
 * bits. So one bit for each such ending holds every past there could be. Each new cell, alive or
 * dead, rules some out, and the gardens with the fewest endings go on. At none, nothing can have
 * come before.
 */
export function* grow(): Generator<Growth> {
  const rows = TALL + 2;
  const bits = 2 * rows + 2;
  const words = 2 ** (bits - 5);
  /** For every ending, with an older cell dead or alive: does the middle cell live next? */
  const next = [0, 1].map((oldest) => {
    const table = new Uint32Array(words);
    for (let s = 0; s < 2 ** bits; s++) {
      const at = (place: number) => (place === 2 * rows + 2 ? oldest : (s >> place) & 1);
      let sum = 0;
      for (const column of [0, rows, 2 * rows])
        for (const row of [0, 1, 2]) sum += at(column + row);
      const self = at(rows + 1);
      if (lives(self, sum - self)) table[s >>> 5] |= 1 << (s & 31);
    }
    return table;
  });
  /** Each of sixteen bits, twice. */
  const twice = Uint32Array.from({ length: 65536 }, (_, half) => {
    let wide = 0;
    for (let i = 0; i < 16; i++) if ((half >> i) & 1) wide |= 3 << (2 * i);
    return wide;
  });
  const ones = (v: number) => {
    v -= (v >>> 1) & 0x55555555;
    v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
    return Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
  };

  type Bed = { pasts: Uint32Array; cells: number[]; left: number };
  const spare: Uint32Array[] = [];
  const blank = () => spare.pop() ?? new Uint32Array(words);
  /** The pasts one cell on: those that make the new cell dead, those that make it alive, or both. */
  const on = (from: Uint32Array, wanted: 0 | 1 | null) => {
    const to = blank();
    const half = words / 2;
    let left = 0;
    for (let i = 0; i < words; i++) {
      const [dead, alive] = [from[i >> 1], from[half + (i >> 1)]];
      const shift = 16 * (i & 1);
      let a = twice[(dead >>> shift) & 65535];
      let b = twice[(alive >>> shift) & 65535];
      if (wanted === 1) {
        a &= next[0][i];
        b &= next[1][i];
      } else if (wanted === 0) {
        a &= ~next[0][i];
        b &= ~next[1][i];
      }
      to[i] = a | b;
      left += ones(a | b);
    }
    return { pasts: to, left };
  };

  let beds: Bed[] = [
    { pasts: new Uint32Array(words).fill(0xffffffff), cells: [], left: 2 ** bits },
  ];
  for (;;) {
    for (let row = 0; row < rows; row++) {
      let grown: Bed[] = [];
      for (const { pasts, cells } of beds) {
        // Past the last row the garden asks nothing.
        const options = row < TALL ? ([0, 1] as const) : ([null] as const);
        for (const cell of options)
          grown.push({ ...on(pasts, cell), cells: cell === null ? cells : [...cells, cell] });
        spare.push(pasts);
      }
      // Two with as many pasts left are the same garden, more often than not.
      grown.sort((a, b) => a.left - b.left);
      const kept = grown.filter((bed, i) => row >= TALL || bed.left !== grown[i - 1]?.left);
      for (const bed of grown) if (!kept.includes(bed)) spare.push(bed.pasts);
      grown = kept;
      for (const { pasts } of grown.splice(BEDS)) spare.push(pasts);
      beds = grown;
      yield { cells: beds[0].cells, left: beds[0].left };
      if (!beds[0].left) return;
    }
  }
}

/** A garden as a field. */
export function fieldOf({ cells }: Growth): Field {
  const width = Math.max(1, Math.ceil(cells.length / TALL));
  const field = { width, height: TALL, cells: new Uint8Array(width * TALL) };
  cells.forEach((on, i) => {
    field.cells[(i % TALL) * width + Math.floor(i / TALL)] = on;
  });
  return field;
}

/** Looks for any past at all: a proof that there is none, or null if there is one, or none in time. */
export function* eden(field: Field, effort: number): Generator<number, Proof | null> {
  const lemmas: number[] = [];
  const solver = createSolver((field.width + 2) * (field.height + 2), (clause) => {
    lemmas.push(clause.length, ...clause);
  });
  for (const clause of asked(field)) solver.add(clause);
  while (solver.conflicts < effort) {
    const answer = solver.search(500);
    if (answer === "yes") return null;
    if (answer === "no") return { field, lemmas: Int32Array.from(lemmas) };
    yield solver.conflicts;
  }
  return null;
}

/**
 * Goes through a proof. The clauses of the rule are checked against all 512 neighbourhoods. Then
 * each lemma has to follow at once from those before it: say that it is false, draw the plain
 * conclusions, and something must break. Gives the steps so far, and then whether they reach the end.
 */
export function* verify({ field, lemmas }: Proof): Generator<number, boolean> {
  const variables = (field.width + 2) * (field.height + 2);
  for (const alive of [0, 1] as const)
    for (const terms of clausesFor(alive))
      for (let states = 0; states < 512; states++) {
        const on = (place: number) => (states >> place) & 1;
        const neighbours = [0, 1, 2, 3, 4, 5, 6, 7].reduce((sum, place) => sum + on(place), 0);
        // Whatever leads to this state has to satisfy the clause.
        if (lives(on(8), neighbours) !== (alive === 1)) continue;
        if (!terms.some(([place, wanted]) => on(place) === wanted)) return false;
      }

  /** Every clause with its length in front. The two literals after that are watched. */
  let block = new Int32Array(1 << 20);
  let used = 0;
  const watched: number[][] = Array.from({ length: 2 * variables }, () => []);
  const truth = new Int8Array(2 * variables); // 1 true, -1 false, by literal
  const order: number[] = [];
  const hold = (literal: number) => {
    if (truth[literal]) return truth[literal] > 0;
    truth[literal] = 1;
    truth[literal ^ 1] = -1;
    order.push(literal);
    return true;
  };
  /** Draws the conclusions from `from` on. False as soon as something breaks. */
  const conclude = (from: number) => {
    for (let at = from; at < order.length; at++) {
      const lost = order[at] ^ 1;
      const list = watched[lost];
      let kept = 0;
      for (let i = 0; i < list.length; i++) {
        const clause = list[i];
        list[kept++] = clause;
        const other = block[clause + 1] === lost ? block[clause + 2] : block[clause + 1];
        if (truth[other] > 0) continue;
        const end = clause + block[clause];
        let spare = clause + 3;
        while (spare <= end && truth[block[spare]] < 0) spare++;
        if (spare <= end) {
          block[clause + 1] = other;
          block[clause + 2] = block[spare];
          block[spare] = lost;
          watched[block[clause + 2]].push(clause);
          kept -= 1;
        } else if (!hold(other)) {
          while (++i < list.length) list[kept++] = list[i];
          list.length = kept;
          return false;
        }
      }
      list.length = kept;
    }
    return true;
  };
  /** Adds a clause. False when nothing is left that could satisfy it. */
  const add = (given: number[]) => {
    if (given.some((literal) => truth[literal] > 0)) return true;
    const clause = given.filter((literal) => !truth[literal]);
    if (clause.length < 2) return clause.length === 1 && hold(clause[0]);
    if (used + clause.length >= block.length) {
      const larger = new Int32Array(2 * block.length);
      larger.set(block);
      block = larger;
    }
    watched[clause[0]].push(used);
    watched[clause[1]].push(used);
    block[used] = clause.length;
    block.set(clause, used + 1);
    used += 1 + clause.length;
    return true;
  };

  for (const clause of asked(field)) if (!add(clause)) return true;
  let certain = 0;
  let steps = 0;
  for (let at = 0; at < lemmas.length; at += 1 + lemmas[at]) {
    const lemma = [...lemmas.subarray(at + 1, at + 1 + lemmas[at])];
    if (!conclude(certain)) return true;
    certain = order.length;
    steps += 1;
    const follows = !lemma.every((literal) => hold(literal ^ 1)) || !conclude(certain);
    while (order.length > certain) {
      const literal = order.pop()!;
      truth[literal] = truth[literal ^ 1] = 0;
    }
    if (!follows) return false;
    if (steps % 64 === 0) yield steps;
    if (!add(lemma)) return true;
  }
  return false;
}
