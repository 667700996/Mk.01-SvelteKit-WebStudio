/** What a worker does for the dish: looks for the seeds of one letter, and tells of every better try. */
import type { Letter } from "./letters";
import type { Recipe } from "./recipe";
import { profileOf, search, type Try, wantedOf } from "./search";

export interface SeedJob {
  letter: Letter;
  recipe: Recipe;
  /** After so many steps the letter is to stand. */
  term: number;
}
export type SeedNews = { type: "wanted"; wanted: Float32Array } | ({ type: "try" } & Try);

/** What is wanted, then seeds by rule alone, and then all that is better. */
export function* seedWork({ letter, recipe, term }: SeedJob): Generator<SeedNews> {
  const wanted = wantedOf(letter, profileOf(recipe, term));
  yield { type: "wanted", wanted };
  for (const found of search(letter, wanted, recipe, term)) yield { type: "try", ...found };
}
