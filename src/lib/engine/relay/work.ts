/** What the worker does: hands a picture down the line, and has every one that comes out read. */
import { eye, likeness, type Picture } from "./picture";
import { read, type Alphabet, type Reading } from "./reader";
import { pass, type HandName, type Work } from "./stations";

export interface RelayJob {
  /** What the first of them is given. */
  picture: Picture;
  order: HandName[];
  /** Whether the picture itself is to be read again first: somebody changed it. */
  reread?: boolean;
  /** The signs that the reader knows, or none if it is not to read. */
  sizes: Alphabet[];
}

export interface Leg {
  /** Null if the hand could do nothing with what it got, and passed it on as it was. */
  work: Work | null;
  /** How like what it was given, from 0 to 1. */
  like: number;
  reading: Reading | null;
}
export type RelayNews =
  | { type: "read"; reading: Reading }
  | { type: "busy"; at: number }
  | { type: "leg"; at: number; leg: Leg };

export function* relay({ picture, order, sizes, reread }: RelayJob): Generator<RelayNews> {
  if (reread && sizes.length) yield { type: "read", reading: read(eye(picture), sizes) };
  let given = picture;
  for (const [at, name] of order.entries()) {
    yield { type: "busy", at };
    let work: Work | null = null;
    try {
      const doing = pass(name, given);
      let one = doing.next();
      for (; !one.done; one = doing.next());
      work = one.value;
    } catch {
      // It says so on the page. The others go on with what there is.
    }
    const [before, after] = [eye(given), eye(work?.out ?? given)];
    yield {
      type: "leg",
      at,
      leg: {
        work,
        like: likeness(before, after),
        reading: sizes.length ? read(after, sizes) : null,
      },
    };
    given = work?.out ?? given;
  }
}
