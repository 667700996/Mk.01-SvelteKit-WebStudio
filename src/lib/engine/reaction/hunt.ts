/** Has the seeds of every letter looked for, as many letters at a time as there are hands to spare. */
import { createDesk } from "../desk";
import type { Letter } from "./letters";
import { type Recipe } from "./recipe";
import type { Try } from "./search";
import { type SeedJob, type SeedNews, seedWork } from "./work";

const MOST = 4;

/** What is known of a letter: what is wanted, what comes of seeds by rule, and the best so far. */
export interface Found {
  wanted: Float32Array;
  rule: Try | null;
  best: Try | null;
}

export function createHunt(events: {
  /** Something is known of a letter that was not. */
  news(found: readonly (Found | null)[]): void;
  done(): void;
  failed(reason: string): void;
}) {
  let letters: readonly Letter[] = [];
  let found: (Found | null)[] = [];
  let [next, open] = [0, 0];
  let job: Omit<SeedJob, "letter">;

  const hands = Array.from(
    { length: Math.min(MOST, Math.max(1, (navigator.hardwareConcurrency || 2) - 1)) },
    () => {
      let own = 0;
      const take = () => {
        if (next === letters.length) return;
        own = next++;
        desk.start({ ...job, letter: letters[own] });
      };
      const desk = createDesk<SeedJob, SeedNews>(
        () => new Worker(new URL("./reaction.worker.ts", import.meta.url), { type: "module" }),
        async () => seedWork,
        {
          news(news) {
            const known = found[own];
            if (news.type === "wanted")
              found[own] = { wanted: news.wanted, rule: null, best: null };
            else if (known) found[own] = { ...known, rule: known.rule ?? news, best: news };
            events.news(found);
          },
          done() {
            take();
            if (--open === 0) events.done();
          },
          failed(reason) {
            stop();
            events.failed(reason);
          },
        },
      );
      return { take, desk };
    },
  );
  const stop = () => hands.forEach(({ desk }) => desk.stop());

  return {
    start(all: readonly Letter[], recipe: Recipe, term: number) {
      stop();
      [letters, found, next, open, job] = [
        all,
        all.map(() => null),
        0,
        all.length,
        { recipe, term },
      ];
      for (const { take } of hands) take();
    },
    stop,
    destroy: () => hands.forEach(({ desk }) => desk.destroy()),
  };
}
