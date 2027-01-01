/**
 * Life backwards. Many patterns, or none, become a given one, and no formula names them: each cell
 * asks something of the nine that made it, and a solver looks for a pattern that suits all.
 */
import { mulberry32, type Random } from "../random";
import { AROUND, clausesFor, type Field } from "./rule";
import { createSolver, type Solver } from "../ground/logic";

const CLAUSES = [clausesFor(0), clausesFor(1)];
/** Cells a pattern may be larger than what it becomes, at most: sideways, and up and down. */
export const ROOM = { x: 3, y: 5 };
/** For a cell of the goal that may come out alive or dead. */
export const EITHER = 2;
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
  const [side, end] = [Math.max(0, ROOM.x - back), Math.max(0, ROOM.y - back)];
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

export interface Past {
  /** The goal, what became it, what became that, and so on. */
  line: Field[];
  conflicts: number;
  steps: number;
}

/**
 * Goes back as many generations as it is asked to, or as far as it gets for the effort. A pattern
 * with no past of its own, or none that is found, is left for a sibling.
 */
export function* past(
  goal: Field,
  { far, effort, seed }: { far: number; effort: number; seed: number },
): Generator<{ far: number; conflicts: number }, Past> {
  const random = mulberry32(seed);
  const line = [{ field: goal, solver: ask(goal, 1, random), tries: 0 }];
  let best = [goal];
  let [conflicts, steps] = [0, 0];
  while (line.length && best.length <= far && conflicts < effort) {
    const top = line[line.length - 1];
    const [had, walked] = [top.solver.conflicts, top.solver.steps];
    let answer: ReturnType<Solver["search"]> = "open";
    if (top.tries < SIBLINGS || line.length === 1)
      for (let spent = 0; spent < PATIENCE && answer === "open"; spent += 500) {
        answer = top.solver.search(500);
        yield { far: best.length - 1, conflicts: conflicts + top.solver.conflicts - had };
      }
    top.tries += 1;
    conflicts += top.solver.conflicts - had;
    steps += top.solver.steps - walked;
    if (answer !== "yes") {
      // The word itself is never given up, unless it has no past at all.
      if (line.length > 1) line.pop();
      else if (answer === "no") break;
      continue;
    }
    const field = { ...goal, cells: top.solver.values.slice() };
    // The next one from here has to be another, and starts elsewhere.
    top.solver.add(Array.from(field.cells, (on, v) => (on ? 2 * v + 1 : -1)).filter((l) => l >= 0));
    for (let v = 0; v < field.cells.length; v++)
      top.solver.lean(v, random() < 0.1 ? 1 : 0, random());
    line.push({ field, solver: ask(field, line.length + 1, random), tries: 0 });
    if (line.length > best.length) best = line.map((one) => one.field);
  }
  return { line: best, conflicts, steps };
}
