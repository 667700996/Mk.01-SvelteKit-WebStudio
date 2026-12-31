/**
 * Finds a sound whose picture is a word.
 *
 * A picture keeps only how strong the sound is at each place, not its phase, so there is nothing
 * to turn round. The sound is searched for instead: the sum of (strength − asked)² over the whole
 * picture is made as small as it gets, by L-BFGS on all 24,576 samples.
 *
 * Seen along a straight line that sum is a polynomial of the fourth degree in the step. One
 * transform of the direction gives its coefficients, and no step has to be tried: each is exactly
 * as long as it should be.
 */
import { mulberry32 } from "../random";
import { createFFT } from "./fourier";
import {
  ask,
  bell,
  COARSE,
  createLook,
  FINE,
  FRAMES,
  HOP,
  HIGHEST,
  LENGTH,
  LOWEST,
  NOTE,
  PITCHES,
  RATE,
  SPAN,
  toByte,
  type Voice,
} from "./picture";

export interface FindJob {
  /** Ink per cell, as in `LETTERS`. */
  letters: Float32Array;
  voice: Voice;
}

/** Strengths on the fine raster, as bytes: `strength(byte)` is the way back. */
export type Print = Uint8Array<ArrayBuffer>;

export type FindNews =
  | { type: "live"; round: number; miss: number; print: Print }
  | {
      type: "done";
      round: number;
      miss: number;
      print: Print;
      /** At `SOLD` samples a second. */
      samples: Float32Array<ArrayBuffer>;
      holes: Holes;
    };

/** Holes inside the ink, and cells that the ink covers. */
export interface Holes {
  holes: number;
  cells: number;
}

/** Samples a second of the finished sound. */
export const SOLD = 48000;
const ROUNDS = { note: 160, solid: 240 };
/** Rounds between two pictures for the page. */
const EVERY = 6;
/** Steps that L-BFGS remembers. */
const MEMORY = 8;

/** One complex number for each place of the coarse picture. */
export interface Waves {
  re: Float64Array;
  im: Float64Array;
}
export const waves = (): Waves => ({
  re: new Float64Array(FRAMES * PITCHES),
  im: new Float64Array(FRAMES * PITCHES),
});

const fft = createFFT(SPAN);
const window = bell(SPAN);
const re = new Float64Array(SPAN);
const im = new Float64Array(SPAN);
/** The sound runs in a ring: its end is followed by its beginning. */
const around = (at: number) => (at < 0 ? at + LENGTH : at < LENGTH ? at : at - LENGTH);

/** The sample that a column is centred on. */
const centreOf = (column: number) => (column + 0.5) * HOP;

/** Sound to picture, phases included. Two columns go through one transform. */
export function analyse(sound: Float64Array, to: Waves) {
  for (let j = 0; j < FRAMES; j += 2) {
    for (let i = 0; i < SPAN; i++) {
      // Turned by half, so that phases are counted from the middle of the bell.
      const into = (i + SPAN / 2) % SPAN;
      const at = centreOf(j) + i - SPAN / 2;
      re[into] = window[i] * sound[around(at)];
      im[into] = window[i] * sound[around(at + HOP)];
    }
    fft(re, im);
    const a = j * PITCHES;
    const b = a + PITCHES;
    for (let k = 0; k < PITCHES; k++) {
      const m = (SPAN - k) % SPAN;
      to.re[a + k] = (re[k] + re[m]) / 2;
      to.im[a + k] = (im[k] - im[m]) / 2;
      to.re[b + k] = (im[k] + im[m]) / 2;
      to.im[b + k] = (re[m] - re[k]) / 2;
    }
  }
}

/** The transpose of `analyse`: what each sample has to do with a picture. */
export function transpose(from: Waves, sound: Float64Array) {
  sound.fill(0);
  for (let j = 0; j < FRAMES; j += 2) {
    const a = j * PITCHES;
    const b = a + PITCHES;
    re.fill(0);
    im.fill(0);
    for (let k = 0; k < PITCHES; k++) {
      const m = (SPAN - k) % SPAN;
      const ar = from.re[a + k] / 2;
      const ai = from.im[a + k] / 2;
      const br = from.re[b + k] / 2;
      const bi = from.im[b + k] / 2;
      re[k] += ar - bi;
      im[k] += ai + br;
      re[m] += ar + bi;
      im[m] += br - ai;
    }
    fft(im, re);
    for (let i = 0; i < SPAN; i++) {
      const out = (i + SPAN / 2) % SPAN;
      const at = centreOf(j) + i - SPAN / 2;
      sound[around(at)] += window[i] * re[out];
      sound[around(at + HOP)] += window[i] * im[out];
    }
  }
}

const dot = (a: Float64Array, b: Float64Array) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};

