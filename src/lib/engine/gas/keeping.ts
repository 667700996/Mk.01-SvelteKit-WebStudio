/**
 * The worker that has the marbles, and what it is at. It is asked for one thing after the other, and
 * does not forget where the marbles are in between.
 */
import { createDesk } from "../desk";
import type { Flown } from "./flight";
import { type Frame, type GasJob, type GasNews, keeper } from "./work";

interface Hearer {
  frame(frame: Frame): void;
  /** A moment of the way back from a new word. */
  back(moment: Flown): void;
  course(news: Extract<GasNews, { type: "course" }>): void;
  /** So many marbles will miss the word. */
  fate(lost: number): void;
  /** They came back to the word, and this is how well. It took so many milliseconds. */
  checked(found: { wrong: number; drift: number; took: number }): void;
  free(): void;
  failed(): void;
}

export function createKeeping(on: Hearer) {
  let busy = false;
  /** It fills a word with marbles, and has yet to say what they are like. */
  let making = false;
  let began = 0;
  const end = () => {
    busy = making = false;
  };
  const desk = createDesk<GasJob, GasNews>(
    () => new Worker(new URL("./gas.worker.ts", import.meta.url), { type: "module" }),
    async () => keeper(),
    {
      news(news) {
        if (news.type === "back") on.back(news);
        else if (news.type === "course") on.course(news);
        else if (news.type === "fate") on.fate(news.lost);
        // A new gas has been shown already, on the way back.
        else if (news.type === "frame" && !making) on.frame(news);
        else if (news.type === "checked") {
          const { wrong, drift } = news;
          on.checked({ wrong, drift, took: performance.now() - began });
        }
      },
      done() {
        end();
        on.free();
      },
      failed() {
        end();
        on.failed();
      },
    },
    true,
  );
  const ask = (job: GasJob) => {
    busy = true;
    desk.start(job);
  };
  return {
    get busy() {
      return busy;
    },
    ask,
    /** Puts marbles at these places, in units, and finds out where they come from. */
    make(places: Int32Array, seed: number) {
      began = performance.now();
      making = true;
      ask({ type: "make", places, seed });
    },
    stop() {
      desk.stop();
      end();
    },
    destroy: () => desk.destroy(),
  };
}
