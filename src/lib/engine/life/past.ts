/**
 * Life backwards. Many patterns, or none, become a given one, and no formula names them: each cell
 * asks something of the nine that made it, and a pattern is looked for that suits all.
 *
 * There are two ways to look. Where a pattern is narrow, all its pasts are gone through at once,
 * column by column: see columns.ts. What that costs quadruples with every row, and pasts grow. So
 * for anything higher a solver looks for one of them. The first says no for certain, the second only that it
 * has found none yet.
 */
import { createSolver, type Solver } from "../ground/logic";
import { mulberry32, type Random } from "../random";
import { columns, rowsIn, type Room } from "./columns";
import { AROUND, clausesFor, EITHER, type Field } from "./rule";

export { EITHER };

const CLAUSES = [clausesFor(0), clausesFor(1)];
/** Cells a pattern may be larger than what it becomes, at most: sideways, and up and down. */
export const ROOM = { x: 3, y: 5 };
/** A past spreads one cell further with every generation, as far as there is room. */
export const roomFor = (back: number): Room => ({
  side: Math.max(0, ROOM.x - back),
  end: Math.max(0, ROOM.y - back),
});
/**
 * Up to so many rows all pasts at once take hardly longer than the solver takes to find one, and the
 * emptiest of many is smaller than that one: docs/tools/life-proof.mjs has both.
 */
export const NARROW = 7;
/** Whether the pasts of this, so many generations back, can be gone through in no time. */
export const within = (field: Field, back: number, narrow = NARROW) =>
  rowsIn(field, roomFor(back)) <= narrow;
/** Of so many pasts drawn by lot the emptiest is taken: it is more likely to have one of its own. */
const DRAWN = 32;
/** Conflicts before a generation is given up, and how many of its siblings are tried. */
const PATIENCE = 6000;
const SIBLINGS = 4;

/** A part of a field that can be solved without the rest of it. */
export interface Plot {
  x: number;
  y: number;
  /** What grew there, with room around it. */
  goal: Field;
}

/**
 * Cuts a pattern into plots. Two of them are far enough apart when no cell sees both, however far
 * their pasts spread within their room.
 */
export function plotsOf({ width, height, cells }: Field): Plot[] {
  const seen = new Uint8Array(cells.length);
  let boxes: [left: number, top: number, right: number, bottom: number][] = [];
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i] || seen[i]) continue;
    const box: (typeof boxes)[number] = [width, height, 0, 0];
    const stack = [i];
    seen[i] = 1;
    while (stack.length) {
      const at = stack.pop()!;
      const [x, y] = [at % width, Math.floor(at / width)];
      box[0] = Math.min(box[0], x - ROOM.x);
      box[1] = Math.min(box[1], y - ROOM.y);
      box[2] = Math.max(box[2], x + ROOM.x);
      box[3] = Math.max(box[3], y + ROOM.y);
      for (const [dx, dy] of AROUND) {
        const [u, v] = [x + dx, y + dy];
        const to = v * width + u;
        if (u < 0 || v < 0 || u >= width || v >= height || !cells[to] || seen[to]) continue;
        seen[to] = 1;
        stack.push(to);
      }
    }
    // Whatever is too near becomes one with it, and the larger box may be near another.
    let mine = box;
    for (;;) {
      const near = boxes.findIndex(
        ([l, t, r, b]) =>
          l - mine[2] <= 2 && mine[0] - r <= 2 && t - mine[3] <= 2 && mine[1] - b <= 2,
      );
      if (near < 0) break;
      const [other] = boxes.splice(near, 1);
      mine = [
        Math.min(mine[0], other[0]),
        Math.min(mine[1], other[1]),
        Math.max(mine[2], other[2]),
        Math.max(mine[3], other[3]),
      ];
    }
    boxes = [...boxes, mine];
  }
  boxes.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return boxes.map(([left, top, right, bottom]) => {
    const goal: Field = {
      width: right - left + 1,
      height: bottom - top + 1,
      cells: new Uint8Array((right - left + 1) * (bottom - top + 1)),
    };
    for (let y = Math.max(0, top); y <= Math.min(height - 1, bottom); y++)
      for (let x = Math.max(0, left); x <= Math.min(width - 1, right); x++)
        goal.cells[(y - top) * goal.width + x - left] = cells[y * width + x];
    return { x: left, y: top, goal };
  });
}

