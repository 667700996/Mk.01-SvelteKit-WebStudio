import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { createSolver, not } from "./logic";

describe("the solver", () => {
  it("agrees with a count of all values, on riddles with and without an answer", () => {
    const random = mulberry32(7);
    const answers = { yes: 0, no: 0 };
    for (let round = 0; round < 400; round++) {
      const variables = 9;
      const clauses = Array.from({ length: 30 + Math.floor(14 * random()) }, () =>
        Array.from({ length: 3 }, () => Math.floor(2 * variables * random())),
      );
      const holds = (values: (v: number) => number) =>
        clauses.every((clause) => clause.some((l) => values(l >> 1) !== (l & 1)));
      let any = false;
      for (let all = 0; all < 2 ** variables && !any; all++) any = holds((v) => (all >> v) & 1);

      const solver = createSolver(variables);
      for (const clause of clauses) solver.add(clause);
      const answer = solver.search(1e6);
      expect(answer).toBe(any ? "yes" : "no");
      if (answer === "yes") expect(holds((v) => solver.values[v])).toBe(true);
      answers[any ? "yes" : "no"] += 1;
    }
    expect(Math.min(answers.yes, answers.no)).toBeGreaterThan(50);
  });

  it("cannot put eight pigeons into seven holes, though it takes a lot of conflicts to see", () => {
    const [birds, holes] = [8, 7];
    const solver = createSolver(birds * holes);
    const at = (bird: number, hole: number) => 2 * (bird * holes + hole);
    for (let bird = 0; bird < birds; bird++)
      solver.add(Array.from({ length: holes }, (_, hole) => at(bird, hole)));
    for (let hole = 0; hole < holes; hole++)
      for (let a = 0; a < birds; a++)
        for (let b = 0; b < a; b++) solver.add([not(at(a, hole)), not(at(b, hole))]);
    expect(solver.search(20)).toBe("open");
    expect(solver.search(1e6)).toBe("no");
    expect(solver.conflicts).toBeGreaterThan(20);
  });

  it("finds another answer once one is ruled out, until none is left", () => {
    const solver = createSolver(4);
    solver.add([0, 2, 4, 6]);
    const found = new Set<string>();
    while (solver.search(1e4) === "yes") {
      found.add(solver.values.join(""));
      solver.add(Array.from(solver.values, (on, v) => 2 * v + on));
      expect(found.size).toBeLessThan(16);
    }
    expect(found.size).toBe(15);
  });
});
