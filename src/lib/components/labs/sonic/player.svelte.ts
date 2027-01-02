/**
 * The synthesiser as the page sees it. It is made at the first press, because no browser lets a
 * page sound before, and it follows the score from then on.
 */
import { GenerativeEngine } from "$lib/engine/audio/engine";
import { SOLD } from "$lib/engine/audio/picture";
import type { Score } from "./score.svelte";

type Sound = Float32Array<ArrayBuffer>;

export class Player {
  playing = $state(false);
  step = $state(-1);
  bar = $state(0);
  /** The last note of the bell, as MIDI counts them. */
  note = $state<number | null>(null);
  /** Milliseconds from the engine to the ear. */
  latency = $state<number | null>(null);
  rate = $state<number | null>(null);
  engine: GenerativeEngine | null = null;
  #spectrum: Uint8Array<ArrayBuffer> | null = null;
  #sound: Sound | null = null;
  #score: Score;
  /** Whether the score is to be heard. */
  #band: () => boolean;
  #onkick: () => void;

  constructor(score: Score, band: () => boolean, onkick: () => void) {
    [this.#score, this.#band, this.#onkick] = [score, band, onkick];
    // What is read comes first: the engine is not a state, and an effect that returned before it
    // had read anything would never run again.
    $effect(() => {
      const { tempo, scale, swing, density, seed } = score.settings;
      const settings = { tempo, scale, swing, density, band: band() };
      if (!this.engine) return;
      Object.assign(this.engine.settings, settings);
      if (this.engine.settings.seed !== seed) this.engine.reseed(seed);
    });
    $effect(() => {
      const { patterns } = score;
      if (this.engine) this.engine.patterns = patterns;
    });
    $effect(() => () => {
      void this.engine?.dispose();
      this.engine = null;
    });
  }

  /** The word to sing, or none. It is sung from its next turn on. */
  give(sound: Sound | null) {
    this.#sound = sound;
    this.engine?.sing(sound, SOLD);
  }
  get sound() {
    return this.#sound;
  }

  /** How loud every band is at this moment, while anything plays. */
  spectrum() {
    if (!this.engine?.playing || !this.#spectrum) return null;
    this.engine.analyser.getByteFrequencyData(this.#spectrum);
    return this.#spectrum;
  }

  async start(withWord: boolean) {
    const engine = (this.engine ??= this.#make());
    // From the beginning, and nothing twice.
    engine.sing(withWord ? this.#sound : null, SOLD);
    await engine.start();
    this.playing = engine.playing;
    this.latency = (engine.ctx.baseLatency + (engine.ctx.outputLatency || 0)) * 1000;
  }

  stop() {
    this.engine?.stop();
    this.playing = false;
    this.step = -1;
  }

  #make() {
    const engine = new GenerativeEngine({
      ...$state.snapshot(this.#score.settings),
      band: this.#band(),
    });
    engine.patterns = this.#score.patterns;
    this.#spectrum = new Uint8Array(engine.analyser.frequencyBinCount);
    this.rate = engine.ctx.sampleRate;
    engine.onStep = ({ step, bar, note, voices }) => {
      [this.step, this.bar] = [step, bar];
      if (note !== null) this.note = note;
      if (voices.includes("kick")) this.#onkick();
    };
    return engine;
  }
}