/** Asks for a pattern that becomes this one, within the same plot, this many generations back. */
function ask({ width, height, cells }: Field, back: number, random: Random): Solver {
  const solver = createSolver(width * height);
  const { side, end } = roomFor(back);
  for (let v = 0; v < width * height; v++) {
    solver.lean(v, 0, 1e-3 * random());
    const [x, y] = [v % width, Math.floor(v / width)];
    if (x < side || y < end || x >= width - side || y >= height - end) solver.add([2 * v + 1]);
  }
  // One cell further out as well: nothing may be born there.
  for (let y = -1; y <= height; y++)
    for (let x = -1; x <= width; x++) {
      const inside = x >= 0 && y >= 0 && x < width && y < height;
      const wanted = inside ? cells[y * width + x] : 0;
      if (wanted === EITHER) continue;
      for (const clause of CLAUSES[wanted]) {
        const literals: number[] = [];
        let holds = false;
        for (const [place, alive] of clause) {
          const [u, v] = [x + AROUND[place][0], y + AROUND[place][1]];
          if (u < 0 || v < 0 || u >= width || v >= height) holds ||= !alive;
          else literals.push(2 * (v * width + u) + (alive ? 0 : 1));
        }
        if (!holds) solver.add(literals);
      }
    }
  return solver;
}

/** One way to look for the pasts of a pattern, one after another. */
interface Search {
  /** Another past; null if there is none, for certain; or "open" if it was given up. */
  another(): Generator<void, Field | null | "open">;
  readonly conflicts: number;
}

const alive = ({ cells }: Field) => cells.reduce((sum, on) => sum + on, 0);

/** All pasts at once. What was worked out for the first serves for every other. */
function byColumns(goal: Field, back: number, random: Random): Search {
  let draw: ((random: Random) => Field) | null | undefined;
  return {
    conflicts: 0,
    *another() {
      if (draw === undefined) draw = yield* columns(goal, roomFor(back));
      if (!draw) return null;
      let best = draw(random);
      for (let i = 1; i < DRAWN; i++) {
        const other = draw(random);
        if (alive(other) < alive(best)) best = other;
      }
      return best;
    },
  };
}

/** One after another, each found by trial. The asking takes a while too, so it waits for the first. */
function bySolver(goal: Field, back: number, random: Random): Search {
  let solver: Solver | undefined;
  return {
    get conflicts() {
      return solver?.conflicts ?? 0;
    },
    *another() {
      solver ??= ask(goal, back, random);
      for (let spent = 0; spent < PATIENCE; spent += 500) {
        const answer = solver.search(500);
        if (answer === "no") return null;
        if (answer === "yes") {
          const field = { ...goal, cells: solver.values.slice() };
          // The next one from here has to be another, and starts elsewhere.
          solver.add(
            Array.from(field.cells, (on, v) => (on ? 2 * v + 1 : -1)).filter((l) => l >= 0),
          );
          for (let v = 0; v < field.cells.length; v++)
            solver.lean(v, random() < 0.1 ? 1 : 0, random());
          return field;
        }
        yield;
      }
      return "open";
    },
  };
}

export interface Past {
  /** The goal, what became it, what became that, and so on. */
  line: Field[];
  conflicts: number;
  /** All there could be was gone through, and nothing within the room becomes the goal. */
  none: boolean;
}

/** What is known on the way: the line comes whenever it has grown. */
export interface Sofar {
  conflicts: number;
  line?: Field[];
}

export interface Errand {
  far: number;
  /** Conflicts it may cost, and patterns whose pasts are asked for. */
  effort: number;
  seed: number;
  /** Up to so many rows are gone through column by column: another number is for comparing. */
  narrow?: number;
}

/**
 * Goes back as many generations as it is asked to, or as far as it gets for the effort. A pattern
 * with no past of its own, or none that is found, is left for a sibling.
 */
export function* past(
  goal: Field,
  { far, effort, seed, narrow = NARROW }: Errand,
): Generator<Sofar, Past> {
  const random = mulberry32(seed);
  const search = (field: Field, back: number) =>
    (within(field, back, narrow) ? byColumns : bySolver)(field, back, random);
  const line = [{ field: goal, search: search(goal, 1), tries: 0 }];
  let best = [goal];
  let [conflicts, asked] = [0, 1];
  let none = false;
  while (line.length && best.length <= far && conflicts < effort && asked < effort / 1000) {
    const top = line[line.length - 1];
    const had = top.search.conflicts;
    let answer: Field | null | "open" = "open";
    if (top.tries < SIBLINGS || line.length === 1) {
      const work = top.search.another();
      let step = work.next();
      for (; !step.done; step = work.next())
        yield { conflicts: conflicts + top.search.conflicts - had };
      answer = step.value;
    }
    top.tries += 1;
    conflicts += top.search.conflicts - had;
    if (answer === null || answer === "open") {
      // The word itself is never given up, unless it has no past at all.
      if (line.length > 1) line.pop();
      else if (answer === null) {
        none = best.length === 1;
        break;
      }
      continue;
    }
    line.push({ field: answer, search: search(answer, line.length + 1), tries: 0 });
    asked += 1;
    if (line.length > best.length) {
      best = line.map((one) => one.field);
      yield { conflicts, line: best };
    }
  }
  return { line: best, conflicts, none };
}
