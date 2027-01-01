/** What several of the unit tests need. */

/** Runs a generator to its end, and gives what it came to. */
export function finish<Step, Result>(work: Generator<Step, Result>): Result {
  let next = work.next();
  while (!next.done) next = work.next();
  return next.value;
}

/** A turn of the event loop, for whoever waits for a word from this thread. See unit.setup.ts. */
export const breath = () => new Promise<void>((next) => setTimeout(next));
