/**
 * Makes a pane for the words that are asked for. It sends the attempts of the search in batches, one
 * at a time so that the page stays quick, and goes on where nobody looks at the stage.
 */
import type { GLContext } from "../gl";
import { mulberry32 } from "../random";
import { typeReady } from "../word";
import { LAMPS } from "./light";
import { createPace } from "./pace";
import { ATTEMPTS, createSearch, type Search } from "./search";
import { type Drawing, drawn, shareFor, wanted, withInk } from "./wish";

/** What a pane is made for, and the search that makes it. Every new wish is another order, so whoever
 * had to wait can tell whether the pane is still the same. */
export interface Order {
  search: Search;
  words: string[][];
  drawings: Drawing[];
  /** How bright the letters are to be in the light of each lamp, where 1 is the mean. */
  full: number[];
}

interface Events {
  began(order: Order): void;
  /** So many attempts are done, after so many milliseconds. */
  came(attempts: number, took: number): void;
  done(order: Order): void;
}

/** Where a lamp has nothing to write, its light is shown as if its letters were so bright. */
const FULL = 4;
/** Milliseconds without a frame after which the search goes on by itself. */
const ALONE = 100;

const fullOf = (words: string[][], drawings: readonly Drawing[], many: number) =>
  LAMPS.map((_, lamp) => {
    const inks = drawings.map(({ ink }) => ink[lamp]).filter((ink) => ink > 0);
    if (!inks.length) return FULL;
    const mean = inks.reduce((a, b) => a + b) / inks.length;
    return (0.8 * shareFor(wanted(words)) * many ** 2) / mean;
  });

export function createMaker(
  ctx: GLContext,
  canvas: HTMLCanvasElement,
  params: { readonly words: string[][] },
  on: Events,
) {
  const pace = createPace();
  let order: Order | null = null;
  let searching = false;
  let pending = false;
  let began = 0;
  let asked = 0;
  let alone = 0;

  const start = () => {
    const { many } = pace;
    let search = order?.search;
    if (search?.many !== many) {
      search?.release();
      search = createSearch(ctx, many);
    }
    const { fontFamily } = getComputedStyle(canvas);
    const font = (px: number) => `800 ${px}px ${fontFamily}`;
    let words = params.words.map((row) => [...row]);
    let drawings = drawn(words, many, font);
    const seen = withInk(words, drawings);
    if (wanted(seen) < wanted(words)) drawings = drawn((words = seen), many, font);
    search.begin(words, drawings, mulberry32(1));
    order = { search, words, drawings, full: fullOf(words, drawings, many) };
    searching = wanted(words) > 0;
    began = performance.now();
    on.began(order);
    attempt();
  };

  const attempt = () => {
    clearTimeout(alone);
    if (pending || !order || !searching) return;
    const { search } = order;
    const sent = performance.now();
    for (let i = 0; i < pace.batch; i++) search.attempt();
    pending = true;
    void search.settled().then(() => {
      pending = false;
      if (!order || !searching) return;
      if (pace.took(performance.now() - sent)) return start();
      searching = search.attempts < ATTEMPTS;
      if (searching) alone = window.setTimeout(attempt, ALONE);
      on.came(search.attempts, performance.now() - began);
      if (!searching) on.done(order);
    });
  };
  return {
    get order() {
      return order;
    },
    get searching() {
      return searching;
    },
    /** Takes the words from the params once their typeface is there. */
    async make() {
      const mine = ++asked;
      await typeReady(canvas, params.words.flat().join(""), 800);
      if (mine === asked) start();
    },
    /** Sends the next batch, unless one is still on its way. */
    attempt,
    destroy() {
      asked += 1;
      order = null;
      clearTimeout(alone);
    },
  };
}
