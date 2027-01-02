/**
 * Reads what the pane writes. It looks at all places whenever the light has changed, and where the
 * card stands as soon as no hand moves it any more: one look at a time, for each of them has to wait
 * for the graphics card.
 */
import { download, type GLContext } from "../gl";
import { nearest, PLACES } from "./light";
import type { Order } from "./maker";
import { judged, type Result } from "./wish";

export interface Reading {
  away: number;
  /** The words in the light of the lamps that are on, at the place that is nearest. */
  asked: string[];
  /** Those of them that are sharp enough here. */
  words: string[];
}

/** A word can be read while it has so much of the contrast that it has at its place, and at least so much. */
const LEGIBLE = 0.5;
const PLAIN = 1.8;
/** Milliseconds that the light has to keep still before somebody looks. */
const STILL = 40;

/** Of the words that were seen somewhere, those that can be read, by how they come out at their places. */
export const legible = (seen: readonly Result[], results: readonly Result[]) =>
  seen.filter(({ lamp, place, contrast }) => {
    const best = results.find((other) => other.lamp === lamp && other.place === place);
    return contrast > PLAIN && best && contrast > LEGIBLE * best.contrast;
  });

const named = (all: readonly Result[]) => all.map(({ word }) => word);

export function createJudge(
  ctx: GLContext,
  /** Where the card stands, and which lamps are on, whenever somebody looks. */
  params: { readonly away: number; readonly lamps: readonly boolean[] },
  glass: { readonly etched: number },
  on: {
    ready(): Order | null;
    /** Somebody is about to look, so the graphics card has to have the newest glass. */
    looks(): void;
    seen(results: Result[], here: Reading): void;
  },
) {
  let results: Result[] = [];
  let timer = 0;
  let stale = true;
  let busy = false;

  /** Somebody looks at the card in a moment; or at all three places, if the light is different. */
  const look = (everywhere = false) => {
    stale ||= everywhere;
    clearTimeout(timer);
    timer = window.setTimeout(judge, STILL);
  };
  const judge = async () => {
    const order = on.ready();
    if (!order) return;
    on.looks();
    if (busy) return look();
    busy = true;
    const { search, words, drawings } = order;
    const lamps = [...params.lamps];
    const gone = () => on.ready() !== order;
    if (stale) {
      stale = false;
      results = [];
      for (const [k, place] of PLACES.entries()) {
        const light = await download(ctx, search.light(place, glass.etched));
        if (gone()) break;
        results.push(...judged(words, k, drawings[k], light, lamps));
      }
    }
    const { away } = params;
    const place = nearest(away * 1000);
    const light = gone() ? null : await download(ctx, search.light(away * 1000, glass.etched));
    busy = false;
    if (!light || gone()) return;
    const seen = judged(words, place, drawings[place], light, lamps);
    on.seen([...results], { away, asked: named(seen), words: named(legible(seen, results)) });
  };
  return { look, destroy: () => clearTimeout(timer) };
}
