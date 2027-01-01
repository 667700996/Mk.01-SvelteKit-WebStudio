/** What a hand is: somebody who gets a picture, and finds in its own trade what would make it. */
import type { Picture } from "../picture";

/** Goes on in steps, so that others get a turn. */
export type Steps<T> = Generator<void, T>;

/**
 * What a hand can do. The picture goes into `find` alone. What is passed on comes out of `happen`,
 * and that is given the cause and nothing else: there is no way round it.
 */
export interface Hand<Cause> {
  /** Works out what would make a picture, seen as ink or no ink. */
  find(seen: Uint8Array): Steps<Cause>;
  /** Lets it happen. */
  happen(cause: Cause): Steps<Picture> | Picture;
  show(cause: Cause): { picture: Picture; said: string };
}

/** Goes through all the steps at once. */
export function through<T>(steps: Steps<T>): T {
  let one = steps.next();
  while (!one.done) one = steps.next();
  return one.value;
}

export const count = (n: number, thing: string) =>
  `${n.toLocaleString("en")} ${thing}${n === 1 ? "" : "s"}`;

/** Stretches a field of numbers over the greys. */
export function greys(field: ArrayLike<number>, width: number, height: number): Picture {
  let [low, high] = [Infinity, -Infinity];
  for (let i = 0; i < field.length; i++) {
    low = Math.min(low, field[i]);
    high = Math.max(high, field[i]);
  }
  const span = high - low || 1;
  return { width, height, ink: Float32Array.from(field, (v) => (v - low) / span) };
}
