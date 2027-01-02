/**
 * What a blow sounds like: the modes of the skins that were hit, each as loud as the mallet moves
 * it and hears it. Made at the blow, and heard through one limiter.
 */
import { MODES } from "./drum-lettering";
import type { Blow } from "./drum-skin";
import { synthesise } from "./strike";

/** So many of its loudest tones are kept. A letter of many dots has thousands. */
const TONES = 3 * MODES;
/** The sum of all tones, and of all blows, as a share of the most there is. */
const LEVEL = { blow: 0.7, all: 0.8 };
/** Seconds of sound: so many times as long as the lowest mode takes to fall to 1/e, and at most. */
const LENGTH = { times: 7, most: 8 };
/** From the middle to the side, for the first and the last letter. */
const WIDTH = 0.6;
/** Milliseconds after which a blow that was not allowed to sound is no longer worth hearing. */
const LATE = 1000;
/** Silence comes in about so many seconds, without a click. */
const HUSH = 0.01;

function waveOf(blows: Blow[], rate: number, ring: number) {
  const tones = blows
    .flatMap(({ skin: { voice }, push }) =>
      Array.from(push, (p, k) => ({
        pitch: voice.pitches[k],
        decay: voice.decays[k],
        gain: (p * p) / voice.pitches[k],
      })),
    )
    .sort((a, b) => b.gain - a.gain)
    .slice(0, TONES)
    .sort((a, b) => a.pitch - b.pitch);
  const all = tones.reduce((sum, { gain }) => sum + gain, 0) || 1;
  return synthesise(
    {
      pitches: Float64Array.from(tones, ({ pitch }) => pitch),
      decays: Float64Array.from(tones, ({ decay }) => decay),
    },
    tones.map(({ gain }) => (LEVEL.blow * gain) / all),
    rate,
    Math.min(LENGTH.most, LENGTH.times * ring),
  );
}

export function createSpeaker() {
  let speaker: { ctx: AudioContext; limiter: AudioNode } | null = null;
  /** Everything that sounds now goes through this one, so that it can be silenced at once. */
  let ringing: GainNode | null = null;
  let newest: AudioNode | null = null;
  /** No browser lets a page make one before somebody has touched it. */
  const open = () => {
    const ctx = new AudioContext({ latencyHint: "interactive" });
    const limiter = new DynamicsCompressorNode(ctx, { threshold: -12, ratio: 8, attack: 0.002 });
    limiter.connect(ctx.destination);
    return { ctx, limiter };
  };

  return {
    /** Sounds several skins as one blow, from where on the stage it fell: 0 left, 1 right. */
    sound(blows: Blow[], place: number, ring: number) {
      const { ctx, limiter } = (speaker ??= open());
      const wave = waveOf(blows, ctx.sampleRate, ring);
      const buffer = ctx.createBuffer(1, wave.length, ctx.sampleRate);
      buffer.copyToChannel(wave, 0);
      const source = new AudioBufferSourceNode(ctx, { buffer });
      if (!ringing) {
        ringing = new GainNode(ctx, { gain: LEVEL.all });
        ringing.connect(limiter);
      }
      const pan = new StereoPannerNode(ctx, { pan: (2 * place - 1) * WIDTH });
      source.connect(pan).connect(ringing);
      if (ctx.state === "running") return source.start();
      // Not allowed to sound yet. If that takes a while, only the last blow is still worth hearing.
      newest = source;
      const asked = performance.now();
      ctx.resume().then(
        () => source === newest && performance.now() - asked < LATE && source.start(),
        () => {},
      );
    },
    hush() {
      if (!speaker || !ringing) return;
      const old = ringing;
      ringing = null;
      old.gain.setTargetAtTime(0, speaker.ctx.currentTime, HUSH);
      setTimeout(() => old.disconnect(), 2e4 * HUSH);
    },
    close: () => void speaker?.ctx.close(),
  };
}
