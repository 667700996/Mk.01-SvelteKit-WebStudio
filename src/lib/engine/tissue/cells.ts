/** Cells on the GPU: dishes in which a rule is run, and a school in which it is taught. */
import { createPass, type GLContext, LAYERS_AT_ONCE } from "../gl";
import type { Random } from "../random";
import { createDish, type Dish, type Told } from "./dish";
import { createGrowth } from "./growth";
import type { Plan } from "./plan";
import { createRulebook } from "./rulebook";
import { compileLessons, createSchool, type School } from "./school";
import { DIFFUSE } from "./shaders";

export type { Dish, School, Told };

export interface Cells {
  /** Whether this GPU has what teaching needs. Growing needs less. */
  canTeach: boolean;
  setRule(rule: Float32Array): void;
  /** The rule as it stands. */
  rule(): Promise<Float32Array>;
  dish(plan: Plan, told?: Told): Dish;
  /** Teaches one word or, given a function, a new one of the same width whenever a dish begins again. */
  school(word: Plan | (() => Plan), random: Random): School;
}

export function createCells(ctx: GLContext): Cells {
  const { gl } = ctx;
  const room = (name: number) => gl.getParameter(name) as number;
  const canTeach =
    ctx.fullFloat &&
    !!gl.getExtension("EXT_float_blend") &&
    room(gl.MAX_DRAW_BUFFERS) >= LAYERS_AT_ONCE &&
    room(gl.MAX_COLOR_ATTACHMENTS) >= LAYERS_AT_ONCE;
  const rulebook = createRulebook(ctx);
  const growth = createGrowth(ctx, rulebook);
  const diffuse = createPass(ctx, DIFFUSE);
  let passes: ReturnType<typeof compileLessons> | null = null;
  return {
    canTeach,
    setRule: rulebook.set,
    rule: rulebook.read,
    dish: (plan, told = "genes") => createDish(ctx, growth, diffuse, plan, told),
    school(word, random) {
      passes ??= compileLessons(ctx);
      const next = typeof word === "function" ? word : () => word;
      return createSchool(ctx, { growth, rulebook, passes }, next, random);
    },
  };
}
