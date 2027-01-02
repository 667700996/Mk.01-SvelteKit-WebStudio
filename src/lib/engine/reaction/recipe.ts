/**
 * The reaction. Food is everywhere on a dish, and a catalyst turns it into more of itself. Food is
 * fed in at a rate, and the catalyst is taken out at another (Gray and Scott, 1984):
 *
 *   food      changes by  spread          − food · catalyst² + feed · (1 − food)
 *   catalyst  changes by  half the spread + food · catalyst² − (feed + kill) · catalyst
 *
 * in every unit of time. Nothing in it can be run backwards: it smooths, and it forgets.
 */
export interface Recipe {
  feed: number;
  kill: number;
}

/** With these two rates a line of catalyst keeps its thickness and grows at its ends alone, by less
 * than that in two hundred steps. Two ends that come near may join or push each other away. */
export const SCRIPT: Recipe = { feed: 0.068, kill: 0.0626 };
/** Other rates with names, from Pearson's map of this reaction (1993). The same seeds become something else there. */
export const OTHERS: (Recipe & { name: string })[] = [
  { name: "Mitosis", feed: 0.0367, kill: 0.0649 },
  { name: "Coral", feed: 0.0545, kill: 0.062 },
  { name: "Labyrinth", feed: 0.029, kill: 0.057 },
  { name: "Solitons", feed: 0.03, kill: 0.062 },
  { name: "Bubbles", feed: 0.098, kill: 0.0555 },
];
export const FEED_RANGE = [0.01, 0.1] as const;
export const KILL_RANGE = [0.045, 0.07] as const;

/** So many steps after the seeds were sown the word is to stand. */
export const TERM = 450;

/** Time in a step. A cell is so large that food then spreads just as far as its next neighbours. */
export const PACE = 2;

/** How much of what is spread comes from a neighbour on a side, and from one on a corner. */
export const SIDE = 0.2;
export const CORNER = 0.05;
/** The catalyst spreads half as fast as the food. */
export const SLOW = 0.5;
/** More catalyst than this is seen as a part of the drawing. */
export const SEEN = 0.15;
