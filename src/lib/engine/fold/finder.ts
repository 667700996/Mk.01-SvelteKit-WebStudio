/**
 * The search for the folds of a word, or of an outline. All sheets that it can be cut from are
 * tried at once, each by a worker of its own. The first of them that folds is taken, and not the
 * one that is done first, so that a word is folded the same way every time.
 */
import { createCrew, type Crew, type CrewEvents } from "../desk";
import type { Creased } from "./creases";
import type { Motion } from "./motion";
import type { Shape } from "./shape";
import { folder, type FoldNews, type Sheet } from "./work";

interface Hearer {
  /** All the lines that might be folded, of the sheet that is the likeliest so far. */
  laid(sheet: Creased): void;
  /** Roots tried and dead ends met, on all sheets together. */
  looking(roots: number, conflicts: number): void;
  /** It is known how this sheet folds, but not yet how it moves. */
  folded(sheet: Sheet): void;
  moving(share: number): void;
  ready(sheet: Sheet, motion: Motion, took: number): void;
  none(took: number): void;
  failed(): void;
}

/** What has come in of a sheet. It is `over` once it is known that it does not fold. */
interface Tried {
  over?: boolean;
  roots: number;
  conflicts: number;
  sheet?: Sheet;
  motion?: Motion;
}

const workers = (on: CrewEvents<FoldNews>): Crew<Shape> =>
  createCrew(
    () => new Worker(new URL("./fold.worker.ts", import.meta.url), { type: "module" }),
    async () => folder,
    on,
  );

export function createFinder(on: Hearer, hire = workers) {
  let tried: Tried[] = [];
  let taken = -1;
  let began = 0;

  const decide = () => {
    const first = tried.findIndex((one) => !one.over);
    const one = tried[first];
    if (!one?.sheet) return;
    if (taken < 0) {
      taken = first;
      on.folded(one.sheet);
    }
    if (!one.motion) return;
    crew.stop();
    on.ready(one.sheet, one.motion, performance.now() - began);
  };
  const over = (part: number) => {
    tried[part].over = true;
    decide();
  };
  const sum = (key: "roots" | "conflicts") => tried.reduce((all, one) => all + one[key], 0);

  const crew = hire({
    news(part, news) {
      const one = tried[part];
      switch (news.type) {
        case "laid":
          if (taken >= 0 || tried.slice(0, part).some((other) => other.roots)) return;
          one.roots ||= 1;
          return on.laid(news.sheet);
        case "looking":
          Object.assign(one, { roots: news.roots, conflicts: news.conflicts });
          if (taken < 0) on.looking(sum("roots"), sum("conflicts"));
          return;
        case "none":
          return over(part);
        case "folded":
          one.sheet = news.sheet;
          return decide();
        case "moving":
          if (part === taken) on.moving(news.share);
          return;
        case "moved":
          one.motion = news.motion;
          return decide();
      }
    },
    nothing: over,
    done() {
      if (taken < 0) on.none(performance.now() - began);
    },
    failed: on.failed,
  });
  return {
    /** Tries these sheets, the likeliest first. Nothing is heard of it before this returns. */
    look(shapes: Shape[]) {
      taken = -1;
      began = performance.now();
      tried = shapes.map(() => ({ roots: 0, conflicts: 0 }));
      crew.start(shapes);
    },
    stop: () => crew.stop(),
  };
}
