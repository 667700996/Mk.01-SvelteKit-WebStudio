/**
 * A generative synthesiser and sequencer in the Web Audio API — no samples,
 * no libraries, every sound made from oscillators and noise at runtime.
 *
 * Timing follows Chris Wilson's "A Tale of Two Clocks": a coarse JavaScript
 * timer wakes every 25 ms and schedules every step that falls within the next
 * 120 ms against the sample-accurate audio clock. The main thread can stall
 * for 100 ms and the groove does not move.
 *
 * Signal flow:
 *
 *   kick ─┐
 *   hat  ─┤
 *   bass ─┼─▶ bus ─▶ compressor ─▶ master ─┬─▶ analyser ─▶ destination
 *   bell ─┼─▶ send ─▶ convolver ─┘         │
 *   pad  ─┘   (procedural impulse)         │
 *   word ──────────────────────────────────┘
 *
 * On the way out a soft limiter catches what the two of them together may have too much.
 *
 * The word is a sound that was found, not played. It goes around the compressor, which would
 * squeeze the picture in it.
 *
 * The UI is told what happened through `onStep`, called from requestAnimationFrame
 * only once the audio clock actually reaches each step: sight and sound agree.
 */
import { mulberry32, type Random } from "../random";
import {
  degreeToMidi,
  euclid,
  mtof,
  nextDegree,
  progressions,
  scales,
  triad,
  type ScaleName,
} from "./theory";

export const VOICES = ["kick", "hat", "bass", "bell"] as const;
export type Voice = (typeof VOICES)[number];
export type Patterns = Record<Voice, boolean[]>;

export const STEPS = 16;
const LOOKAHEAD = 0.12;
/** The soonest that a sound can be asked for, in seconds: what comes sooner is late. */
const SOON = 0.03;
const TICK_MS = 25;

export interface EngineSettings {
  tempo: number;
  scale: ScaleName;
  /** 0…1: how many onsets each Euclidean pattern holds. */
  density: number;
  seed: number;
  swing: number;
  /** Off: only the word is heard, and nothing is played. */
  band: boolean;
}

/** A sound found for a word, and how loud it goes out. */
interface Song {
  buffer: AudioBuffer;
  level: number;
}

/** One time that it goes out. */
interface Sung {
  time: number;
  level: number;
  source: AudioBufferSourceNode;
  gain: GainNode;
}

/** Seconds that the reverb goes on for. */
const ROOM = 3.2;
/** Silence after a word, at least, in seconds. */
const BREATH = 0.35;

export interface StepEvent {
  step: number;
  bar: number;
  voices: Voice[];
  /** MIDI note the bell played, if it did. */
  note: number | null;
  chord: number;
}

/** Default patterns for a density: each voice gets its own Euclidean necklace. */
export function patternsFor(density: number, seed: number): Patterns {
  const random = mulberry32(seed);
  const span = (lo: number, hi: number) => Math.round(lo + (hi - lo) * density);
  return {
    kick: euclid(span(3, 5), STEPS),
    hat: euclid(span(5, 13), STEPS, 2),
    bass: euclid(span(3, 7), STEPS, Math.floor(random() * 4)),
    bell: euclid(span(4, 9), STEPS, Math.floor(random() * 16)),
  };
}

/** Exponentially decaying stereo noise: a believable room without a sample file. */
function impulse(ctx: BaseAudioContext, seconds: number, decay: number, random: Random) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const t = i / length;
      data[i] = (random() * 2 - 1) * (1 - t) ** decay;
    }
  }
  return buffer;
}

function noise(ctx: BaseAudioContext, random: Random) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
  return buffer;
}

/** Attack–decay envelope on an AudioParam, scheduled in audio time. */
function envelope(param: AudioParam, time: number, peak: number, attack: number, decay: number) {
  param.cancelScheduledValues(time);
  param.setValueAtTime(0.0001, time);
  param.exponentialRampToValueAtTime(peak, time + attack);
  param.exponentialRampToValueAtTime(0.0001, time + attack + decay);
}

export class GenerativeEngine {
  readonly ctx: AudioContext;
  readonly analyser: AnalyserNode;
  /** Keeps the last samples that went out. */
  readonly scope: AnalyserNode;
  settings: EngineSettings;
  patterns: Patterns;
  onStep: (event: StepEvent) => void = () => {};

