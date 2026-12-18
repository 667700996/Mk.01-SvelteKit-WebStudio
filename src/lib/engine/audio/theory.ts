/**
 * The music theory the generative engine composes with. Pure functions only:
 * everything here is unit-tested without an AudioContext.
 */
import { weighted, type Random } from '../random';

/**
 * Euclidean rhythm (Toussaint, 2005): spread `pulses` onsets as evenly as
 * possible over `steps`. E(3, 8) is the tresillo, E(5, 8) the cinquillo,
 * E(7, 16) a samba. Step i is an onset when (i·k mod n) < k — a closed form
 * that yields the same necklaces as Bjorklund's algorithm, always beginning
 * on the downbeat, with every gap within one step of every other.
 */
export function euclid(pulses: number, steps: number, rotation = 0): boolean[] {
  if (steps <= 0) return [];
  const k = Math.max(0, Math.min(steps, Math.round(pulses)));
  const r = ((rotation % steps) + steps) % steps;
  return Array.from({ length: steps }, (_, i) => (((i + r) * k) % steps) < k);
}

/** Semitone offsets from the root. */
export const scales = {
  lydian: [0, 2, 4, 6, 7, 9, 11],
  ionian: [0, 2, 4, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  pentatonic: [0, 2, 4, 7, 9],
  hirajoshi: [0, 2, 3, 7, 8],
} as const;

export type ScaleName = keyof typeof scales;

/** MIDI note → Hz, A4 = 440. */
export const mtof = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** A scale degree (any integer, negative or beyond an octave) → MIDI note. */
export function degreeToMidi(degree: number, scale: readonly number[], root: number) {
  const n = scale.length;
  const octave = Math.floor(degree / n);
  const index = ((degree % n) + n) % n;
  return root + octave * 12 + scale[index];
}

/** The triad built on a degree: root, third and fifth of the scale itself. */
export const triad = (degree: number) => [degree, degree + 2, degree + 4];

/**
 * A melodic random walk that sounds composed: steps are likelier than leaps,
 * leaps are followed by a step back (gap fill), and the line is pulled
 * gently towards home so it never drifts out of register.
 */
export function nextDegree(random: Random, current: number, previous: number, home = 0) {
  const moves = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  const lastMove = current - previous;
  const weights = moves.map((move) => {
    let w = [1, 2, 5, 9, 3, 9, 5, 2, 1][move + 4];
    if (Math.abs(lastMove) >= 3 && Math.sign(move) === -Math.sign(lastMove) && Math.abs(move) <= 2)
      w *= 3;
    const distance = current + move - home;
    w *= Math.exp(-(distance * distance) / 50);
    return w;
  });
  return current + moves[weighted(random, weights)];
}

/** A chord progression in scale degrees, one chord per bar. */
export const progressions = [
  [0, 5, 3, 4],
  [0, 3, 5, 4],
  [5, 3, 0, 4],
  [0, 4, 5, 3],
] as const;
