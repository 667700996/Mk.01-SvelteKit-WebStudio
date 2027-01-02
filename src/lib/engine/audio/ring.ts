/**
 * The word in its own sound, on the inside of a ring that time runs around in.
 *
 *   find   a worker looks for the sound, and sends its picture every few rounds
 *   show   the line passes over what was found, in silence, until somebody asks to hear it
 *   hear   while it plays, the last samples that went out are looked at through the same bell
 *   view   one ray per pixel to the wall; the picture stands out from it as a relief (wall.ts)
 *
 * What lights up while it plays is what was heard; the sound that was found stands dim behind it.
 */
import { rotateHue, type RGB } from "../color";
import { createDesk } from "../desk";
import { createGL, createPass, newTexture } from "../gl";
import { listen, paletteOf } from "../stage";
import { createSurface, type Surface } from "../surface";
import { typeReady } from "../word";
import { createEar, type Playing } from "./ear";
import type { FindJob, FindNews, Holes } from "./find";
import { isPainted, lettersOf } from "./letters";
import { ask, FINE, missOf, SECONDS, strength, toByte, type Voice } from "./picture";
import { WALL } from "./wall";

export interface RingParams {
  word: string;
  voice: Voice;
}

export interface RingStatus {
  phase: "blank" | "finding" | "ready" | "failed";
  word: string;
  voice: Voice;
  /** There is an emoji in it, of which only the outline is ink. */
  painted: boolean;
  round: number;
  /** How far the sound's picture is from the drawing, as a share of it. */
  miss: number | null;
  /** The same for what came out of the synthesiser, once a whole word did. */
  heard: number | null;
  holes: Holes | null;
  took: number;
}

interface RingEvents {
  onStatus(status: RingStatus): void;
  /** A finished sound, or none while there is no word. */
  onSound(samples: Float32Array<ArrayBuffer> | null): void;
  onStats(fps: number): void;
}

export interface RingScene {
  /** Takes the word and the voice from the params again. */
  find(): void;
  wake(): void;
  destroy(): void;
}

/** Seconds that a word shown in silence stands still before the line passes over it again. */
const REST = 3.5;
/** In silence every showing is the first: what the last one lit is not waited for. */
const ENDLESS = 100;
/** Seconds in which the picture turns from rest to song, and the camera follows a hand. */
const TURNING = 0.15;
const FOLLOWING = 0.2;
/** How far a hand leans the camera, and how far it sways by itself, in radians, and how fast. */
const LEAN = { turn: 0.36, tilt: 0.2 };
const SWAY = { turn: 0.05, tilt: 0.018, pace: 0.45 };
/** The camera at rest: looking up a little, above the middle, and so far behind it. */
const CAMERA = { tilt: -0.03, height: 0.05, rise: 0.9, back: 0.82 };
/** The lens: no wider than this, and longer on a wide stage, so that the word fills it. */
const LENS = { least: 1.5, wide: 1.42 };
/** How the two ends of the pitches differ from the accent of the page, in degrees of hue. */
const HUES = { low: -34, high: 52 };

const { columns, pitches } = FINE;

/** The picture on the GPU, found and heard. Pitches run along its rows: a new column is one line. */
function createPicture({ gl, track }: ReturnType<typeof createGL>) {
  const texture = newTexture(gl);
  track(() => gl.deleteTexture(texture));
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG8, pitches, columns);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const pairs = new Uint8Array(columns * pitches * 2);
  return {
    texture,
    /** Writes some columns of the channel for what was found, 0, or for what was heard, 1. */
    put(channel: 0 | 1, byteOf: (place: number) => number, first = 0, count = columns) {
      const [from, to] = [first * pitches, (first + count) * pitches];
      for (let i = from; i < to; i++) pairs[2 * i + channel] = byteOf(i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      const part = pairs.subarray(2 * from, 2 * to);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, first, pitches, count, gl.RG, gl.UNSIGNED_BYTE, part);
    },
  };
}

