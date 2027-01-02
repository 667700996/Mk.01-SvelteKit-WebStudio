/**
 * A key is a letter, with its dots and accents. Letters that are written as one stroke, as in
 * Arabic, have one skin between them, and so one key.
 */
import type { Place } from "./drum-lettering";

/** A skin over at least so much of a letter's width is a part of the letter, and not its neighbour. */
const COVERED = 0.5;

/** Which letters go together, each list in the order they are read in. */
export function keysOf(
  places: Place[],
  skins: { letter: number; columns: readonly [number, number] }[],
  /** All skins are known, so a letter that has none never will. */
  done: boolean,
): number[][] {
  /** The key of every letter, by the first letter in it. */
  const first = places.map((_, i) => i);
  const join = (a: number, b: number) => {
    const [from, to] = [Math.max(first[a], first[b]), Math.min(first[a], first[b])];
    first.forEach((f, i) => f === from && (first[i] = to));
  };
  for (const { letter, columns } of skins)
    for (const { index, from, to } of places) {
      const over = Math.min(to, columns[1] + 1) - Math.max(from, columns[0]);
      if (over >= COVERED * (to - from)) join(letter, index);
    }
  const keys = places
    .map((_, i) => places.flatMap((_, j) => (first[j] === i ? [j] : [])))
    .filter((letters) => letters.length);
  return done
    ? keys.filter((letters) => skins.some(({ letter }) => letters.includes(letter)))
    : keys;
}
