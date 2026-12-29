/**
 * Letters as drums. Each connected piece of the word becomes a skin stretched
 * over its own outline (membrane.ts, in a worker), and a blow rings it: heard as
 * the sum of its modes (strike.ts), and seen as those same modes, slowed down.
 *
 *   solve    the worker sends one skin at a time; its modes go into an atlas
 *   strike   adds a push to every mode of one skin; nothing else changes
 *   frame    turn each mode by its own angle, fade it, sum them all per pixel
 */
import { readTokens, rotateHue } from "../color";
import { createGL, createPass, createTarget, formats, uploadTexture, type Target } from "../gl";
import { createSurface } from "../surface";
import type { DrumReply } from "./drum.worker";
import type { Skin, SkinJob } from "./skins";
import { blow, synthesise, voice, type Voice } from "./strike";
import { twins } from "./twins";

export interface DrumParams {
  word: string;
  /** Two drums with one spectrum instead of the word. */
  twins: boolean;
  /** Hz of the lowest mode of the word. */
  lowest: number;
  /** Seconds the lowest mode takes to fall to 1/e. */
  ring: number;
  /** Radius of the mallet, as a fraction of the width of a stroke or so: 0 hard, 1 soft. */
  soft: number;
  /** 0 to strike; n ≤ MODES to look at the nth mode of every skin alone. */
  mode: number;
  sound: boolean;
}

/** One key of the instrument: a letter, or one of the twins. A letter can have several skins. */
export interface DrumLetter {
  name: string;
  /** Hz, ascending, of all its skins together. */
  pitches: number[];
}

export interface DrumStatus {
  phase: "blank" | "solving" | "ready" | "failed";
  word: string;
  letters: DrumLetter[];
  /** Skins solved, and how many there are. */
  solved: number;
  skins: number;
  /** Modes found, and how many λ the inertia counts say there are. */
  modes: number;
  counted: number;
  points: number;
  /** Milliseconds of solving, all skins together. */
  took: number;
  thread: "worker" | "main";
  /** The largest difference between the twins' pitches, as a fraction. */
  apart: number | null;
}

export interface DrumEvents {
  onStatus(status: DrumStatus): void;
  onStrike(letter: number): void;
  onStats(fps: number): void;
}

export interface DrumScene {
  /** Takes the word and the shape from the params again. */
  restring(): unknown;
  /** Strikes a letter near its middle, as if by hand. */
  strike(letter: number): void;
  /** Strikes them all, left to right. */
  roll(): void;
  wake(): void;
  destroy(): void;
}

/** Modes per skin. Four to a texel. */
export const MODES = 40;
const TILES = MODES / 4;
/** Pixels of the picture to a cell of the grid. */
const FINER = 4;
/** Grid points that all the letters share. More are more exact, and slower. */
const BUDGET = 13_000;
const WIDEST = 520;
/** The picture runs this many times slower than the sound, and rings longer. */
const SLOWER = 60;
const LINGER = 2.5;
const TRACKING = 0.05;
/** Milliseconds between the blows of a roll. */
const GAP = 160;
/** A finger that has moved less than this, in pixels, was a tap. */
const TAP = 10;
const RIGHT_TO_LEFT =
  /^[^\p{L}]*[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}]/u;

