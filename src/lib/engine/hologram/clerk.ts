/**
 * Checks the quick sum of the graphics card by the long one. When a pane is done, the clerk notes
 * what the quick sum found in a row through every word, and has a worker add up the same rows wave
 * by wave.
 */
import { createDesk } from "../desk";
import { download, type GLContext } from "../gl";
import { PLACES } from "./light";
import type { Order } from "./maker";
import { apart, type Row, type SumJob } from "./sum";
import { contrastOf, linesAt, rowThrough } from "./wish";

export interface Check {
  lamp: number;
  place: number;
  /** How far the quick sum is from it, as a share of the light. */
  off: number;
  /** How many times brighter the letters are in it than the card beside them. */
  contrast: number;
}

/** What the long sum has to find again: the light by the quick one, and the ink that was asked for. */
interface Noted extends Row {
  place: number;
  quick: number[];
  ink: number[];
}

/** The rows through all words of a place, in its light. */
export function notedAt({ search, words, drawings }: Order, place: number, light: Float32Array) {
  const { many } = search;
  const { texels, boxes } = drawings[place];
  return linesAt(words, place).map(({ lamp }): Noted => {
    const through = rowThrough(boxes[lamp], many);
    const first = 4 * ((through.row + many / 2) * many + many / 2) + lamp;
    const spots: number[] = [];
    for (let col = through.from; col < through.to; col += through.step) spots.push(first + 4 * col);
    const [quick, ink] = [light, texels].map((of) => spots.map((at) => of[at]));
    return { lamp, place, away: PLACES[place], ...through, quick, ink };
  });
}

export function createClerk(
  ctx: GLContext,
  on: {
    checked(check: Check): void;
    failed(): void;
  },
) {
  /** What is checked now. Whoever comes back to another one has come too late. */
  let current: Order | null = null;
  let rows: Noted[] = [];
  let done = 0;
  const desk = createDesk<SumJob, number[]>(
    () => new Worker(new URL("./sum.worker.ts", import.meta.url), { type: "module" }),
    async () => (await import("./sum")).sums,
    {
      news(long) {
        const { lamp, place, quick, ink } = rows[done++];
        on.checked({ lamp, place, off: apart(long, quick), contrast: contrastOf(long, ink) });
      },
      failed: on.failed,
    },
  );
  return {
    async check(order: Order) {
      current = order;
      const { search } = order;
      const found: Noted[] = [];
      for (const [place, away] of PLACES.entries()) {
        // As the glass came out of the search, whatever a hand has done to it since.
        const light = await download(ctx, search.light(away, 1, true));
        if (current !== order) return;
        found.push(...notedAt(order, place, light));
      }
      const depths = await search.depths();
      if (current !== order) return;
      [rows, done] = [found, 0];
      desk.start({ pane: { many: search.many, depths }, rows });
    },
    stop() {
      current = null;
      desk.stop();
    },
    destroy() {
      current = null;
      desk.destroy();
    },
  };
}