export function createRingScene(
  canvas: HTMLCanvasElement,
  params: RingParams,
  playing: () => Playing | null,
  events: RingEvents,
): RingScene {
  const ctx = createGL(canvas);
  const view = createPass(ctx, WALL);
  const picture = createPicture(ctx);
  const ear = createEar();
  let surface: Surface | null = null;
  let destroyed = false;
  const status: RingStatus = {
    phase: "finding",
    word: params.word,
    voice: params.voice,
    painted: false,
    round: 0,
    miss: null,
    heard: null,
    holes: null,
    took: 0,
  };
  const report = (change: Partial<RingStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  // Finding -------------------------------------------------------------------

  let asked = new Float32Array(0);
  let began = 0;
  const desk = createDesk<FindJob, FindNews>(
    () => new Worker(new URL("./find.worker.ts", import.meta.url), { type: "module" }),
    () => import("./find").then(({ findSound }) => findSound),
    {
      news(news) {
        picture.put(0, (i) => news.print[i]);
        surface?.wake();
        // On a raster twice as fine as the one it was found on.
        const miss = missOf(Float32Array.from(news.print, strength), asked);
        if (news.type === "live") return report({ round: news.round, miss });
        const took = (performance.now() - began) / 1000;
        showing = 0;
        report({ phase: "ready", round: news.round, miss, holes: news.holes, took });
        events.onSound(news.samples);
      },
      failed: () => report({ phase: "failed" }),
    },
  );

  let wish = 0;
  const find = async () => {
    const word = params.word.trim();
    const { voice } = params;
    const mine = ++wish;
    desk.stop();
    await typeReady(canvas, word);
    if (destroyed || mine !== wish) return;
    const letters = lettersOf(word, (px) => `700 ${px}px ${getComputedStyle(canvas).fontFamily}`);
    asked = ask(letters, voice, FINE);
    ear.forget();
    picture.put(1, () => 0);
    events.onSound(null);
    const blank = !asked.some((a) => a > 0.5);
    began = performance.now();
    report({
      phase: blank ? "blank" : "finding",
      word,
      voice,
      painted: isPainted(word),
      round: 0,
      miss: null,
      heard: null,
      holes: null,
    });
    if (!blank) return desk.start({ letters, voice });
    picture.put(0, () => 0);
    surface?.wake();
  };

  const hear = (now: Playing) => {
    const fresh = ear.hear(now);
    if (!fresh) return;
    picture.put(1, (i) => toByte(ear.heard[i]), ...fresh);
    if (fresh[0] + fresh[1] === columns && ear.whole) report({ heard: missOf(ear.heard, asked) });
  };

  // Viewing -------------------------------------------------------------------

  let palette = {
    uPaper: [1, 1, 1] as RGB,
    uInk: [0, 0, 0] as RGB,
    uLow: [0, 0, 1] as RGB,
    uHigh: [1, 0, 1] as RGB,
    uDark: 0,
  };
  const camera = { turn: 0, tilt: 0, toTurn: 0, toTilt: 0 };
  /** Seconds since the line last began to pass over the word in silence. */
  let showing = 0;
  let live = 0;
  let silent = 1;
  const lean = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    camera.toTurn = ((event.clientX - rect.left) / rect.width - 0.5) * LEAN.turn;
    camera.toTilt = ((event.clientY - rect.top) / rect.height - 0.5) * LEAN.tilt;
    surface?.wake();
  };
  const leave = () => {
    camera.toTurn = camera.toTilt = 0;
    surface?.wake();
  };
  const unlisten = listen(canvas, { pointermove: lean, pointerleave: leave });

  /** Where the line is, as a share of the word, and how long a round is. */
  const line = (now: Playing | null, dt: number, reduced: boolean) => {
    if (now) {
      // Stopped, the word stands for a while before it is shown again.
      showing = SECONDS;
      return now.sung && { head: now.sung.since / SECONDS, round: now.round / SECONDS };
    }
    if (reduced || status.phase !== "ready") return null;
    showing = (showing + dt) % (SECONDS + REST);
    return showing < SECONDS ? { head: showing / SECONDS, round: ENDLESS } : null;
  };

  let last = { head: -2, round: ENDLESS };
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const { uAccent, ...plain } = paletteOf(canvas);
      const [uLow, uHigh] = [rotateHue(uAccent, HUES.low), rotateHue(uAccent, HUES.high)];
      palette = { ...plain, uLow, uHigh };
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt, elapsed, reduced }) {
      const now = playing();
      if (now) hear(now);
      const at = line(now, dt, reduced);
      last = at ?? last;
      const towards = (seconds: number) => (reduced ? 1 : 1 - Math.exp(-dt / seconds));
      live += (Number(!!at) - live) * towards(TURNING);
      silent += (Number(!now) - silent) * towards(TURNING);
      camera.turn += (camera.toTurn - camera.turn) * towards(FOLLOWING);
      camera.tilt += (camera.toTilt - camera.tilt) * towards(FOLLOWING);
      const phase = elapsed * SWAY.pace;
      const turn = camera.turn + SWAY.turn * Math.sin(phase);
      const tilt = camera.tilt + SWAY.tilt * Math.sin(1.7 * phase);
      const aspect = canvas.width / canvas.height;
      const lens = Math.max(LENS.least, aspect * LENS.wide);
      view.run(null, {
        uPicture: { texture: picture.texture },
        uCamera: [turn, CAMERA.tilt + tilt, CAMERA.height + CAMERA.rise * tilt, CAMERA.back],
        uAspect: aspect,
        uLens: lens,
        uPixel: 2 / canvas.height / lens,
        uHead: live > 0.01 ? last.head : -2,
        uRound: last.round,
        uLive: live,
        uSilent: silent,
        uNote: params.voice === "note" ? 1 : 0,
        ...palette,
      });
      // It sways as long as it may move at all.
      return !reduced || !!now;
    },
  });
  void find();

  return {
    find: () => void find(),
    wake: () => surface?.wake(),
    destroy() {
      destroyed = true;
      unlisten();
      surface?.destroy();
      desk.destroy();
      ctx.dispose();
    },
  };
}
