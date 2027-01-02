/**
 * One skin in its place in the word, and how it moves: every mode is an arrow that turns at its own
 * pace and gets shorter. Only a blow adds to the arrows.
 */
import { MODES, type Place } from "./drum-lettering";
import { ownerOf, type Skin } from "./skins";
import { blow, type Voice } from "./strike";

/** The picture runs this many times slower than the sound, and rings longer. */
const SLOWER = 60;
const LINGER = 2.5;
/** Seconds in which a skin fades in, once solved. */
const FADE = 0.25;
/** A mode that moves less than this is at rest. */
const STILL = 2e-3;
/** From a stick's tip to the heel of a hand, in cells: about a hundredth of a letter each. */
const MALLET = { stick: 1.2, more: 9 };

export interface PlacedSkin extends Skin {
  /** The letter that it is most of, or belongs to. */
  letter: number;
  columns: readonly [number, number];
  voice: Voice;
  /** Displacement and velocity of every mode, as one turning arrow each. */
  sine: Float64Array;
  cosine: Float64Array;
  /** 0…1 while the skin fades in, once solved. */
  shown: number;
  /** A good place to hit: where the lowest mode swings widest, a little off it. */
  middle: readonly [number, number];
  /** Hz of its lowest pitches while it is being bent, and how many cents it is off. */
  passing: { pitches: Float64Array; cents: number } | null;
}

/** `old` is the same skin before it was bent. */
export function place(skin: Skin, places: Place[], old?: PlacedSkin): PlacedSkin {
  const { cells, shapes, width } = skin;
  const n = cells.length;
  const count = shapes.length / n;
  // Unit length to unit height, near enough: a skin's size should not decide how bright it is.
  for (let i = 0; i < shapes.length; i++) shapes[i] *= Math.sqrt(n);
  let [first, last, best] = [width, 0, 0];
  cells.forEach((cell, i) => {
    first = Math.min(first, cell % width);
    last = Math.max(last, cell % width);
    if (Math.abs(shapes[i]) > Math.abs(shapes[best])) best = i;
  });
  return {
    ...skin,
    letter: old?.letter ?? ownerOf(cells, width, places).index,
    columns: [first, last],
    voice: { pitches: new Float64Array(count), decays: new Float64Array(count) },
    sine: new Float64Array(count),
    cosine: new Float64Array(count),
    shown: old?.shown ?? 0,
    passing: null,
    middle: [(cells[best] % width) + 1.5, Math.floor(cells[best] / width) - 1],
  };
}

export interface Blow {
  skin: PlacedSkin;
  push: Float64Array;
}

/** `level` makes every blow as loud as the next, however far the skin gives there. */
export function hit(skin: PlacedSkin, x: number, y: number, soft: number, level = false): Blow {
  const push = blow(skin, x, y, MALLET.stick + soft * MALLET.more);
  const { pitches } = skin.voice;
  if (level) {
    const loud = push.reduce((sum, p, k) => sum + p ** 2 / pitches[k], 0);
    const by = Math.sqrt(1 / pitches[0] / (loud || 1));
    push.forEach((p, k) => (push[k] = p * by));
  }
  push.forEach((p, k) => (skin.cosine[k] += (p * pitches[0]) / pitches[k]));
  return { skin, push };
}

/** Near its middle, or with one mallet for each note of its chord, where that note is. */
export const hitWell = (skin: PlacedSkin, soft: number): Blow[] =>
  skin.tuned
    ? skin.tuned.spots.map((cell) =>
        hit(skin, cell % skin.width, Math.floor(cell / skin.width), soft, true),
      )
    : [hit(skin, ...skin.middle, soft)];

export const calm = (skin: PlacedSkin) => {
  skin.sine.fill(0);
  skin.cosine.fill(0);
};

/** Writes how far every mode is out into `state`, from `at`, after so many seconds more; with
 * `alone`, only that one. Returns whether anything still moves. */
export function swing(
  skin: PlacedSkin,
  state: Float32Array,
  at: number,
  { dt, reduced, alone }: { dt: number; reduced: boolean; alone: number },
): boolean {
  skin.shown = reduced ? 1 : Math.min(1, skin.shown + dt / FADE);
  state[at + MODES] = skin.shown;
  let busy = skin.shown < 1;
  if (alone >= 0) {
    if (alone < skin.values.length) state[at + alone] = 1;
    return busy;
  }
  const { pitches, decays } = skin.voice;
  for (let k = 0; k < Math.min(MODES, pitches.length); k++) {
    if (reduced) {
      // The skin as it stands an eighth of a turn after the blow, held there.
      state[at + k] = skin.cosine[k] * Math.sin(((Math.PI / 4) * pitches[k]) / pitches[0]);
      continue;
    }
    const angle = (2 * Math.PI * pitches[k] * dt) / SLOWER;
    const keep = Math.exp((-decays[k] * dt) / LINGER);
    const [s, c] = [skin.sine[k], skin.cosine[k]];
    skin.sine[k] = keep * (s * Math.cos(angle) + c * Math.sin(angle));
    skin.cosine[k] = keep * (c * Math.cos(angle) - s * Math.sin(angle));
    state[at + k] = skin.sine[k];
    busy ||= Math.abs(s) + Math.abs(c) > STILL;
  }
  return busy;
}
