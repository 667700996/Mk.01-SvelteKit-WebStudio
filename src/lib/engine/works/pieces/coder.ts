/**
 * An arithmetic coder that learns what it codes, and works the same in both directions.
 *
 * Before every bit it is asked how likely a 1 is, by counts kept for each thing the place may remind
 * one of. A mixer weighs their opinions, and learns whom to believe (Mahoney's logistic mixing). The
 * bit then costs as much as it was surprising: −log₂ p.
 *
 * What is to be coded is described once. `bit(value, …)` writes the value or, when the coder reads,
 * ignores it and returns the one that was written: no description can be right for writing and wrong
 * for reading. All of it is whole-number arithmetic, for a file made in one browser has to open in
 * every other, and their fractions may differ.
 */

/** Probabilities are out of 65,536, and their logits come in steps of 1/256. */
const WHOLE = 65536;
const FAR = 2815;
export const chanceOf = (logit: number) => WHOLE / (1 + Math.exp(-logit / 256));
export const logitOf = (chance: number) => 256 * Math.log((chance + 0.5) / (4095.5 - chance));
/**
 * These two tables are the only fractions. Every browser rounds them alike as long as none lies close
 * to a half, and a test sees to that.
 */
const CHANCE = Int32Array.from({ length: 2 * FAR + 1 }, (_, i) => Math.round(chanceOf(i - FAR)));
const LOGIT = Int32Array.from({ length: 4096 }, (_, i) => Math.round(logitOf(i)));

/** How far a count moves towards what it sees: far at first, and never less than this. */
const PACE = Int32Array.from({ length: 256 }, (_, n) => Math.floor(WHOLE / (n + 1.6)));
const STEADIEST = 250;

/** Slots for the counts of one opinion: 2^20. */
const SLOTS = 20;
/** The most opinions there can be of one bit. */
const MOST = 6;
/** Kinds of bits, each with a mixer of its own. */
const KINDS = 256;

export interface Coder {
  readonly reads: boolean;
  /** One bit of a kind (below 256), and what it may remind one of: up to six whole numbers. */
  bit(value: number, kind: number, ...signs: number[]): number;
  /** So many bits with nothing to go by. */
  plain(value: number, bits: number): number;
}
export interface Writer extends Coder {
  /** Everything written so far. The writer is done then. */
  end(): Uint8Array;
}

function createCoder(from: Uint8Array | null): Writer {
  // The number that the bytes spell lies between these two, whatever is still to come.
  let [low, high] = [0, 2 ** 32 - 1];
  let bytes = new Uint8Array(from ? 0 : 4096);
  let size = 0;
  let spelled = 0;
  let next = 0;
  const take = () => (from && next < from.length ? from[next++] : 0);
  const put = (byte: number) => {
    if (size === bytes.length) {
      const more = new Uint8Array(2 * size);
      more.set(bytes);
      bytes = more;
    }
    bytes[size++] = byte;
  };
  if (from) for (let i = 0; i < 4; i++) spelled = spelled * 256 + take();

  /** Halves the room in proportion to how likely a 1 is. */
  function split(value: number, chance: number) {
    const room = high - low;
    const middle =
      low + Math.floor(room / WHOLE) * chance + Math.floor(((room % WHOLE) * chance) / WHOLE);
    const bit = from ? (spelled <= middle ? 1 : 0) : value;
    if (bit) high = middle;
    else low = middle + 1;
    // A first byte that both ends share is settled.
    while ((low ^ high) >>> 24 === 0) {
      if (from) spelled = ((spelled << 8) >>> 0) + take();
      else put(high >>> 24);
      low = (low << 8) >>> 0;
      high = ((high << 8) >>> 0) + 255;
    }
    return bit;
  }

  const chances = Array.from({ length: MOST }, () => new Uint16Array(1 << SLOTS).fill(WHOLE / 2));
  const seen = Array.from({ length: MOST }, () => new Uint8Array(1 << SLOTS));
  const weights = new Int32Array(KINDS * MOST).fill(0.36 * WHOLE);
  const slots = new Int32Array(MOST);
  const says = new Int32Array(MOST);

  return {
    reads: from !== null,
    bit(value, kind, ...signs) {
      let sum = 0;
      for (let k = 0; k < signs.length; k++) {
        const slot =
          Math.imul(signs[k] ^ Math.imul(kind + 1, 0x2545f491), 0x9e3779b1) >>> (32 - SLOTS);
        slots[k] = slot;
        says[k] = LOGIT[chances[k][slot] >> 4];
        sum += says[k] * weights[kind * MOST + k];
      }
      const logit = Math.max(-FAR, Math.min(FAR, Math.floor(sum / WHOLE)));
      const chance = CHANCE[logit + FAR];
      const bit = split(value, chance);

      const target = bit * (WHOLE - 1);
      const wrong = target - chance;
      for (let k = 0; k < signs.length; k++) {
        const [slot, own] = [slots[k], chances[k]];
        weights[kind * MOST + k] += Math.floor((says[k] * wrong) / 2 ** 17);
        const n = seen[k][slot];
        own[slot] += Math.trunc(((target - own[slot]) * PACE[n]) / WHOLE);
        if (n < STEADIEST) seen[k][slot] = n + 1;
      }
      return bit;
    },
    plain(value, bits) {
      let out = 0;
      for (let k = bits - 1; k >= 0; k--)
        out = 2 * out + split(Math.floor(value / 2 ** k) % 2, WHOLE / 2);
      return out;
    },
    end() {
      // Four bytes name a number between the two ends for certain.
      for (let k = 24; k >= 0; k -= 8) put((high >>> k) & 255);
      // A reader takes what is missing for 0, so that much need not be said.
      const all = bytes.subarray(0, size);
      return all.slice(0, all.findLastIndex((byte) => byte !== 0) + 1);
    },
  };
}

export const writing = () => createCoder(null);
export const reading = (bytes: Uint8Array): Coder => createCoder(bytes);
