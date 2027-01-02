/** What is said of the drums: their keys, with all that each can sound, and how the work gets on. */
import { chordOf, IN_TUNE, type Tuning } from "./chords";
import { keysOf } from "./drum-keys";
import type { Place } from "./drum-lettering";
import type { PlacedSkin } from "./drum-skin";

/** One key of the instrument: a letter, several that are written as one, or one of the twins. */
interface DrumKey {
  name: string;
  /** Hz, ascending, of all its skins together. */
  pitches: number[];
  /** The name of its chord, and Hz of the notes, once its shape has them. */
  chord?: string;
  notes: number[];
  /** Cents that it is off its chord while it is being bent, when it can't be struck. Or null. */
  off: number | null;
}

export interface DrumStatus {
  phase: "blank" | "solving" | "bending" | "ready" | "failed";
  word: string;
  keys: DrumKey[];
  /** Skins solved, and how many there are. */
  solved: number;
  skins: number;
  /** Modes found, and how many λ the inertia counts say there are. */
  modes: number;
  counted: number;
  points: number;
  /** Milliseconds until the last skin was solved, or bent. */
  took: number;
  thread: "worker" | "main";
  /** The largest difference between the twins' pitches, as a fraction. */
  apart: number | null;
  /** The worst of the skins that were bent: cents before and after, and how far the outline moved. */
  tuned: { skins: number; before: number; cents: number; moved: number; reached: boolean } | null;
}

export const BLANK: DrumStatus = {
  phase: "blank",
  word: "",
  keys: [],
  solved: 0,
  skins: 0,
  modes: 0,
  counted: 0,
  points: 0,
  took: 0,
  thread: "worker",
  apart: null,
  tuned: null,
};

const most = <T>(all: T[], of: (one: T) => number) =>
  all.reduce((m, one) => Math.max(m, of(one)), 0);
const sum = <T>(all: T[], of: (one: T) => number) => all.reduce((s, one) => s + of(one), 0);

function keyOf(name: string, skins: PlacedSkin[], tuning: Tuning): DrumKey {
  const pitches = skins.flatMap(({ passing, voice }) => [...(passing?.pitches ?? voice.pitches)]);
  const passing = skins.flatMap((skin) => skin.passing ?? []);
  // A letter in several pieces has its chord when all of them do.
  const tuned = skins.filter((skin) => skin.tuned);
  const chord = tuned.length > 0 && tuned.every((skin) => skin.tuned!.cents <= IN_TUNE);
  return {
    name,
    pitches: pitches.sort((a, b) => a - b),
    chord: chord ? chordOf(tuning, tuned[0].letter)?.name : undefined,
    notes: chord ? [...tuned[0].voice.pitches.subarray(0, 3)] : [],
    off: passing.length ? most(passing, ({ cents }) => cents) : null,
  };
}

/** The keys, and for each the numbers of the letters in it. */
export function statusOf(
  word: { names: string[]; places: Place[]; skins: (PlacedSkin | undefined)[]; took: number },
  rest: Pick<DrumStatus, "phase" | "thread"> & { twins: boolean; tuning: Tuning },
): { status: DrumStatus; letters: number[][] } {
  const { names, places, took } = word;
  const { phase, thread, twins, tuning } = rest;
  const skins = word.skins.filter((skin) => !!skin);
  const done = skins.length > 0 && skins.length === word.skins.length;
  const letters = keysOf(places, skins, done);
  const keys = letters.map((own) => {
    const name = own.map((i) => names[i]).join("");
    return keyOf(
      name,
      skins.filter(({ letter }) => own.includes(letter)),
      tuning,
    );
  });
  const bent = skins.flatMap(({ tuned }) => tuned ?? []);
  const cents = most(bent, (tuned) => tuned.cents);
  const [a, b] = keys;
  const status: DrumStatus = {
    phase,
    word: names.join(""),
    keys,
    solved: skins.length,
    skins: word.skins.length,
    modes: sum(skins, ({ values }) => values.length),
    counted: sum(skins, ({ counted }) => counted),
    points: sum(skins, ({ cells }) => cells.length),
    took,
    thread,
    apart:
      twins && phase === "ready"
        ? most([...a.pitches.keys()], (k) => Math.abs(a.pitches[k] / b.pitches[k] - 1))
        : null,
    tuned: bent.length
      ? {
          skins: bent.length,
          before: most(bent, (tuned) => tuned.before),
          cents,
          moved: most(bent, (tuned) => tuned.moved),
          reached: cents <= IN_TUNE,
        }
      : null,
  };
  return { status, letters };
}
