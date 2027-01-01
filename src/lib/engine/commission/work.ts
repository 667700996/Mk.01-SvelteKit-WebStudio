/** What the worker does with pieces: makes them, opens them, and finds out what they can take. */
import { through, type Hand } from "../relay/hands/hand";
import { eye, likeness, type Picture } from "../relay/picture";
import { read, type Alphabet, type Reading } from "../relay/reader";
import { hands } from "../relay/stations";
import { DEGREES, harmed } from "./harm";
import type { Causes, Kind } from "./kinds";
import { pack, unpack, type Piece } from "./piece";

export type CommissionJob = {
  /** The signs that the reader knows, or none if it is not to read. */
  sizes: Alphabet[];
} & (
  | { type: "make"; kind: Kind; picture: Picture }
  | { type: "open"; bytes: Uint8Array }
  | { type: "test"; bytes: Uint8Array }
);

/** What a cause leads to. */
export interface Outcome {
  picture: Picture;
  reading: Reading | null;
  /** How like the picture that was asked for, or the one that the sound cause leads to. */
  like: number | null;
}
export type CommissionNews =
  | { type: "piece"; piece: Piece; said: string; outcome: Outcome }
  | { type: "harmed"; degree: number; outcome: Outcome };

/** What is less like the wish than this is not a cause of it. */
const LEAST = 0.5;

/** One hand, whose causes are all of one kind. */
const handOf = <K extends Kind>(kind: K) => hands[kind] as unknown as Hand<Causes[K]>;

function happen<K extends Kind>(kind: K, cause: Causes[K]): Picture {
  const come = handOf(kind).happen(cause);
  return "next" in come ? through(come) : come;
}

export function* commission(job: CommissionJob): Generator<CommissionNews> {
  const { sizes } = job;
  const judge = (picture: Picture, wanted: Uint8Array | null): Outcome => {
    const seen = eye(picture);
    return {
      picture,
      reading: sizes.length ? read(seen, sizes) : null,
      like: wanted && likeness(wanted, seen),
    };
  };
  const presented = (piece: Piece, wanted: Uint8Array | null) => ({
    type: "piece" as const,
    piece,
    said: handOf(piece.kind).show(piece.cause as never).said,
    outcome: judge(happen(piece.kind, piece.cause as never), wanted),
  });

  if (job.type === "make") {
    const wanted = eye(job.picture);
    if (!wanted.includes(1)) throw new Error("nothing to see");
    const cause = through(handOf(job.kind).find(wanted));
    const news = presented(pack(job.kind, cause as never), wanted);
    // Something always comes of it. Whether that is what was asked for is another matter.
    if (news.outcome.like! < LEAST) throw new Error("nothing like it");
    return yield news;
  }
  const piece = unpack(job.bytes);
  if (job.type === "open") return yield presented(piece, null);
  const sound = eye(happen(piece.kind, piece.cause as never));
  for (let degree = 0; degree < DEGREES; degree++) {
    const cause = harmed(piece.kind, piece.cause as never, degree);
    yield { type: "harmed", degree, outcome: judge(happen(piece.kind, cause), sound) };
  }
}
