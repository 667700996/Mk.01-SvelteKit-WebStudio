/** A dish with one word in it, which grows from a cell for each letter, and can be cut and planted anew. */
import { createStack, createTarget, download, type GLContext, type Pass, type Stack } from "../gl";
import { type Cut, type Growth, WHOLE } from "./growth";
import type { Plan, Seed } from "./plan";
import { L } from "./shaders";

/**
 * What every cell is told. Its genes: the letter it belongs to, as eight numbers that mean nothing by
 * themselves. Nothing: the same rule, and no word of which letter. Or the drawing: how solid it is to
 * be itself, and then no rule needs to be taught, and plain diffusion does it.
 */
export type Told = "genes" | "nothing" | "drawing";

export interface Dish {
  /** What the cells hold now. */
  readonly state: Stack;
  /** Steps taken since the seeds were planted. */
  readonly age: number;
  plant(): void;
  step(): void;
  cut(x: number, y: number, radius: number): void;
  /** How far it is from the drawing: squares of the difference over squares of the drawing. */
  miss(): Promise<number>;
  /** How solid each cell is, row 0 at the bottom. */
  solid(): Promise<Float32Array>;
  release(): void;
}

/** The lots must not repeat from one growth to the next, as far as a float can count. */
const LOTS = 1e6;

export function createDish(
  ctx: GLContext,
  growth: Growth,
  /** Takes the place of the rule where the cells are told the drawing. */
  diffuse: Pass,
  plan: Plan,
  told: Told,
): Dish {
  const size = [plan.width, plan.height] as const;
  const target = createTarget(ctx, ...size, growth.exact);
  growth.layTarget(target, plan);
  const seeds = createStack(ctx, ...size, L, growth.fine);
  // The other numbers of a first cell are drawn for its letter too: untold, it has but its one.
  const untold = ({ holds }: Seed) => holds.map((v, i) => (i ? 0 : v));
  const begin = (seed: Seed) => (told === "genes" ? seed : { ...seed, holds: untold(seed) });
  growth.laySeeds(seeds, { ...plan, seeds: plan.seeds.map(begin) });
  let [state, spare] = [0, 1].map(() => createStack(ctx, ...size, L, growth.fine));
  const one = createTarget(ctx, 1, 1, growth.fine);
  let age = 0;
  let time = 0;
  const lay = (from: Stack, cut: Cut) => {
    growth.move(from, spare, { cut });
    [state, spare] = [spare, state];
  };
  lay(seeds, WHOLE);
  return {
    get state() {
      return state;
    },
    get age() {
      return age;
    },
    plant() {
      lay(seeds, WHOLE);
      age = 0;
    },
    step() {
      if (told === "drawing")
        diffuse.run(spare.parts[0], { uState: state, uTarget: target, uDish: size });
      else growth.grow(state, spare, size, (time = (time + 1) % LOTS));
      [state, spare] = [spare, state];
      age++;
    },
    cut: (x, y, radius) => lay(state, [x, y, radius]),
    miss: () => growth.miss(state, target, one, plan.power),
    // The first number of the first layer, and the first output is what a framebuffer gives.
    solid: async () => (await download(ctx, state.parts[0])).filter((_, i) => i % 4 === 0),
    release: () => [target, seeds, state, spare, one].forEach((held) => held.release()),
  };
}
