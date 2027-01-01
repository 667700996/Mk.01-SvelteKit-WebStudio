/**
 * A few bytes more in a PNG. The format is a row of chunks, each with a name, and a reader passes over
 * those it does not know. Ours is called `caUS`. The letters are small or large for a reason: not
 * needed for the picture, not a public chunk, and not to be copied into a picture that has been changed.
 */
import { digest } from "./digest";

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const NAME = "caUS";

/** The checksum of every PNG chunk: the remainder after a division of polynomials over two numbers. */
const REMAINDERS = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
export function checksum(bytes: Uint8Array) {
  let rest = 0xffffffff;
  for (const byte of bytes) rest = REMAINDERS[(rest ^ byte) & 255] ^ (rest >>> 8);
  return ~rest >>> 0;
}

interface Chunk {
  name: string;
  /** Where it begins in the file, and where the next one does. */
  from: number;
  to: number;
  data: Uint8Array;
  whole: boolean;
}
function* chunks(file: Uint8Array): Generator<Chunk> {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  for (let from = SIGNATURE.length; from + 12 <= file.length; ) {
    const length = view.getUint32(from);
    const to = from + 12 + length;
    if (to > file.length) return;
    yield {
      name: String.fromCharCode(...file.subarray(from + 4, from + 8)),
      from,
      to,
      data: file.subarray(from + 8, to - 4),
      whole: checksum(file.subarray(from + 4, to - 4)) === view.getUint32(to - 4),
    };
    from = to;
  }
}

export const isPng = (file: Uint8Array) => SIGNATURE.every((byte, i) => file[i] === byte);

/** Bytes of the digest that is put behind ours. */
const SEAL = 16;
/** Of all that is in the file but the chunk itself, and of what is in the chunk. */
const sealOf = (before: Uint8Array, bytes: Uint8Array, after: Uint8Array) =>
  digest(Uint8Array.of(...digest(before), ...digest(bytes), ...digest(after))).subarray(0, SEAL);

/** The same picture with these bytes in it, before its last chunk, and a seal on the two of them. */
export function withCause(png: Uint8Array, bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const end = [...chunks(png)].find(({ name }) => name === "IEND");
  if (!isPng(png) || !end) throw new Error("not a PNG");
  const [before, after] = [png.subarray(0, end.from), png.subarray(end.from)];
  const long = bytes.length + SEAL;
  const out = new Uint8Array(png.length + long + 12);
  const view = new DataView(out.buffer);
  const data = end.from + 8;
  out.set(before);
  view.setUint32(end.from, long);
  for (let i = 0; i < 4; i++) out[end.from + 4 + i] = NAME.charCodeAt(i);
  out.set(bytes, data);
  out.set(sealOf(before, bytes, after), data + bytes.length);
  view.setUint32(data + long, checksum(out.subarray(end.from + 4, data + long)));
  out.set(after, data + long + 4);
  return out;
}

/** The bytes in a picture; null if it has none. A picture that is not the one they were put in is refused. */
export function causeIn(png: Uint8Array): Uint8Array | null {
  const ours = [...chunks(png)].find(({ name }) => name === NAME);
  if (!ours) return null;
  const at = ours.data.length - SEAL;
  const bytes = ours.data.slice(0, Math.max(0, at));
  const seal = sealOf(png.subarray(0, ours.from), bytes, png.subarray(ours.to));
  if (at < 0 || !ours.whole || seal.some((byte, i) => byte !== ours.data[at + i]))
    throw new Error("damaged");
  return bytes;
}
