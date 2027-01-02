/**
 * Who does what for a solid, and when. One worker cuts the words out of a block, roughly, and at
 * once. Meanwhile several move the letters, each from a start of its own, and then one carves the
 * solid with the best of these. What the plain way would have come to is worked out last.
 */
import { createCrew, createDesk } from "../desk";
import { typeReady } from "../word";
import { MOVES, PLINTH, STARTS, type Found, type Places } from "./arrange";
import {
  designSolid,
  HEIGHT,
  WIDTH,
  type Checked,
  type Plain,
  type SolidFacts,
  type SolidJob,
  type SolidNews,
} from "./design";
import { lettering, type Lettering } from "./letters";
import type { Skin } from "./skin";

/** Millimetres across. */
export const ACROSS = 100;
const MM = ACROSS / WIDTH;

export interface Work {
  phase: "blank" | "moving" | "carving" | "ready" | "failed";
  words: string[];
  tried: number;
  tries: number;
  facts: SolidFacts | null;
  /** Milliseconds from the words to the solid. */
  took: number;
  shadows: Checked[] | null;
  /** What becomes of the same words if nothing is done for them. */
  plain: Plain | null;
}
export const NOTHING: Work = {
  phase: "carving",
  words: [],
  tried: 0,
  tries: 1,
  facts: null,
  took: 0,
  shadows: null,
  plain: null,
};

export function createWorkshop(
  canvas: HTMLCanvasElement,
  /** Hears what is new, and with it the surface of a solid, or null if there is none. */
  on: (change: Partial<Work>, skin?: Skin | null) => void,
) {
  const hire = () => new Worker(new URL("./shadow.worker.ts", import.meta.url), { type: "module" });
  const here = async () => designSolid;
  /** The words in hand, and where their letters went: a new thickness leaves them there. */
  let job: { words: Lettering[]; key: string; began: number; thick: number } | null = null;
  let settled: { key: string; places: Places[] } | null = null;
  let destroyed = false;
  let asked = 0;
  let searching = false;
  const failed = () => {
    searching = false;
    on({ phase: "failed" });
  };

  const first = createDesk<SolidJob, SolidNews>(hire, here, {
    news(news) {
      if (news.type === "plain") on({ plain: news.plain });
      // The real one may have been quicker.
      if (news.type === "rough" && settled?.key !== job!.key) on({}, news.skin);
    },
    // The solid can be had without it.
    failed() {},
  });
  const desk = createDesk<SolidJob, SolidNews>(hire, here, {
    news(news) {
      if (news.type === "moving") on({ phase: "moving", tried: news.tried, tries: news.tries });
      if (news.type === "shadows") on({ shadows: news.shadows });
      if (news.type !== "solid") return;
      const known = settled?.key === job!.key;
      settled = { key: job!.key, places: news.places };
      const took = performance.now() - job!.began;
      on({ phase: "ready", facts: news.facts, took }, news.skin);
      if (!known) first.start({ type: "plain", words: job!.words });
    },
    failed,
  });
  const cut = (letters: { places: Places[] } | { found: Found[] }) =>
    desk.start({ type: "carve", words: job!.words, thick: job!.thick, letters });

  /** What every start has found, and how far it is. */
  const found: Found[] = [];
  const tried = new Float64Array(STARTS);
  const crew = createCrew<SolidJob, SolidNews>(hire, here, {
    news(start, news) {
      if (news.type === "found") found[start] = news.found;
      if (news.type !== "moving") return;
      tried[start] = news.tried;
      on({ phase: "moving", tried: tried.reduce((a, b) => a + b), tries: MOVES });
    },
    done() {
      searching = false;
      cut({ found });
    },
    failed,
  });
  const stop = () => {
    crew.stop();
    desk.stop();
    searching = false;
  };

  return {
    /** Makes a solid for one to three words, with so many millimetres of flesh round the bone. */
    async make(wanted: string[], thick: number) {
      const mine = ++asked;
      const words = wanted.map((word) => word.trim()).filter(Boolean);
      const key = JSON.stringify(words);
      // Another thickness only, and that is not asked for until the letters stand.
      if (searching && job?.key === key) return void (job.thick = thick / MM);
      stop();
      const { fontFamily } = getComputedStyle(canvas);
      await typeReady(canvas, words.join(""), 800);
      if (destroyed || mine !== asked) return;
      const same = job?.key === key;
      if (!same) first.stop();
      if (!words.length) {
        job = settled = null;
        return on({ ...NOTHING, phase: "blank" }, null);
      }
      const began = performance.now();
      const letters = same
        ? job!.words
        : words.map((word) => lettering(word, HEIGHT - PLINTH, WIDTH, fontFamily));
      job = { words: letters, key, began, thick: thick / MM };
      on({ phase: "carving", words, tried: 0, facts: null, shadows: null });
      if (settled?.key === key) return cut(settled);
      if (!same) {
        on({ plain: null });
        first.start({ type: "rough", words: letters });
      }
      found.length = 0;
      if (words.length < 3) return cut({ found });
      tried.fill(0);
      searching = true;
      crew.start(
        Array.from({ length: STARTS }, (_, start) => ({ type: "search", words: letters, start })),
      );
    },
    destroy() {
      destroyed = true;
      crew.stop();
      desk.destroy();
      first.destroy();
    },
  };
}