  #bus: GainNode;
  #send: GainNode;
  #master: GainNode;
  #noise: AudioBuffer;
  #random: Random;
  #timer = 0;
  #frame = 0;
  #nextTime = 0;
  #step = 0;
  #bar = 0;
  #degree = 4;
  #previous = 4;
  #queue: { time: number; event: StepEvent }[] = [];
  #pads: OscillatorNode[] = [];
  #song: Song | null = null;
  #sung: Sung[] = [];
  /** When the next word may begin, and when the last sound of the score has died away. */
  #free = 0;
  #still = 0;
  /** Counts presses: one that waits for the audio to wake gives way to any later one. */
  #press = 0;

  constructor(settings: EngineSettings) {
    this.settings = { ...settings };
    this.patterns = patternsFor(settings.density, settings.seed);
    this.#random = mulberry32(settings.seed);

    const ctx = (this.ctx = new AudioContext({ latencyHint: "interactive" }));
    this.#master = new GainNode(ctx, { gain: 0 });
    const compressor = new DynamicsCompressorNode(ctx, {
      threshold: -18,
      knee: 12,
      ratio: 4,
      attack: 0.004,
      release: 0.18,
    });
    this.#bus = new GainNode(ctx, { gain: 0.8 });
    this.#send = new GainNode(ctx, { gain: 0.45 });
    const reverb = new ConvolverNode(ctx, { buffer: impulse(ctx, ROOM, 3.5, mulberry32(7)) });
    this.analyser = new AnalyserNode(ctx, { fftSize: 512, smoothingTimeConstant: 0.78 });
    // Two thirds of a second, so that a page held up for a moment misses nothing.
    this.scope = new AnalyserNode(ctx, { fftSize: 32768 });
    // Leaves everything below nine tenths as it is, and bends the rest so that it never clips.
    const half = new GainNode(ctx, { gain: 0.5 });
    const curve = Float32Array.from({ length: 4097 }, (_, i) => {
      const x = Math.abs(i / 1024 - 2);
      const kept = x < 0.9 ? x : 0.9 + 0.1 * Math.tanh((x - 0.9) / 0.1);
      return i < 2048 ? -kept : kept;
    });
    const limiter = new WaveShaperNode(ctx, { curve });
    this.#noise = noise(ctx, mulberry32(11));

    this.#bus.connect(compressor);
    this.#send.connect(reverb).connect(compressor);
    compressor.connect(this.#master).connect(this.analyser);
    this.analyser.connect(half).connect(limiter).connect(ctx.destination);
    this.analyser.connect(this.scope);
  }

  get playing() {
    return this.#timer !== 0;
  }

  get stepDuration() {
    return 60 / this.settings.tempo / 4;
  }

  async start() {
    if (this.playing) return;
    const mine = ++this.#press;
    await this.ctx.resume();
    if (mine !== this.#press || this.playing) return;
    const now = this.ctx.currentTime;
    this.#master.gain.cancelScheduledValues(now);
    this.#master.gain.setTargetAtTime(0.9, now, 0.08);
    this.#nextTime = now + 0.06;
    // A word begins with a bar, and so with the first.
    if (this.#song) this.#step = this.#bar = 0;
    this.#timer = window.setInterval(() => this.#schedule(), TICK_MS);
    this.#schedule();
    const drain = () => {
      this.#drain();
      this.#frame = requestAnimationFrame(drain);
    };
    this.#frame = requestAnimationFrame(drain);
  }

  stop() {
    this.#press += 1;
    if (!this.playing) return;
    clearInterval(this.#timer);
    cancelAnimationFrame(this.#frame);
    this.#timer = 0;
    this.#queue = [];
    const now = this.ctx.currentTime;
    this.#master.gain.setTargetAtTime(0, now, 0.12);
    for (const pad of this.#pads) pad.stop(now + 0.6);
    this.#pads = [];
    this.#hush(now);
  }

  /** The sound to sing from now on, or none. It starts with the next bar. */
  sing(samples: Float32Array<ArrayBuffer> | null, rate: number) {
    if (this.playing) this.#hush(this.ctx.currentTime);
    if (!samples) return void (this.#song = null);
    const buffer = this.ctx.createBuffer(1, samples.length, rate);
    buffer.copyToChannel(samples, 0);
    let peak = 0;
    let power = 0;
    for (const s of samples) {
      peak = Math.max(peak, Math.abs(s));
      power += s * s;
    }
    // As loud as the score, and never so loud that it clips.
    const level = Math.min(0.14 / Math.sqrt(power / samples.length), 0.8 / peak);
    this.#song = { buffer, level };
    // A new word does not wait for its turn.
    this.#free = 0;
  }

  /** The newest word that has begun: how long ago, in seconds, and how loud it goes out. */
  get sung() {
    const now = this.ctx.currentTime;
    const last = this.#sung.findLast(({ time }) => time <= now);
    return last ? { since: now - last.time, level: last.level } : null;
  }

  /** Seconds from one word to the next: whole bars, for every word begins with one. */
  get round() {
    const bar = this.stepDuration * STEPS;
    return bar * Math.ceil(((this.#song?.buffer.duration ?? 0) + BREATH) / bar);
  }

  /** Nothing of the score can be heard any more, not even the room it was in. */
  get alone() {
    return !this.settings.band && this.ctx.currentTime > this.#still;
  }

  #hush(now: number) {
    for (const { source, gain } of this.#sung) {
      gain.gain.setTargetAtTime(0, now, 0.02);
      source.stop(now + 0.15);
    }
    this.#sung = [];
    this.#free = 0;
  }

  reseed(seed: number) {
    this.settings.seed = seed;
    this.#random = mulberry32(seed);
    this.patterns = patternsFor(this.settings.density, seed);
  }

  async dispose() {
    this.stop();
    await this.ctx.close();
  }

  // Scheduling ---------------------------------------------------------------

  #schedule() {
    // Held up for longer than it looks ahead, it goes on from now. What is asked for in the past
    // would sound at once and all together, and a word would begin later than it is said to.
    this.#nextTime = Math.max(this.#nextTime, this.ctx.currentTime + SOON);
    while (this.#nextTime < this.ctx.currentTime + LOOKAHEAD) {
      this.#play(this.#step, this.#nextTime);
      // Swing delays every off-beat sixteenth by a fraction of a step.
      const swing = this.#step % 2 === 0 ? 1 + this.settings.swing : 1 - this.settings.swing;
      this.#nextTime += this.stepDuration * swing;
      this.#step = (this.#step + 1) % STEPS;
      if (this.#step === 0) this.#bar += 1;
    }
  }

  /** Hands the UI every step whose time has come, in order. */
  #drain() {
    const now = this.ctx.currentTime;
    while (this.#queue.length && this.#queue[0].time <= now) {
      this.onStep(this.#queue.shift()!.event);
    }
  }

  #word({ buffer, level: full }: Song, time: number) {
    // The score takes half of the room there is.
    const level = this.settings.band ? full / 2 : full;
    const source = new AudioBufferSourceNode(this.ctx, { buffer });
    const gain = new GainNode(this.ctx, { gain: level });
    source.connect(gain).connect(this.analyser);
    source.start(time);
    this.#free = time + buffer.duration + BREATH;
    this.#sung = [...this.#sung.slice(-1), { time, level, source, gain }];
  }

  #play(step: number, time: number) {
    // Asked anew at every bar, for the tempo may have changed since the last word.
    if (step === 0 && this.#song && time >= this.#free) this.#word(this.#song, time);
    if (!this.settings.band) {
      const event = { step, bar: this.#bar, voices: [], note: null, chord: 0 };
      this.#queue.push({ time, event });
      return;
    }
    this.#still = time + 1.2 * STEPS * this.stepDuration + ROOM;
    const progression = progressions[this.settings.seed % progressions.length];
    const chord = progression[this.#bar % progression.length];
    const scale = scales[this.settings.scale];
    const root = 45; // A2
    const voices: Voice[] = [];
    let note: number | null = null;

    if (step === 0) this.#pad(chord, scale, root, time);

    for (const voice of VOICES) {
      if (!this.patterns[voice][step]) continue;
      voices.push(voice);
      if (voice === "kick") this.#kick(time);
      if (voice === "hat") this.#hat(time, step % 4 === 2 ? 0.16 : 0.07);
      if (voice === "bass") {
        const degree = chord + (step % 8 === 0 ? 0 : this.#random() < 0.3 ? 4 : 0);
        this.#bass(mtof(degreeToMidi(degree, scale, root)), time);
      }
      if (voice === "bell") {
        const next = nextDegree(this.#random, this.#degree, this.#previous, chord + 7);
        this.#previous = this.#degree;
        this.#degree = next;
        note = degreeToMidi(next, scale, root + 12);
        this.#bell(mtof(note), time);
      }
    }

    this.#queue.push({ time, event: { step, bar: this.#bar, voices, note, chord } });
  }

  // Voices -------------------------------------------------------------------

  #kick(time: number) {
    const { ctx } = this;
    const osc = new OscillatorNode(ctx, { type: "sine", frequency: 150 });
    const gain = new GainNode(ctx, { gain: 0 });
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    envelope(gain.gain, time, 0.9, 0.002, 0.42);
    osc.connect(gain).connect(this.#bus);
    osc.start(time);
    osc.stop(time + 0.5);
  }

  #hat(time: number, level: number) {
    const { ctx } = this;
    const source = new AudioBufferSourceNode(ctx, { buffer: this.#noise });
    const filter = new BiquadFilterNode(ctx, { type: "highpass", frequency: 7800, Q: 0.7 });
    const gain = new GainNode(ctx, { gain: 0 });
    envelope(gain.gain, time, level, 0.001, 0.05);
    source.connect(filter).connect(gain).connect(this.#bus);
    source.start(time, this.#random() * 0.5);
    source.stop(time + 0.08);
  }

  #bass(frequency: number, time: number) {
    const { ctx } = this;
    const osc = new OscillatorNode(ctx, { type: "sawtooth", frequency });
    const filter = new BiquadFilterNode(ctx, { type: "lowpass", Q: 6, frequency: 180 });
    const gain = new GainNode(ctx, { gain: 0 });
    filter.frequency.setValueAtTime(180, time);
    filter.frequency.exponentialRampToValueAtTime(1400, time + 0.02);
    filter.frequency.exponentialRampToValueAtTime(160, time + 0.24);
    envelope(gain.gain, time, 0.28, 0.006, 0.3);
    osc.connect(filter).connect(gain).connect(this.#bus);
    osc.start(time);
    osc.stop(time + 0.4);
  }

  /** Two-operator FM: an inharmonic modulator ratio gives the struck-metal partials. */
  #bell(frequency: number, time: number) {
    const { ctx } = this;
    const carrier = new OscillatorNode(ctx, { type: "sine", frequency });
    const modulator = new OscillatorNode(ctx, { type: "sine", frequency: frequency * 3.5 });
    const index = new GainNode(ctx, { gain: 0 });
    const gain = new GainNode(ctx, { gain: 0 });
    const pan = new StereoPannerNode(ctx, { pan: this.#random() * 1.2 - 0.6 });
    envelope(index.gain, time, frequency * 2.2, 0.002, 0.6);
    envelope(gain.gain, time, 0.16, 0.003, 1.4);
    modulator.connect(index).connect(carrier.frequency);
    carrier.connect(gain).connect(pan);
    pan.connect(this.#bus);
    pan.connect(this.#send);
    carrier.start(time);
    modulator.start(time);
    carrier.stop(time + 1.6);
    modulator.stop(time + 1.6);
  }

  /** A bar-long chord of detuned triangles, crossfaded under the next one. */
  #pad(chord: number, scale: readonly number[], root: number, time: number) {
    const { ctx } = this;
    const bar = this.stepDuration * STEPS;
    for (const degree of triad(chord)) {
      const frequency = mtof(degreeToMidi(degree, scale, root + 12));
      for (const detune of [-7, 7]) {
        const osc = new OscillatorNode(ctx, { type: "triangle", frequency, detune });
        const gain = new GainNode(ctx, { gain: 0 });
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.028, time + bar * 0.35);
        gain.gain.linearRampToValueAtTime(0, time + bar * 1.15);
        osc.connect(gain);
        gain.connect(this.#send);
        gain.connect(this.#bus);
        osc.start(time);
        osc.stop(time + bar * 1.2);
        osc.onended = () => {
          this.#pads = this.#pads.filter((pad) => pad !== osc);
        };
        this.#pads.push(osc);
      }
    }
  }
}