/** Solid: the strengths asked for, with phases by lot. The holes find their places from there. */
function anyhow(asked: Float32Array) {
  const random = mulberry32(0x5010);
  const seen = waves();
  for (let i = 0; i < asked.length; i++) {
    const phase = 2 * Math.PI * random();
    seen.re[i] = Math.sqrt(asked[i]) * Math.cos(phase);
    seen.im[i] = Math.sqrt(asked[i]) * Math.sin(phase);
  }
  const sound = new Float64Array(LENGTH);
  transpose(seen, sound);
  return sound;
}

/** One note: its overtones, each as loud from moment to moment as the word has ink there. */
function chorus(letters: Float32Array) {
  const random = mulberry32(0x5010);
  const tones = HIGHEST - LOWEST + 1;
  const ink = ask(letters, "note", {
    columns: FRAMES,
    pitches: tones,
    from: LOWEST * NOTE,
    step: NOTE,
  });
  const size = 2 / window.reduce((sum, w) => sum + w, 0);
  const sound = new Float64Array(LENGTH);
  for (let tone = 0; tone < tones; tone++) {
    const turn = (2 * Math.PI * (LOWEST + tone) * NOTE) / RATE;
    const start = 2 * Math.PI * random();
    for (let i = 0; i < LENGTH; i++) {
      const j = Math.min(FRAMES - 1.001, Math.max(0, i / HOP - 0.5));
      const [a, b] = [Math.floor(j), j % 1];
      const much = ink[a * tones + tone] * (1 - b) + ink[(a + 1) * tones + tone] * b;
      sound[i] += size * Math.sqrt(much) * Math.cos(turn * i + start);
    }
  }
  return sound;
}

