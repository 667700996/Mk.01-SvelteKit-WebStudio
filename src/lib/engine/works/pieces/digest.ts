/**
 * SHA-256 (FIPS 180-4). Browsers have one of their own, but only for pages that came over https, and
 * only with an answer that comes later.
 */
const primes = (many: number) => {
  const found: number[] = [];
  for (let n = 2; found.length < many; n++) if (found.every((p) => n % p)) found.push(n);
  return found;
};
/** The first 32 bits behind the point of a root of a prime. */
const behind = (root: number) => Math.floor((root % 1) * 2 ** 32);
const START = Int32Array.from(primes(8), (p) => behind(Math.sqrt(p)));
const ROUNDS = Int32Array.from(primes(64), (p) => behind(Math.cbrt(p)));

const turn = (v: number, by: number) => (v >>> by) | (v << (32 - by));

export function digest(message: Uint8Array): Uint8Array<ArrayBuffer> {
  // A one, then nothing, and at the end of the last block how long it was.
  const blocks = Math.ceil((message.length + 9) / 64);
  const padded = new Uint8Array(64 * blocks);
  padded.set(message);
  padded[message.length] = 128;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor(message.length / 2 ** 29));
  view.setUint32(padded.length - 4, (message.length * 8) >>> 0);

  const state = START.slice();
  const words = new Int32Array(64);
  for (let block = 0; block < blocks; block++) {
    for (let i = 0; i < 16; i++) words[i] = view.getInt32(64 * block + 4 * i);
    for (let i = 16; i < 64; i++) {
      const [far, near] = [words[i - 15], words[i - 2]];
      words[i] =
        words[i - 16] +
        words[i - 7] +
        (turn(far, 7) ^ turn(far, 18) ^ (far >>> 3)) +
        (turn(near, 17) ^ turn(near, 19) ^ (near >>> 10));
    }
    let [a, b, c, d, e, f, g, h] = state;
    for (let i = 0; i < 64; i++) {
      const choice = (e & f) ^ (~e & g);
      const most = (a & b) ^ (a & c) ^ (b & c);
      const first =
        (h + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + choice + ROUNDS[i] + words[i]) | 0;
      const second = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + most) | 0;
      [h, g, f, e, d, c, b, a] = [g, f, e, (d + first) | 0, c, b, a, (first + second) | 0];
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => (state[i] += v));
  }
  const out = new Uint8Array(32);
  state.forEach((v, i) => new DataView(out.buffer).setInt32(4 * i, v));
  return out;
}

export const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