const HEIGHT = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uModes;  // tiles of four modes each
uniform sampler2D uOwner;  // which skin a cell belongs to, plus one
uniform sampler2D uState;  // the displacement of every mode of every skin, now
uniform vec2 uGrid;
uniform float uColumns;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 cell = vUv * uGrid;
  int skin = int(texelFetch(uOwner, ivec2(cell), 0).r * 255.0 + 0.5) - 1;
  if (skin < 0) { outColor = vec4(0.0); return; }
  vec2 atlas = vec2(textureSize(uModes, 0));
  float sum = 0.0;
  for (int t = 0; t < ${TILES}; t++) {
    vec2 tile = vec2(t % int(uColumns), t / int(uColumns)) * uGrid;
    sum += dot(texture(uModes, (tile + clamp(cell, 0.5, 1e5)) / atlas), texelFetch(uState, ivec2(t, skin), 0));
  }
  outColor = vec4(sum, texelFetch(uState, ivec2(${TILES}, skin), 0).r, 0.0, 1.0);
}`;

const SKIN = `#version 300 es
precision highp float;
uniform sampler2D uHeight;
uniform sampler2D uLetters;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uUp;
uniform vec3 uDown;
uniform float uSand;  // 1 to look at one mode: grains gather where it stands still
uniform float uPulse; // the phase of that mode
uniform vec2 uPixels;
in vec2 vUv;
out vec4 outColor;
float grain(vec2 p) {
  uvec2 v = uvec2(p) * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u;
  return float(v.x >> 8u) / 16777216.0;
}
void main() {
  vec2 at = vec2(vUv.x, 1.0 - vUv.y), texel = 1.0 / vec2(textureSize(uHeight, 0));
  float letter = smoothstep(0.35, 0.65, texture(uLetters, at).a);
  if (letter == 0.0) { outColor = vec4(uPaper, 1.0); return; }
  vec2 here = texture(uHeight, at).rg;
  vec2 slope = vec2(texture(uHeight, at + vec2(texel.x, 0.0)).r - texture(uHeight, at - vec2(texel.x, 0.0)).r,
                    texture(uHeight, at + vec2(0.0, texel.y)).r - texture(uHeight, at - vec2(0.0, texel.y)).r);
  float still = here.r, z = still * mix(1.0, uPulse, uSand);
  slope *= mix(1.0, uPulse, uSand);
  float size = abs(z) / (0.6 + abs(z));
  vec3 color = mix(uInk, z > 0.0 ? uUp : uDown, min(1.0, 1.5 * size));
  // Lines of equal height, as on a map, so that a swell shows its shape and not only its place.
  float rung = sign(z) * size * 7.0, thin = fwidth(rung);
  float line = 1.0 - smoothstep(0.0, 1.5, abs(fract(rung - 0.5) - 0.5) / max(thin, 1e-4));
  color = mix(color, uPaper, line * 0.35 * smoothstep(0.02, 0.2, abs(z)) * (1.0 - uSand));
  vec3 normal = normalize(vec3(-slope * 2.2, 1.0));
  color += vec3(0.55) * pow(max(0.0, dot(normal, normalize(vec3(-0.45, -0.6, 0.66)))), 12.0) * min(1.0, 4.0 * length(slope));
  float dust = step(grain(floor(at * uPixels / 1.5)), 0.95 * exp(-still * still * 60.0));
  color = mix(color, uPaper, uSand * dust * 0.92);
  outColor = vec4(mix(uPaper, mix(mix(uPaper, uInk, 0.18), color, here.g), letter), 1.0);
}`;

/** Everything about the word before it has a sound: its picture, its grid, and which letter is where. */
interface Lettering {
  picture: HTMLCanvasElement;
  job: SkinJob;
  names: string[];
  /** Which letter owns a column of cells. */
  letterAt(x: number): number;
}

function letter(
  { word, twins: pair }: Pick<DrumParams, "word" | "twins">,
  aspect: number,
  font: string,
): Lettering | null {
  const picture = document.createElement("canvas");
  const g = picture.getContext("2d", { willReadFrequently: true })!;
  const text = word.replace(/\s+/g, "");
  // As a reader counts letters: an accent or half of an emoji is not one of its own.
  const names = pair
    ? ["A", "B"]
    : Array.from(new Intl.Segmenter().segment(text), (s) => s.segment);
  if (names.length === 0) return null;

  /** Draws at a size, and returns where each letter starts and ends, in pixels. */
  const draw = (width: number, height: number) => {
    picture.width = width;
    picture.height = height;
    const [middle, room] = [height * 0.46, { x: width * 0.86, y: height * 0.62 }];
    if (pair) {
      twins.forEach((points, i) => {
        const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
        const [x0, x1, y0, y1] = [
          Math.min(...xs),
          Math.max(...xs),
          Math.min(...ys),
          Math.max(...ys),
        ];
        const scale = Math.min(room.x / 7, room.y / 3);
        const cx = width / 2 + (i ? 1.85 : -1.85) * scale;
        g.beginPath();
        for (const [x, y] of points)
          g.lineTo(cx + (x - (x0 + x1) / 2) * scale, middle - (y - (y0 + y1) / 2) * scale);
        g.fill();
      });
      return [
        [0, width / 2],
        [width / 2, width],
      ];
    }
    const set = (px: number) => {
      g.font = `800 ${px}px ${font}`;
      if ("letterSpacing" in g) g.letterSpacing = `${px * TRACKING}px`;
    };
    set(room.y);
    set(room.y * Math.min(1, room.x / Math.max(1, g.measureText(text).width)));
    const box = g.measureText(text);
    const left = (width - box.width) / 2;
    const [up, down] = [box.actualBoundingBoxAscent, box.actualBoundingBoxDescent];
    g.fillText(text, left, middle + (up - down) / 2);
    const ends = names.map((_, i) => g.measureText(names.slice(0, i + 1).join("")).width);
    return ends.map((end, i) => {
      const start = ends[i - 1] ?? 0;
      return RIGHT_TO_LEFT.test(text)
        ? [left + box.width - end, left + box.width - start]
        : [left + start, left + end];
    });
  };
  const opacity = () => {
    const { data } = g.getImageData(0, 0, picture.width, picture.height);
    const alpha = new Uint8Array(data.length / 4);
    for (let i = 0; i < alpha.length; i++) alpha[i] = data[4 * i + 3];
    return alpha;
  };

  // A rough drawing says how much of the box is letter, and so how fine a grid to afford.
  draw(320, Math.round(320 / aspect));
  const rough = opacity();
  const share = rough.reduce((sum, a) => sum + a, 0) / 255 / rough.length;
  if (share === 0) return null;
  const width = Math.min(WIDEST, Math.round(Math.sqrt((BUDGET / share) * aspect)));
  const height = Math.round(width / aspect);
  const places = draw(width * FINER, height * FINER);
  return {
    picture,
    job: { alpha: opacity(), width, height, finer: FINER, wanted: MODES },
    names,
    letterAt: (x) => {
      const away = places.map(([from, to]) =>
        Math.max(from - (x + 0.5) * FINER, (x + 0.5) * FINER - to),
      );
      return away.indexOf(Math.min(...away));
    },
  };
}

/** Everything that belongs to one word, and goes when the next one comes. */
interface Strung extends Lettering {
  id: number;
  skins: (PlacedSkin | undefined)[];
  modes: Target;
  owner: { texture: WebGLTexture; release(): void };
  state: Target;
  height: Target;
  letters: { texture: WebGLTexture; release(): void };
  columns: number;
  /** Skin of every cell, or -1, and the cell's number in it. */
  skinOf: Int16Array;
  indexOf: Int32Array;
  took: number;
}

interface PlacedSkin extends Skin {
  letter: number;
  voice: Voice;
  /** Displacement and velocity of every mode, as one turning arrow each. */
  sine: Float64Array;
  cosine: Float64Array;
  /** 0…1 while the skin fades in, once solved. */
  shown: number;
  /** A good place to hit: where the lowest mode swings widest, a little off it. */
  middle: readonly [number, number];
}

export function createDrumScene(
  canvas: HTMLCanvasElement,
  params: DrumParams,
  events: DrumEvents,
): DrumScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const { gl } = ctx;
  const passes = { height: createPass(ctx, HEIGHT), skin: createPass(ctx, SKIN) };
  const field = { ...formats(gl).rgba16f, filter: gl.LINEAR };
  const exact = { ...formats(gl).rgba16f, filter: gl.NEAREST };
  const colors = () => {
    const { paper, ink, accent } = readTokens(canvas, {
      paper: "--bg-raised",
      ink: "--fg",
      accent: "--accent",
    });
    return { uPaper: paper, uInk: ink, uUp: accent, uDown: rotateHue(accent, 78) };
  };
  let palette = colors();
  let strung: Strung | null = null;
  let id = 0;
  let time = 0;
  let destroyed = false;

  // The worker, or this thread without one --------------------------------------

  let worker: Worker | null = null;
  let able = true;
  let busy = false;
  /** A worker with nothing to do. One that is still on a word nobody waits for is let go. */
  const hire = () => {
    if (busy) {
      worker?.terminate();
      worker = null;
    }
    busy = false;
    if (worker || !able) return worker;
    try {
      worker = new Worker(new URL("./drum.worker.ts", import.meta.url), { type: "module" });
    } catch {
      able = false;
      return null;
    }
    worker.onmessage = ({ data }: MessageEvent<DrumReply>) => {
      if (data.type !== "skin") busy = false;
      if (data.id !== strung?.id) return;
      if (data.type === "skin") receive(data.skin);
      else if (data.type === "done") finish();
      else report("failed");
    };
    // A worker that cannot start says nothing more. This thread takes over.
    worker.onerror = () => {
      worker = null;
      able = false;
      restring();
    };
    return worker;
  };
  const solve = async (mine: number, job: SkinJob) => {
    const helper = hire();
    if (helper) {
      busy = true;
      return helper.postMessage({ id: mine, job }, [job.alpha.buffer]);
    }
    try {
      const { solveSkins } = await import("./skins");
      const work = solveSkins(job);
      for (;;) {
        // Between two skins the page gets a turn.
        await new Promise((turn) => setTimeout(turn));
        if (destroyed || mine !== strung?.id) return;
        const { value, done } = work.next();
        if (done) return finish();
        receive(value);
      }
    } catch {
      if (mine === strung?.id) report("failed");
    }
  };

  // A word --------------------------------------------------------------------

  const report = (phase: DrumStatus["phase"] = "solving") => {
    if (!strung) {
      return events.onStatus({
        phase: "blank",
        word: "",
        letters: [],
        solved: 0,
        skins: 0,
        modes: 0,
        counted: 0,
        points: 0,
        took: 0,
        thread: able ? "worker" : "main",
        apart: null,
      });
    }
    const skins = strung.skins.filter((skin) => !!skin);
    const letters = strung.names.map((name, i) => ({
      name,
      pitches: skins
        .filter((skin) => skin.letter === i)
        .flatMap((skin) => [...skin.voice.pitches])
        .sort((a, b) => a - b),
    }));
    const sum = (of: (skin: PlacedSkin) => number) => skins.reduce((s, skin) => s + of(skin), 0);
    const [a, b] = letters;
    events.onStatus({
      phase,
      word: strung.names.join(""),
      letters,
      solved: skins.length,
      skins: strung.skins.length,
      modes: sum(({ values }) => values.length),
      counted: sum(({ counted }) => counted),
      points: sum(({ cells }) => cells.length),
      took: strung.took,
      thread: able ? "worker" : "main",
      apart:
        params.twins && phase === "ready"
          ? a.pitches.reduce((most, hz, k) => Math.max(most, Math.abs(hz / b.pitches[k] - 1)), 0)
          : null,
    });
  };

  const unstring = () => {
    if (!strung) return;
    const { modes, owner, state, height, letters } = strung;
    for (const resource of [modes, owner, state, height, letters]) resource.release();
    strung = null;
  };

  const restring = async () => {
    const mine = ++id;
    rest();
    const { width, height } = surface.size;
    const font = getComputedStyle(canvas).fontFamily;
    // A font comes in parts, and this word may be the first to need one of them.
    await document.fonts.load(`800 64px ${font}`, params.word || "A").catch(() => {});
    if (destroyed || mine !== id) return;
    unstring();
    const lettering = width && height ? letter(params, width / height, font) : null;
    if (!lettering) {
      report();
      return surface.wake();
    }
    const { width: W, height: H } = lettering.job;
    const columns = Math.min(
      TILES,
      Math.max(1, Math.floor(Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)) / W)),
    );
    strung = {
      ...lettering,
      id,
      skins: [],
      columns,
      modes: createTarget(ctx, columns * W, Math.ceil(TILES / columns) * H, field),
      owner: createTarget(ctx, W, H, { ...formats(gl).rgba8, filter: gl.NEAREST }),
      state: createTarget(ctx, TILES + 1, 256, exact),
      height: createTarget(ctx, 2 * W, 2 * H, field),
      letters: uploadTexture(ctx, lettering.picture),
      skinOf: new Int16Array(W * H).fill(-1),
      indexOf: new Int32Array(W * H),
      took: 0,
    };
    solve(id, lettering.job);
    report();
    surface.wake();
  };

  /** All letters share one lowest pitch, so a late, larger one retunes the rest. */
  const tune = () => {
    const skins = strung?.skins.filter((skin) => !!skin) ?? [];
    const base = Math.min(...skins.map(({ values }) => values[0]));
    for (const skin of skins) skin.voice = voice(skin.values, base, params.lowest, params.ring);
  };

  function receive(skin: Skin) {
    if (!strung) return;
    const { skinOf, indexOf, letterAt } = strung;
    const { cells, shapes, width } = skin;
    const n = cells.length;
    strung.skins.length = skin.count;
    // Unit length to unit height, near enough: a skin's size should not decide how bright it is.
    for (let i = 0; i < shapes.length; i++) shapes[i] *= Math.sqrt(n);

    let [x0, x1, y0, y1, sum, best] = [Infinity, 0, Infinity, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const x = cells[i] % width;
      const y = (cells[i] - x) / width;
      [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
      sum += x;
      if (Math.abs(shapes[i]) > Math.abs(shapes[best])) best = i;
      skinOf[cells[i]] = skin.index;
      indexOf[cells[i]] = i;
    }
    const count = shapes.length / n;
    strung.skins[skin.index] = {
      ...skin,
      letter: letterAt(sum / n),
      voice: { pitches: new Float64Array(count), decays: new Float64Array(count) },
      sine: new Float64Array(count),
      cosine: new Float64Array(count),
      shown: 0,
      middle: [(cells[best] % width) + 1.5, Math.floor(cells[best] / width) - 1],
    };
    strung.took += skin.took;
    tune();
    upload(x0 - 2, y0 - 2, x1 - x0 + 5, y1 - y0 + 5);
    report();
    surface.wake();
  }

  /** Puts a box of cells on the GPU, whichever skins are in it. */
  function upload(left: number, top: number, across: number, down: number) {
    const { skins, skinOf, indexOf, modes, owner, columns, job } = strung!;
    const { width: W, height: H } = job;
    const x0 = Math.max(0, left);
    const y0 = Math.max(0, top);
    const [w, h] = [Math.min(W, left + across) - x0, Math.min(H, top + down) - y0];
    const box = new Float32Array(w * h * 4);
    for (let t = 0; t < TILES; t++) {
      box.fill(0);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const cell = (y0 + y) * W + x0 + x;
          const skin = skins[skinOf[cell]];
          if (!skin) continue;
          const n = skin.cells.length;
          for (let c = 0; c < 4; c++)
            box[(y * w + x) * 4 + c] = skin.shapes[(4 * t + c) * n + indexOf[cell]] ?? 0;
        }
      gl.bindTexture(gl.TEXTURE_2D, modes.texture);
      const at = [(t % columns) * W + x0, Math.floor(t / columns) * H + y0] as const;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, ...at, w, h, gl.RGBA, gl.FLOAT, box);
    }
    // The cells just outside belong to the skin beside them, so its edge is drawn whole.
    const names = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let near = -1;
        for (let r = 0; r <= 2 && near < 0; r++)
          for (let dy = -r; dy <= r && near < 0; dy++)
            for (let dx = -r; dx <= r && near < 0; dx++) {
              const [u, v] = [x0 + x + dx, y0 + y + dy];
              if (u >= 0 && v >= 0 && u < W && v < H) near = skinOf[v * W + u];
            }
        names[(y * w + x) * 4] = near + 1;
      }
    gl.bindTexture(gl.TEXTURE_2D, owner.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, names);
  }

  function finish() {
    report("ready");
    // Shown once, in silence: a page should not start to make noise by itself.
    if (!surface.reduced) roll(false);
    surface.wake();
  }

  // A blow --------------------------------------------------------------------

  let speaker: { ctx: AudioContext; limiter: AudioNode } | null = null;
  /** Everything that sounds now goes through this one, so that it can be silenced at once. */
  let ringing: GainNode | null = null;
  let newest: AudioNode | null = null;

  const hush = () => {
    if (!speaker || !ringing) return;
    const old = ringing;
    ringing = null;
    old.gain.setTargetAtTime(0, speaker.ctx.currentTime, 0.01);
    setTimeout(() => old.disconnect(), 200);
  };

  /** Sounds several skins as one blow, from where on the stage it fell: 0 left, 1 right. */
  const sound = (blows: { skin: PlacedSkin; push: Float64Array }[], place: number) => {
    if (!speaker) {
      const ctx = new AudioContext({ latencyHint: "interactive" });
      const limiter = new DynamicsCompressorNode(ctx, { threshold: -12, ratio: 8, attack: 0.002 });
      limiter.connect(ctx.destination);
      speaker = { ctx, limiter };
    }
    const { ctx, limiter } = speaker;
    // Heard through the mallet: a mode sounds as much as the spot that is hit moves in it.
    const tones = blows
      .flatMap(({ skin: { voice }, push }) =>
        Array.from(push, (p, k) => ({
          pitch: voice.pitches[k],
          decay: voice.decays[k],
          gain: (p * p) / voice.pitches[k],
        })),
      )
      .sort((a, b) => b.gain - a.gain)
      .slice(0, 3 * MODES) // a letter of many dots has thousands
      .sort((a, b) => a.pitch - b.pitch);
    const all = tones.reduce((sum, { gain }) => sum + gain, 0) || 1;
    const wave = synthesise(
      {
        pitches: Float64Array.from(tones, ({ pitch }) => pitch),
        decays: Float64Array.from(tones, ({ decay }) => decay),
      },
      tones.map(({ gain }) => (0.7 * gain) / all),
      ctx.sampleRate,
      Math.min(8, 7 * params.ring),
    );
    const buffer = ctx.createBuffer(1, wave.length, ctx.sampleRate);
    buffer.copyToChannel(wave, 0);
    const source = new AudioBufferSourceNode(ctx, { buffer });
    if (!ringing) {
      ringing = new GainNode(ctx, { gain: 0.8 });
      ringing.connect(limiter);
    }
    const pan = new StereoPannerNode(ctx, { pan: (2 * place - 1) * 0.6 });
    source.connect(pan).connect(ringing);
    if (ctx.state === "running") return source.start();
    // Not allowed to sound yet. If that takes a while, only the last blow is still worth hearing.
    newest = source;
    const asked = performance.now();
    ctx.resume().then(
      () => source === newest && performance.now() - asked < 1000 && source.start(),
      () => {},
    );
  };

  const hit = (skin: PlacedSkin, x: number, y: number) => {
    // A cell is about a hundredth of a letter: from a stick's tip to the heel of a hand.
    const push = blow(skin, x, y, 1.2 + params.soft * 9);
    if (surface.reduced) {
      skin.sine.fill(0);
      skin.cosine.fill(0);
    }
    const { pitches } = skin.voice;
    push.forEach((p, k) => (skin.cosine[k] += (p * pitches[0]) / pitches[k]));
    surface.wake();
    return { skin, push };
  };

  /** Near the middle of each of its skins. Unless `aloud`, only to be seen. */
  const strike = (index: number, aloud = true) => {
    const skins = (strung?.skins ?? []).filter((skin) => skin?.letter === index) as PlacedSkin[];
    if (!skins.length) return;
    const blows = skins.map((skin) => hit(skin, ...skin.middle));
    if (!aloud) return;
    if (params.sound) sound(blows, skins[0].middle[0] / skins[0].width);
    events.onStrike(index);
  };

  let beats: number[] = [];
  const rest = () => {
    beats.forEach((beat) => clearTimeout(beat));
    beats = [];
  };
  // By the clock and not by the frame: off the screen there are no frames, and it still sounds.
  const roll = (aloud: boolean) => {
    rest();
    beats = (strung?.names ?? []).map((_, i) =>
      window.setTimeout(() => strike(i, aloud), 50 + i * GAP),
    );
  };

  /** The skin under a pointer, and where on it. */
  const under = (event: PointerEvent) => {
    if (!strung) return null;
    const box = canvas.getBoundingClientRect();
    const { width, height } = strung.job;
    const x = Math.floor(((event.clientX - box.left) / box.width) * width);
    const y = Math.floor(((event.clientY - box.top) / box.height) * height);
    if (x < 0 || y < 0 || x >= width || y >= height) return null;
    const skin = strung.skins[strung.skinOf[y * width + x]];
    return skin ? { skin, x, y } : null;
  };

  interface Pointer {
    x: number;
    y: number;
    /** A mouse plays at once. A finger may be on its way down the page: it plays once it has moved sideways, or lifts where it fell. */
    playing: boolean;
    last: PlacedSkin | null;
  }
  const pointers = new Map<number, Pointer>();
  /** Every letter a pointer enters is struck: a run over the word. */
  const play = (event: PointerEvent, pointer: Pointer) => {
    const found = under(event);
    if (found && found.skin !== pointer.last) {
      const blow = hit(found.skin, found.x, found.y);
      if (params.sound) sound([blow], found.x / found.skin.width);
      events.onStrike(found.skin.letter);
    }
    pointer.last = found?.skin ?? null;
  };
  const listeners = {
    pointerdown(event: PointerEvent) {
      if (!(event.buttons & 1)) return;
      const playing = event.pointerType !== "touch";
      const pointer = { x: event.clientX, y: event.clientY, playing, last: null };
      pointers.set(event.pointerId, pointer);
      if (playing) play(event, pointer);
    },
    pointermove(event: PointerEvent) {
      const pointer = pointers.get(event.pointerId);
      if (!pointer) return;
      if (!(event.buttons & 1)) return void pointers.delete(event.pointerId);
      const across = Math.abs(event.clientX - pointer.x);
      pointer.playing ||= across > TAP && across > Math.abs(event.clientY - pointer.y);
      if (pointer.playing) play(event, pointer);
    },
    pointerup(event: PointerEvent) {
      const pointer = pointers.get(event.pointerId);
      pointers.delete(event.pointerId);
      if (!pointer || pointer.playing) return;
      if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) <= TAP)
        play(event, pointer);
    },
    pointercancel(event: PointerEvent) {
      pointers.delete(event.pointerId);
    },
  };
  for (const [name, listener] of Object.entries(listeners))
    canvas.addEventListener(name, listener as EventListener);

  // A frame -------------------------------------------------------------------

  const state = new Float32Array((TILES + 1) * 4 * 256);
  const draw = (dt: number, reduced: boolean) => {
    const { skins, state: target, modes, owner, height, letters, columns, job } = strung!;
    const alone = params.mode - 1;
    let busy = false;
    skins.forEach((skin, row) => {
      const from = row * (TILES + 1) * 4;
      state.fill(0, from, from + (TILES + 1) * 4);
      if (!skin || row > 255) return;
      skin.shown = reduced ? 1 : Math.min(1, skin.shown + dt * 4);
      busy ||= skin.shown < 1;
      state[from + MODES] = skin.shown;
      if (alone >= 0) {
        if (alone < skin.values.length) state[from + alone] = 1;
        return;
      }
      const { pitches, decays } = skin.voice;
      for (let k = 0; k < Math.min(MODES, pitches.length); k++) {
        if (reduced) {
          // The skin as it stands an eighth of a turn after the blow, held there.
          state[from + k] = skin.cosine[k] * Math.sin(((Math.PI / 4) * pitches[k]) / pitches[0]);
          continue;
        }
        const angle = (2 * Math.PI * pitches[k] * dt) / SLOWER;
        const keep = Math.exp((-decays[k] * dt) / LINGER);
        const [s, c] = [skin.sine[k], skin.cosine[k]];
        skin.sine[k] = keep * (s * Math.cos(angle) + c * Math.sin(angle));
        skin.cosine[k] = keep * (c * Math.cos(angle) - s * Math.sin(angle));
        state[from + k] = skin.sine[k];
        busy ||= Math.abs(s) + Math.abs(c) > 2e-3;
      }
    });
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TILES + 1, 256, gl.RGBA, gl.FLOAT, state);
    passes.height.run(height, {
      uModes: modes,
      uOwner: owner,
      uState: target,
      uGrid: [job.width, job.height],
      uColumns: columns,
    });
    passes.skin.run(null, {
      uHeight: height,
      uLetters: letters,
      uSand: Number(alone >= 0),
      uPulse: reduced ? 0.7 : Math.sin(time * 5),
      uPixels: [canvas.width, canvas.height],
      ...palette,
    });
    return busy || (alone >= 0 && !reduced);
  };

  let shape = "";
  let settling = 0;
  const surface = createSurface(canvas, {
    resize({ width, height }) {
      const next = `${Math.round(width)} ${Math.round(height)}`;
      if (next === shape) return;
      shape = next;
      // The first call comes from inside createSurface, before there is a surface to use. While a
      // window is being resized the old drums are stretched, and strung again when it rests.
      clearTimeout(settling);
      settling = window.setTimeout(restring, id ? 200 : 0);
    },
    theme() {
      palette = colors();
    },
    stats: events.onStats,
    frame({ dt, reduced }) {
      time += dt;
      if (!strung) {
        const [r, g, b] = palette.uPaper;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clearColor(r, g, b, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return false;
      }
      return draw(dt, reduced);
    },
  });

  return {
    restring,
    strike: (letter) => strike(letter),
    roll: () => roll(true),
    wake() {
      if (!params.sound) hush();
      tune();
      if (strung?.skins.length && strung.skins.every((skin) => !!skin)) report("ready");
      surface.wake();
    },
    destroy() {
      destroyed = true;
      rest();
      clearTimeout(settling);
      for (const [name, listener] of Object.entries(listeners))
        canvas.removeEventListener(name, listener as EventListener);
      worker?.terminate();
      void speaker?.ctx.close();
      surface.destroy();
      ctx.dispose();
    },
  };
}
