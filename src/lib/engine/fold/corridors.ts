/**
 * Which of the plumb lines are folded, and what comes to lie on what: the whole art of it.
 *
 * Plumb lines that hang together are a wall, and the paper between walls is a corridor. Folded along the
 * skeleton, a corridor is a pleat, no wider than the way between its walls. A sheet has no holes, so walls
 * and corridors are a tree: there is one way from any corridor to any other. Take one corridor as the
 * root. At every wall, the one that is nearer to the root goes on straight into all of the others. Folded
 * are only those onto each other, and it onto itself. So nothing ever comes back over the wall that it
 * came through, and like the pages of a book, everything has its place.
 */
import { type Creased, creased, type Lines } from "./creases";

export interface Survey {
  lines: Lines;
  /** The sheet with all plumb lines on it. */
  sheet: Creased;
  /** The corridor of each face, and the wall of each point that lies on one. */
  corridorOf: (face: number) => number;
  wallOf: (point: number) => number;
  /** Between which corridors a plumb line runs, and in which wall. */
  runs: ({ sides: [number, number]; wall: number } | null)[];
}
export interface Choice {
  root: number;
  /** The plumb lines that are folded, by their numbers. */
  folded: number[];
  /** How much is folded, in units of paper. */
  length: number;
}

/** What belongs together, by pairs that do (Tarjan, 1975). */
export function groups(size: number) {
  const over = Int32Array.from({ length: size }, (_, i) => i);
  const of = (one: number): number => {
    while (over[one] !== one) one = over[one] = over[over[one]];
    return one;
  };
  return { of, join: (a: number, b: number) => void (over[of(a)] = of(b)) };
}

export function survey(lines: Lines): Survey {
  const sheet = creased(
    lines,
    lines.drops.map((_, k) => k),
  );
  const corridors = groups(sheet.faces.length);
  const walls = groups(sheet.points.length);
  for (const { from, to, left, right, kind } of sheet.edges)
    if (kind === "drop") walls.join(from, to);
    else if (kind !== "rim") corridors.join(left, right);
  const runs: Survey["runs"] = lines.drops.map(() => null);
  sheet.edges.forEach(({ from, left, right }, edge) => {
    if (sheet.dropOf[edge] < 0) return;
    const sides: [number, number] = [corridors.of(left), corridors.of(right)];
    runs[sheet.dropOf[edge]] = { sides, wall: walls.of(from) };
  });
  return { lines, sheet, corridorOf: corridors.of, wallOf: walls.of, runs };
}

/** One choice for each corridor that may be the root, those with the least folding first. */
export function choices({ lines: { drops }, runs, corridorOf }: Survey): Choice[] {
  const wallsAt = new Map<number, Set<number>>();
  const corridorsAt = new Map<number, Set<number>>();
  const add = (map: Map<number, Set<number>>, key: number, value: number) =>
    map.set(key, (map.get(key) ?? new Set()).add(value));
  for (const run of runs)
    for (const side of run?.sides ?? []) {
      add(wallsAt, side, run!.wall);
      add(corridorsAt, run!.wall, side);
    }
  if (!wallsAt.size) return [{ root: corridorOf(1), folded: [], length: 0 }];

  return [...wallsAt.keys()]
    .map((root): Choice => {
      // By which corridor each wall is reached first.
      const doors = new Map<number, number>();
      const seen = new Set([root]);
      for (const corridor of seen)
        for (const wall of wallsAt.get(corridor)!) {
          if (doors.has(wall)) continue;
          doors.set(wall, corridor);
          for (const next of corridorsAt.get(wall)!) seen.add(next);
        }
      const folded = runs.flatMap((run, k) => {
        if (!run) return [];
        const [a, b] = run.sides.map((side) => side === doors.get(run.wall));
        return a === b ? [k] : [];
      });
      const length = folded.reduce((sum, k) => sum + drops[k].length, 0);
      return { root, folded, length };
    })
    .sort((a, b) => a.length - b.length);
}
