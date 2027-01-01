/**
 * A piece: one cause, and nothing of what it is the cause of. The file does not say what will come of
 * it; whoever wants to know has to let it happen.
 *
 *     version · kind · digest of all the rest (16 bytes) · the cause, as its note describes it
 */
import { reading, writing } from "../works/pieces/coder";
import { digest, hex } from "../works/pieces/digest";
import { causeIn, isPng } from "../works/pieces/png";
import { KINDS, notes, type Causes, type Kind } from "./kinds";

const VERSION = 1;
const HEAD = 18;

export type Piece = {
  [K in Kind]: {
    kind: K;
    cause: Causes[K];
    bytes: Uint8Array<ArrayBuffer>;
    /** The first eight digits of its digest: a name that says nothing. */
    name: string;
  };
}[Kind];

/** What can be wrong with a file, in words for whoever brought it. */
export const TROUBLE = {
  strange: "There is no cause in this file. A piece is a PNG that was saved here.",
  damaged: "This piece is damaged: its digest does not match what is in it.",
  newer: "This piece was made by a later version of the site.",
};
export type Trouble = keyof typeof TROUBLE;
export class PieceError extends Error {
  constructor(readonly trouble: Trouble) {
    super(TROUBLE[trouble]);
  }
}

const nameOf = (bytes: Uint8Array) => hex(bytes.subarray(2, 6));
const seal = (kind: number, body: Uint8Array) => digest(Uint8Array.of(VERSION, kind, ...body));

/** Writes a cause down. The piece has it as it stands in the file, rounded. */
export function pack<K extends Kind>(kind: K, found: Causes[K]): Piece {
  const coder = writing();
  const cause = notes[kind](coder, found);
  const body = coder.end();
  const bytes = new Uint8Array(HEAD + body.length);
  const number = KINDS.indexOf(kind);
  bytes.set([VERSION, number]);
  bytes.set(seal(number, body).subarray(0, HEAD - 2), 2);
  bytes.set(body, HEAD);
  return { kind, cause, bytes, name: nameOf(bytes) } as Piece;
}

/** The piece in these bytes: those of a picture that has one, or its own. */
export function unpack(file: Uint8Array): Piece {
  let bytes: Uint8Array | null = file;
  if (isPng(file)) {
    try {
      bytes = causeIn(file);
    } catch {
      throw new PieceError("damaged");
    }
  }
  if (!bytes || bytes.length < HEAD) throw new PieceError("strange");
  const [version, number] = bytes;
  if (version > VERSION && isPng(file)) throw new PieceError("newer");
  const kind = KINDS[number];
  if (version !== VERSION || !kind) throw new PieceError("strange");
  const body = bytes.slice(HEAD);
  const sealed = seal(number, body);
  if (bytes.subarray(2, HEAD).some((byte, i) => byte !== sealed[i]))
    throw new PieceError("damaged");
  const cause = notes[kind](reading(body), null);
  return { kind, cause, bytes: bytes.slice(), name: nameOf(bytes) } as Piece;
}
