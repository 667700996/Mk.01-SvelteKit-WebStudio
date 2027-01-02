/**
 * Hears what goes to the speakers: looks at the last samples that went out through the bell that
 * the word was drawn with, at the rate of the device, and only at columns that are new.
 */
import { bell, BELL, createLook, FINE, RATE, SECONDS } from "./picture";

/** What is going out, as the synthesiser has it. */
export interface Playing {
  scope: AnalyserNode;
  /** Seconds since the word began, and how loud it goes out. None before the first. */
  sung: { since: number; level: number } | null;
  /** Seconds from one word to the next. */
  round: number;
  /** Nothing else can be heard. */
  alone: boolean;
}

/** Samples around a column that are looked at. */
const SPAN = 8192;
/** Seconds on either side of a column that its bell still hears: at 4.2 half widths it is a 7000th. */
const REACH = (4.2 * BELL) / RATE;

const { columns, pitches, from: LOW, step: STEP } = FINE;
/** Seconds that a column is wide. */
const WIDE = SECONDS / columns;

export function createEar() {
  const heard = new Float32Array(columns * pitches);
  /** Columns that were heard with nothing else in them. */
  const known = new Uint8Array(columns);
  const column = [new Float32Array(SPAN / 2), new Float32Array(SPAN / 2)];
  let next = 0;
  let samples = new Float32Array(0);
  let look: ReturnType<typeof createLook> | null = null;
  let rate = 0;

  /** Two columns at a time: one transform does for both. */
  const take = (first: number, last: number, { since, level }: NonNullable<Playing["sung"]>) => {
    const loud = RATE / rate / level ** 2;
    const step = rate / SPAN;
    const place = (j: number) => samples.length - Math.round((since - (j + 0.5) * WIDE) * rate);
    look!(
      (i) => samples[i] ?? 0,
      [place(first), place(last)],
      (which, k, much) => (column[which][k] = much * loud),
      Math.ceil((LOW + pitches * STEP) / step) + 1,
    );
    for (let j = first; j <= last; j++)
      for (let k = 0; k < pitches; k++) {
        const at = (LOW + k * STEP) / step;
        const i = Math.floor(at);
        const [a, b] = [column[j - first][i], column[j - first][i + 1]];
        heard[j * pitches + k] = a * (i + 1 - at) + b * (at - i);
      }
  };

  return {
    /** Strength at every place of the fine picture, as far as it has been heard. */
    heard: heard as ArrayLike<number>,
    /** Every column of a word has been heard, and nothing else with it. */
    get whole() {
      return known.every(Boolean);
    },
    forget() {
      heard.fill(0);
      known.fill(0);
      next = 0;
    },
    /** Looks at what went out since the last time. Returns the first new column, and how many. */
    hear({ scope, sung, alone }: Playing): [first: number, count: number] | null {
      if (!sung) return null;
      if (rate !== scope.context.sampleRate) {
        rate = scope.context.sampleRate;
        samples = new Float32Array(scope.fftSize);
        look = createLook(SPAN, bell(SPAN, rate));
      }
      scope.getFloatTimeDomainData(samples);
      // Columns whose bell lies wholly within the samples there are.
      const last = Math.min(columns - 1, Math.floor((sung.since - REACH) / WIDE - 0.5));
      const first = Math.ceil((sung.since - samples.length / rate + REACH) / WIDE - 0.5);
      // A new round of the word has begun.
      if (last < next - 1) next = 0;
      const from = Math.max(0, next, first);
      if (last < from) return null;
      for (let j = from; j <= last; j += 2) take(j, Math.min(j + 1, last), sung);
      known.fill(alone ? 1 : 0, from, last + 1);
      next = last + 1;
      return [from, next - from];
    },
  };
}
