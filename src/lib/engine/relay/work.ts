/** What the worker does: hands a picture down the line, and has every one that comes out read. */
import { Nothing, through } from "./hands/hand";
import { eye, likeness, type Picture } from "./picture";
import { read, type Alphabet, type Reading } from "./reader";
import { pass, type HandName, type Turn, type Work } from "./stations";

export interface RelayJob {
  /** What the first of them is given. */
  picture: Picture;
  order: HandName[];
  /** Whether the picture itself is to be read again first: somebody changed it. */
  reread?: boolean;
  /** The signs that the reader knows, or none if it is not to read. */
  sizes: Alphabet[];
  /** Whether each of them is also to show what would come of the picture itself, taken for the cause. */
  taken?: boolean;
}

/** What came of something, held against what was given. */
export interface Come {
  out: Picture;
  like: number;
  reading: Reading | null;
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
  | { type: "leg"; at: number; leg: Leg }
  | { type: "taken"; at: number; come: Come };

/** One turn from beginning to end, or null if the hand found nothing. */
function turnOf(name: HandName, given: Picture): Turn | null {
  try {
    return through(pass(name, given));
  } catch (error) {
    // The page says so, and the others go on with what there is.
    if (error instanceof Nothing) return null;
    throw error;
  }
}

export function* relay(job: RelayJob): Generator<RelayNews> {
  const { picture, order, sizes } = job;
  const reading = (seen: Uint8Array) => (sizes.length ? read(seen, sizes) : null);
  if (job.reread && sizes.length) yield { type: "read", reading: read(eye(picture), sizes) };
  let given = picture;
  const turns: { before: Uint8Array; turn: Turn | null }[] = [];
  for (const [at, name] of order.entries()) {
    yield { type: "busy", at };
    const turn = turnOf(name, given);
    const before = eye(given);
    given = turn?.work.out ?? given;
    const after = eye(given);
    const leg = {
      work: turn?.work ?? null,
      like: likeness(before, after),
      reading: reading(after),
    };
    yield { type: "leg", at, leg };
    if (job.taken) turns.push({ before, turn });
  }
  for (const [at, { before, turn }] of turns.entries()) {
    if (!turn) continue;
    const out = through(turn.taken());
    const seen = eye(out);
    yield {
      type: "taken",
      at,
      come: { out, like: likeness(before, seen), reading: reading(seen) },
    };
  }
}
