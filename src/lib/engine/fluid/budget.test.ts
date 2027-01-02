import { describe, expect, it } from "vitest";
import { createBudget } from "./budget";

const WHOLE = 50; // steps in an attempt
const FRAME = 1 / 60;

/** What the budget is after so many pieces, where each step takes so many milliseconds. */
function after(pieces: number, step: number, { late = 1, last = false, frame = FRAME } = {}) {
  const budget = createBudget();
  for (let n = 0; n < pieces; n++) {
    budget.frame(n % 2 ? frame : frame * late, WHOLE, last);
    const piece = budget.piece(1);
    budget.done(piece, piece * step);
  }
  return budget;
}

describe("what the solver may take of a frame", () => {
  it("grows while the page keeps its beat, and quickly where the chip is quick", () => {
    const first = createBudget().piece(1);
    const [slow, quick] = [after(8, 20).piece(1), after(8, 0.1).piece(1)];
    expect(slow).toBeGreaterThan(first);
    expect(quick).toBeGreaterThan(2 * slow);
  });

  it("takes a slow screen for a slow screen, and not for late frames", () => {
    const slow = after(200, 2, { frame: 1 / 30 }).piece(1);
    expect(slow).toBeGreaterThan(0.9 * after(200, 2).piece(1));
  });

  it("has an end, however quick the chip is", () => {
    expect(after(500, 0.001).piece(1)).toBe(after(900, 0.001).piece(1));
  });

  it("shrinks when frames are late, but an attempt is never cut into crumbs", () => {
    const late = after(80, 2, { late: 2 });
    expect(late.piece(1)).toBeLessThan(after(80, 2).piece(1) / 2);
    expect(late.piece(1)).toBeGreaterThanOrEqual(Math.floor(WHOLE / 12));
    // On the smallest grid there is nothing to step down to, and small pieces would stretch the wait.
    expect(after(80, 2, { late: 2, last: true }).piece(1)).toBeGreaterThan(2 * late.piece(1));
  });

  it("takes a share of it while the ink plays, and always something", () => {
    const budget = after(20, 0.5);
    expect(Math.abs(budget.piece(0.5) - budget.piece(1) / 2)).toBeLessThanOrEqual(1);
    expect(budget.piece(0)).toBe(1);
  });

  it("says after one attempt whether the grid can be afforded, and not before shaders are compiled", () => {
    expect(after(3, 20).judge(WHOLE, 1)).toBe("affordable");
    expect(after(9, 1).judge(WHOLE, 1)).toBe("affordable");
    expect(after(9, 5).judge(WHOLE, 1)).toBe("dear");
    expect(after(9, 20).judge(WHOLE, 0)).toBe("hopeless");
    // A plan that is under way is not thrown away.
    expect(after(9, 5).judge(WHOLE, 2)).toBe("affordable");
    expect(after(9, 20).judge(WHOLE, 2)).toBe("affordable");
    // Half an attempt may have been the dear half.
    expect(after(9, 5).judge(WHOLE, 0)).toBe("affordable");
  });

  it("forgets the cost of one grid when another is laid", () => {
    const budget = after(9, 20);
    budget.reset();
    expect(budget.judge(WHOLE, 1)).toBe("affordable");
    expect(budget.piece(1)).toBe(createBudget().piece(1));
  });
});