/** The place where the slope of a fourth-degree polynomial first turns upwards. */
function lowest([, c1, c2, c3, c4]: number[]) {
  const slope = (t: number) => c1 + t * (2 * c2 + t * (3 * c3 + t * 4 * c4));
  let [low, high] = [0, 1];
  while (slope(high) < 0) high *= 2;
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    if (slope(middle) < 0) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

export interface Search {
  sound: Float64Array;
  /** Its picture, with phases. */
  seen: Waves;
  /** What is left of the sum, as a share of the picture asked for. */
  miss: number;
}

/** Changes `sound` in place, and shows it after every round. */
export function* search(asked: Float32Array, sound = anyhow(asked)): Generator<Search> {
  const seen = waves();
  const along = waves();
  const pull = waves();
  const places = asked.length;
  const all = asked.reduce((sum, a) => sum + a * a, 0);
  analyse(sound, seen);

  // The right loudness to begin with.
  let both = 0;
  let own = 0;
  for (let i = 0; i < places; i++) {
    const strength = seen.re[i] ** 2 + seen.im[i] ** 2;
    both += strength * asked[i];
    own += strength ** 2;
  }
  const louder = Math.sqrt(both / own);
  for (let i = 0; i < LENGTH; i++) sound[i] *= louder;
  for (let i = 0; i < places; i++) {
    seen.re[i] *= louder;
    seen.im[i] *= louder;
  }

  const slope = new Float64Array(LENGTH);
  const measure = () => {
    let sum = 0;
    for (let i = 0; i < places; i++) {
      const over = seen.re[i] ** 2 + seen.im[i] ** 2 - asked[i];
      sum += over * over;
      pull.re[i] = 4 * over * seen.re[i];
      pull.im[i] = 4 * over * seen.im[i];
    }
    transpose(pull, slope);
    return Math.sqrt(sum / all);
  };
  let miss = measure();
  yield { sound, seen, miss };

  const past: { step: Float64Array; turn: Float64Array; scale: number }[] = [];
  const way = new Float64Array(LENGTH);
  for (;;) {
    way.set(slope);
    const shares = past.map(() => 0);
    for (let p = past.length - 1; p >= 0; p--) {
      const { step, turn, scale } = past[p];
      shares[p] = scale * dot(step, way);
      for (let i = 0; i < LENGTH; i++) way[i] -= shares[p] * turn[i];
    }
    const last = past.at(-1);
    if (last) {
      const size = 1 / (last.scale * dot(last.turn, last.turn));
      for (let i = 0; i < LENGTH; i++) way[i] *= size;
    }
    past.forEach(({ step, turn, scale }, p) => {
      const back = shares[p] - scale * dot(turn, way);
      for (let i = 0; i < LENGTH; i++) way[i] += back * step[i];
    });
    for (let i = 0; i < LENGTH; i++) way[i] = -way[i];

    analyse(way, along);
    const c = [0, 0, 0, 0, 0];
    for (let i = 0; i < places; i++) {
      const sr = seen.re[i];
      const si = seen.im[i];
      const wr = along.re[i];
      const wi = along.im[i];
      const over = sr * sr + si * si - asked[i];
      const once = 2 * (sr * wr + si * wi);
      const twice = wr * wr + wi * wi;
      c[1] += 2 * over * once;
      c[2] += once * once + 2 * over * twice;
      c[3] += 2 * once * twice;
      c[4] += twice * twice;
    }
    // Nowhere to go: the sound is as good as it gets.
    if (!(c[1] < 0)) return;
    const far = lowest(c);
    const step = way.map((w) => far * w);
    const turn = slope.map((s) => -s);
    for (let i = 0; i < LENGTH; i++) sound[i] += step[i];
    for (let i = 0; i < places; i++) {
      seen.re[i] += far * along.re[i];
      seen.im[i] += far * along.im[i];
    }
    miss = measure();
    for (let i = 0; i < LENGTH; i++) turn[i] += slope[i];
    const curve = dot(step, turn);
    if (curve > 0) {
      past.push({ step, turn, scale: 1 / curve });
      if (past.length > MEMORY) past.shift();
    }
    yield { sound, seen, miss };
  }
}

/**
 * Counts the holes where the ink is full: places that the phase runs around once. Seen through a
 * bell, a sound has no other places without strength (Flandrin, 2015).
 */
export function holesIn(seen: Waves, asked: Float32Array): Holes {
  let holes = 0;
  let places = 0;
  const phase = (i: number) => Math.atan2(seen.im[i], seen.re[i]);
  const TURN = 2 * Math.PI;
  for (let j = 0; j + 1 < FRAMES; j++)
    for (let k = 0; k + 1 < PITCHES; k++) {
      const round = [
        j * PITCHES + k,
        (j + 1) * PITCHES + k,
        (j + 1) * PITCHES + k + 1,
        j * PITCHES + k + 1,
      ];
      if (round.some((i) => asked[i] < 0.9)) continue;
      places += 1;
      // From one column to the next every pitch turns by itself, the more the higher it is.
      const own = [k, 0, -(k + 1), 0].map((pitch) => (TURN * pitch * HOP) / SPAN);
      let turns = 0;
      round.forEach((from, side) => {
        const by = phase(round[(side + 1) % 4]) - phase(from) - own[side];
        turns += by - TURN * Math.round(by / TURN) + own[side];
      });
      holes += Math.abs(Math.round(turns / TURN));
    }
  return { holes, cells: (places * HOP) / SPAN };
}

const FINE_SPAN = Math.round(RATE / FINE.step);
const look = createLook(FINE_SPAN, bell(FINE_SPAN));
/** The picture as fine as it is drawn, worked out anew and not smoothed over. */
export function printOf(sound: ArrayLike<number>): Print {
  const print = new Uint8Array(FINE.columns * FINE.pitches);
  const first = Math.round(FINE.from / FINE.step);
  const hop = LENGTH / FINE.columns;
  for (let j = 0; j < FINE.columns; j += 2)
    look(
      (at) => sound[around(at)],
      [(j + 0.5) * hop, (j + 1.5) * hop],
      (which, k, much) => {
        if (k >= first) print[(j + which) * FINE.pitches + k - first] = toByte(much);
      },
      first + FINE.pitches,
    );
  return print;
}

/** The same sound with more samples a second: the Whittaker–Shannon sum, faded out over 16 samples. */
export function quicken(sound: ArrayLike<number>, rate = SOLD) {
  const REACH = 16;
  const more = rate / RATE;
  const samples = new Float32Array(Math.round(LENGTH * more));
  for (let i = 0; i < samples.length; i++) {
    const at = i / more;
    const near = Math.floor(at);
    let sum = 0;
    for (let n = near - REACH + 1; n <= near + REACH; n++) {
      const away = at - n;
      if (away === 0) {
        sum = sound[around(n)];
        break;
      }
      const sinc = Math.sin(Math.PI * away) / (Math.PI * away);
      sum += sound[around(n)] * sinc * Math.cos((Math.PI * away) / (2 * REACH)) ** 2;
    }
    samples[i] = sum;
  }
  return samples;
}

/** The whole way from a word to a sound. */
export function* findSound({ letters, voice }: FindJob): Generator<FindNews> {
  const asked = ask(letters, voice, COARSE);
  if (!asked.some((a) => a > 0.5)) return;
  let round = 0;
  let before = Infinity;
  let last: Search | null = null;
  for (last of search(asked, voice === "note" ? chorus(letters) : undefined)) {
    if (round % EVERY === 0) {
      yield { type: "live", round, miss: last.miss, print: printOf(last.sound) };
      // A solid sheet is never finished: its crystals only grow more slowly.
      if (before - last.miss < 2e-4) break;
      before = last.miss;
    }
    if (round++ === ROUNDS[voice]) break;
  }
  const { sound, seen, miss } = last!;
  yield {
    type: "done",
    round,
    miss,
    print: printOf(sound),
    samples: quicken(sound),
    holes: holesIn(seen, asked),
  };
}
