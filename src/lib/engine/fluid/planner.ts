/**
 * The solver (inverse.ts) at its work. The planner keeps it on the finest grid that the graphics chip
 * can afford, and gives it a share of every frame: one piece of work is under way at a time.
 */
import { createTarget, formats, type GLContext, type Target } from "../gl";
import { createBudget } from "./budget";
import { createInversePrograms, createInverseSolver, type InverseSolver } from "./inverse";
import { inverseDefaults, type InverseParams } from "./spectral";

/** Finest first. Slow GPUs, and software ones, step down until an attempt is affordable. */
const LEVELS: { cells: number; steps: number }[] = [
  { cells: 10240, steps: inverseDefaults.steps },
  { cells: 5760, steps: 20 },
  { cells: 2880, steps: 18 },
  { cells: 1440, steps: 16 }, // software rasterisers
];
/** Milliseconds between two looks at whether the chip is free. */
const AGAIN = 4;
/** The gradient is checked along one of so many directions, another one every time. */
const DIRECTIONS = 1000;

/** Milliseconds a new shape has to last before the solver is built again for it. */
const SETTLED = 250;

const even = (n: number) => 2 * Math.max(8, Math.round(n / 2));

export interface Plan {
  solver: InverseSolver;
  params: InverseParams;
  /** For what is seen of a take when the word is to stand, on the grid of the solver. */
  seen: Target;
}

export function createPlanner(
  ctx: GLContext,
  on: {
    /** There is another solver, which knows no word yet. */
    built(plan: Plan): void;
    /** There is none any more. The reason is for the visitor. */
    failed(reason: string): void;
  },
) {
  const programs = createInversePrograms(ctx);
  const budget = createBudget();
  let level = 0;
  let aspect = 1;
  let resizing = 0;
  let plan: Plan | null = null;
  let pending = false; // a piece of work is on the graphics chip
  let checking = false; // the gradient check has the solver

  const build = () => {
    const { cells, steps } = LEVELS[level];
    plan?.solver.release();
    plan?.seen.release();
    plan = null;
    // Fewer steps have to push harder to get as far.
    const rate = (inverseDefaults.rate * inverseDefaults.steps) / steps;
    const params = { ...inverseDefaults, steps, rate };
    const [width, height] = [cells * aspect, cells / aspect].map((area) => even(Math.sqrt(area)));
    const solver = createInverseSolver(ctx, width, height, params, programs);
    const kind = { ...formats(ctx.gl).rgba16f, filter: ctx.gl.NEAREST };
    plan = { solver, params, seen: createTarget(ctx, width, height, kind) };
    budget.reset();
    on.built(plan);
  };
  /** Once the page is there, a chip that gives up is no reason to take the page down. */
  const attempt = (work: () => void) => {
    try {
      work();
    } catch (error) {
      plan = null;
      on.failed(error instanceof Error ? error.message : String(error));
    }
  };
  const ready = () => {
    if (!plan) throw new Error("There is no fluid to check.");
    return plan.solver;
  };
  return {
    /** Nothing, as long as none is built, or if it could not be. */
    get plan() {
      return plan;
    },
    get checking() {
      return checking;
    },
    /** The stage has become so many times as wide as high. `before` is done before the solver is built. */
    shape(next: number, before: () => void) {
      aspect = next;
      clearTimeout(resizing);
      const remake = () => {
        before();
        build();
      };
      // The first shape is the page's own. Later ones come in bursts, and the picture
      // stretches until the last: a new grid is a new problem.
      if (!plan) return remake();
      resizing = window.setTimeout(() => attempt(remake), SETTLED);
    },
    /** Gives the solver its share of a frame that took so many seconds. Says whether that finished an attempt. */
    work(share: number, dt: number) {
      if (!plan) return false;
      const { solver, params } = plan;
      const whole = 2 * params.steps + 2;
      const last = level === LEVELS.length - 1;
      budget.frame(dt, whole, last);
      if (pending || checking) return false;
      const piece = budget.piece(share);
      const began = performance.now();
      const finished = solver.work(piece);
      pending = true;
      void solver.settled().then(() => {
        pending = false;
        if (solver !== plan?.solver) return;
        budget.done(piece, performance.now() - began);
        const verdict = budget.judge(whole, solver.attempts);
        if (last || verdict === "affordable") return;
        level = verdict === "hopeless" ? LEVELS.length - 1 : level + 1;
        attempt(build);
      });
      return finished;
    },
    async check() {
      ready();
      checking = true;
      try {
        while (pending) await new Promise((resolve) => setTimeout(resolve, AGAIN));
        // By now the chip may have been found too slow, and another solver built.
        return await ready().check(1 + Math.floor(Math.random() * DIRECTIONS));
      } finally {
        checking = false;
      }
    },
    /** What is still on its way comes back to nobody. */
    destroy() {
      plan = null;
      clearTimeout(resizing);
    },
  };
}
