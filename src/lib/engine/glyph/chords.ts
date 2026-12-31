/**
 * What a word can be tuned to. The shape of a letter sets the intervals between
 * its pitches, and the tension of its skin sets how high they all are. So a chord
 * is asked of the outline, and its root of the tension.
 */
export interface Chord {
  name: string;
  /** The three lowest pitches, as whole numbers in just intonation. */
  ratios: readonly [number, number, number];
  /** The root, as a multiple of the lowest pitch of the word. */
  root: number;
}

const major = [4, 5, 6] as const;
const minor = [10, 12, 15] as const;

/** In cents. A good ear hears about this much. */
export const IN_TUNE = 5;

/** One chord for each letter, and round again where a word has more letters. */
export const TUNINGS = {
  drawn: [],
  major: [{ name: "I", ratios: major, root: 1 }],
  minor: [{ name: "i", ratios: minor, root: 1 }],
  song: [
    { name: "I", ratios: major, root: 1 },
    { name: "vi", ratios: minor, root: 5 / 3 },
    { name: "IV", ratios: major, root: 4 / 3 },
    { name: "V", ratios: major, root: 3 / 2 },
  ],
} satisfies Record<string, Chord[]>;

export type Tuning = keyof typeof TUNINGS;

export const chordOf = (tuning: Tuning, letter: number): Chord | undefined =>
  (TUNINGS[tuning] as Chord[])[letter % TUNINGS[tuning].length];
