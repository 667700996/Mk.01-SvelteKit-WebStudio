/**
 * What a worker does beside the search, one at a time: takes the machines along with a pulled
 * point, looks for points that give way, and solves the equations the plain way.
 */
import { createDesk } from "../desk";
import type { Point } from "../ground/planar";
import { markOf } from "./cognates";
import { Answers } from "./count";
import { type Given } from "./giveway";
import type { Found } from "./search";
import { GIVING, linker, type LinkJob, type LinkNews, type Offer, PLAIN } from "./work";

export interface Progress {
  tries: number;
  of: number;
  /** How far the best points are from these, or how many families were met. */
  best: number | null;
  /** Seconds so far. */
  took: number;
}

interface Aside {
  /** Takes these machines along from their points to others. The newest points are the ones that count. */
  bend(found: readonly Found[], from: readonly Point[], to: readonly Point[]): void;
  give(points: readonly Point[]): void;
  /** The plain way for these points, and which of the machines that were found it comes upon. */
  plain(points: readonly Point[], found: readonly Found[]): void;
  stop(): void;
  destroy(): void;
}

export function createAside(
  hire: () => Worker,
  on: {
    /** Where the pens of the machines go that came along. */
    bent(paths: Float32Array[]): void;
    giving(progress: Progress, best: Offer | null): void;
    /** All starts are through, and this is the best, if there is any. */
    gave(best: Pick<Given, "points" | "moved"> | null): void;
    plain(progress: Progress, met: readonly Found[]): void;
    failed(): void;
  },
): Aside {
  type Task = LinkJob["type"];
  let task: Task | null = null;
  let began = 0;
  /** What to bend next, while the worker is still at the last one. */
  let next: LinkJob | null = null;
  /** The families that exist, so that one which is come upon again can be told from the others. */
  let met: { all: Answers; found: readonly Found[]; seen: Set<number> } | null = null;

  const progress = (tries: number, of: number, best: number | null): Progress => {
    return { tries, of, best, took: (performance.now() - began) / 1000 };
  };
  const desk = createDesk<LinkJob, LinkNews>(
    hire,
    async () => linker,
    {
      news(news) {
        if (news.type === "bent") on.bent(news.paths.filter((path) => path !== null));
        else if (news.type === "given") {
          const { given, tries } = news;
          if (tries < GIVING) on.giving(progress(tries, GIVING, given?.moved ?? null), given);
          else on.gave(given);
        } else if (news.type === "plain" && met) {
          const { all, seen, found } = met;
          for (const z of news.machines) {
            const at = all.find(markOf(z));
            if (at >= 0) seen.add(at);
          }
          on.plain(
            progress(news.tries, PLAIN, seen.size),
            [...seen].map((at) => found[at]),
          );
        }
      },
      done() {
        task = null;
        if (next) start(next);
      },
      failed() {
        task = next = null;
        on.failed();
      },
    },
    true,
  );
  const start = (job: LinkJob) => {
    next = null;
    task = job.type;
    began = performance.now();
    desk.start(job);
  };
  const stop = () => {
    if (task) desk.stop();
    task = next = met = null;
  };

  return {
    bend(found, from, to) {
      const machines = found.map(({ z }) => z);
      const job: LinkJob = { type: "bend", machines, from, to };
      if (task === "bend") return void (next = job);
      stop();
      start(job);
    },
    give(points) {
      stop();
      start({ type: "give", points });
    },
    plain(points, found) {
      stop();
      const all = new Answers();
      for (const { z } of found) all.put(z);
      met = { all, found, seen: new Set() };
      start({ type: "plain", points });
    },
    stop,
    destroy: () => desk.destroy(),
  };
}
