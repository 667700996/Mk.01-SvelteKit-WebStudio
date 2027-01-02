/**
 * A pool of 32 dishes that holds what earlier lessons left behind. Each lesson takes eight of them
 * to the desk and goes on from there: this is what teaches a word to stay when it is done. Two of
 * the eight begin again from the seeds, and four get a hole cut into them first.
 */
import { createStack, type GLContext, type Region, type Stack, type Target } from "../gl";
import type { Random } from "../random";
import { type Cut, type Growth, WHOLE } from "./growth";
import type { Plan } from "./plan";
import { L } from "./shaders";

/** Dishes side by side in one texture, for a lesson and in the pool. */
export const DESK = [2, 4] as const;
const SHELF = [4, 8] as const;
const DISHES = DESK[0] * DESK[1];
const POOL = SHELF[0] * SHELF[1];
const FRESH = 2;
const HURT = 4;

/** `next` gives the word for a dish that begins again. All are equally large. */
export function createPool(ctx: GLContext, growth: Growth, next: () => Plan, random: Random) {
  const shelf = Array.from({ length: POOL }, next);
  const { width: w, height: h } = shelf[0];
  const seeds = createStack(ctx, w, h, L, growth.fine);
  const pool = createStack(ctx, w * SHELF[0], h * SHELF[1], L, growth.fine);
  /** The word whose seeds are laid out, and the words on the desk. */
  let sown: Plan | null = null;
  const desk: Plan[] = [];

  const placeOn = ([across]: readonly [number, number], i: number) =>
    [(i % across) * w, Math.floor(i / across) * h] as const;
  const dishAt = (put: readonly [number, number]): Region => [...put, w, h];
  const sow = (plan: Plan, to: Stack, put: readonly [number, number]) => {
    if (plan !== sown) growth.laySeeds(seeds, (sown = plan));
    growth.move(seeds, to, { put, region: dishAt(put) });
  };
  shelf.forEach((plan, i) => sow(plan, pool, placeOn(SHELF, i)));
  return {
    size: [w, h] as const,
    /** Squares of all the drawings on the desk. */
    get power() {
      return desk.reduce((sum, plan) => sum + plan.power, 0);
    },
    /** Takes eight dishes to the desk, and lays their drawings beside them. Gives their numbers. */
    take(to: Stack, drawings: Target): number[] {
      const taken = new Set<number>();
      while (taken.size < DISHES) taken.add(Math.floor(random() * POOL));
      const numbers = [...taken];
      numbers.forEach((id, i) => {
        const put = placeOn(DESK, i);
        if (i < FRESH) shelf[id] = next();
        if (shelf[id] !== desk[i]) growth.layTarget(drawings, (desk[i] = shelf[id]), put);
        if (i < FRESH) return sow(shelf[id], to, put);
        const cut: Cut =
          i < DISHES - HURT ? WHOLE : [random() * w, random() * h, h * (0.15 + 0.3 * random())];
        growth.move(pool, to, { at: placeOn(SHELF, id), put, cut, region: dishAt(put) });
      });
      return numbers;
    },
    putBack(numbers: readonly number[], from: Stack) {
      numbers.forEach((id, i) => {
        const put = placeOn(SHELF, id);
        growth.move(from, pool, { at: placeOn(DESK, i), put, region: dishAt(put) });
      });
    },
    release() {
      seeds.release();
      pool.release();
    },
  };
}
