/**
 * Marbles that become a word. They stand in it for one moment. The page lets them fly apart
 * backwards in time, until they are a gas like any other, and then shows time as it runs: by
 * Newton's laws alone the gas comes together, is the word, and is a gas again. Nudge one marble by
 * the least there is, and it never comes.
 */
import { luminance, readTokens, type RGB } from "../color";
import { placesIn } from "./places";
import { createDesk } from "../desk";
import { createGL, createProgram, setUniform } from "../gl";
import { hashString } from "../random";
import { createSurface, type Surface } from "../surface";
import { rasteriseWord, typeReady } from "../word";
import { BOX, RADIUS } from "./gas";
import { keeper, REACH, type Frame, type GasJob, type GasNews } from "./work";

export { REACH };

export interface GasParams {
  word: string;
  /** Steps after the word, or before it. */
  time: number;
}

export interface GasStatus {
  phase: "blank" | "back" | "checking" | "ready" | "failed";
  word: string;
  marbles: number;
  /** The part of the box that is ink. */
  ink: number;
  /** Marbles that did not come back to their place to the last bit, and energy that got lost. */
  wrong: number;
  drift: number;
  /** The part of the box that the marbles take now. */
  spread: number;
  /** How many marbles have been moved by one unit. */
  nudges: number;
  /** How many will miss the word for it. Null while that is worked out, or if the word has been. */
  fate: number | null;
  /** Marbles more than a radius from where they would be. */
  lost: number;
  /** Steps in which the difference that a nudge makes gets twice as large. */
  doubling: number | null;
  took: number;
  running: boolean;
}

export interface GasScene {
  make(): void;
  play(): void;
  pause(): void;
  wake(): void;
  /** Back to the start, with one marble moved by one unit. */
  nudge(): void;
  undo(): void;
  destroy(): void;
}

/** How much of the box is taken, over time: as it is, and as it would be without the nudge. */
export interface GasCurve {
  /** The time of the marbles on show. The one in the params may be where somebody wants them. */
  at: number;
  shown: Float32Array;
  still: Float32Array;
}
export const BINS = 100;
export const binOf = (time: number) => Math.round(((time + REACH) / (2 * REACH)) * 2 * BINS);

/** Steps for each second, seconds of looking at the word, and at an end. */
const PACE = { on: 420, back: 1500, word: 2.6, end: 0.8 };
const [WIDE, HIGH] = [BOX.width / RADIUS, BOX.height / RADIUS];

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPlace;
layout(location = 1) in float aStrayed;
uniform vec2 uScale, uShift;   // from radii to the picture
uniform float uShadow;
out vec2 vOn;
flat out float vStrayed;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vOn = corner * mix(1.12, 2.1, uShadow);
  vStrayed = aStrayed;
  vec2 at = aPlace + vOn + uShadow * vec2(0.45, -0.75);
  gl_Position = vec4(at * uScale + uShift, 0.0, 1.0);
}`;
/** The box: a line round it, a little outside of where marbles turn back. */
const EDGE = /* glsl */ `#version 300 es
uniform vec2 uScale, uShift, uBox;
void main() {
  vec2 at = vec2(gl_VertexID == 1 || gl_VertexID == 2, gl_VertexID > 1) * uBox;
  gl_Position = vec4(at * uScale + uShift, 0.0, 1.0);
}`;
const LINE = /* glsl */ `#version 300 es
precision highp float;
uniform vec3 uLine;
out vec4 o;
void main() { o = vec4(uLine, 1.0); }`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vOn;
flat in float vStrayed;
uniform vec3 uPaper, uInk, uAccent;
uniform float uDark, uShadow;
out vec4 o;
void main() {
  float r = length(vOn);
  if (uShadow > 0.5) {
    float deep = smoothstep(2.05, 0.4, r);
    o = vec4(vec3(0), deep * deep * mix(0.2, 0.5, uDark));
    return;
  }
  float edge = fwidth(r);
  float cover = 1.0 - smoothstep(0.98 - edge, 0.98 + 0.4 * edge, r);
  if (cover <= 0.0) discard;
  vec3 n = vec3(vOn, sqrt(max(0.0, 1.0 - min(1.0, r * r))));
  vec3 sun = normalize(vec3(-0.45, 0.7, 0.75));
  float lit = max(0.0, dot(n, sun));
  float shine = pow(max(0.0, dot(n, normalize(sun + vec3(0, 0, 1)))), 60.0);
  // From the first that an eye could see to most of a radius.
  vec3 own = mix(uInk, uAccent, smoothstep(0.05, 0.6, vStrayed));
  vec3 color = uDark > 0.5
    ? own * (0.24 + 0.72 * lit) + 0.25 * shine
    : mix(own * 0.82, vec3(1), 0.05 + 0.2 * lit) + 0.45 * shine;
  o = vec4(color, cover);
}`;

export function createGasScene(
  canvas: HTMLCanvasElement,
  params: GasParams,
  events: {
    onStatus(status: GasStatus): void;
    onStats(fps: number): void;
    onTime(curve: GasCurve): void;
  },
): GasScene {
  const ctx = createGL(canvas, { antialias: true });
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const edge = createProgram(ctx, EDGE, LINE);
  const vao = gl.createVertexArray();
  const none = gl.createVertexArray();
  const [placeBuffer, strayBuffer] = [gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(vao);
  for (const [slot, buffer, size] of [
    [0, placeBuffer, 2],
    [1, strayBuffer, 1],
  ] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(slot, 1);
  }
  gl.bindVertexArray(null);
  ctx.track(() => {
    gl.deleteVertexArray(vao);
    gl.deleteVertexArray(none);
    gl.deleteBuffer(placeBuffer);
    gl.deleteBuffer(strayBuffer);
  });

  let destroyed = false;
  let surface: Surface | null = null;
  const status: GasStatus = {
    phase: "back",
    word: "",
    marbles: 0,
    ink: 0,
    wrong: 0,
    drift: 0,
    spread: 0,
    nudges: 0,
    fate: null,
    lost: 0,
    doubling: null,
    took: 0,
    running: false,
  };
  const report = (change: Partial<GasStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  // What is on show -------------------------------------------------------------------

  let places: Float32Array = new Float32Array(0);
  const curve: GasCurve = {
    at: 0,
    shown: new Float32Array(2 * BINS + 1).fill(NaN),
    still: new Float32Array(2 * BINS + 1).fill(NaN),
  };
  const lay = (next: Float32Array, strayed: Float32Array | null) => {
    places = next;
    gl.bindBuffer(gl.ARRAY_BUFFER, placeBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, places, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, strayBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, strayed ?? new Float32Array(places.length / 2), gl.DYNAMIC_DRAW);
    surface?.wake();
  };
  const take = (frame: Frame) => {
    lay(frame.places, frame.strayed);
    // From the nudge on there are two stories.
    if (frame.strayed && !status.nudges) curve.shown.fill(NaN);
    const bin = binOf(frame.time);
    curve.shown[bin] = frame.spread;
    curve.still[bin] = frame.still;
    curve.at = frame.time;
    // A hand that has just moved the slider is not to be overruled.
    if (params.time === set && (wish === null || wish === frame.time)) {
      wish = null;
      params.time = set = frame.time;
    }
    const { spread, nudges, lost, doubling } = frame;
    report({ spread, nudges, lost, doubling, ...(nudges === status.nudges ? {} : { fate: null }) });
    events.onTime(curve);
  };

  // The keeper of the marbles ---------------------------------------------------------

  let began = 0;
  /** It is on its way to a time, or making a gas. */
  let busy = false;
  /** Let time run as soon as it is done. */
  let resume = false;
  const desk = createDesk<GasJob, GasNews>(
    () => new Worker(new URL("./gas.worker.ts", import.meta.url), { type: "module" }),
    async () => keeper(),
    {
      news(news) {
        if (news.type === "frame") return take(news);
        if (news.type === "back") {
          // Whoever wants no motion keeps the word until it is all done.
          if (!surface?.reduced) lay(news.places, null);
          curve.shown[binOf(news.time)] = curve.still[binOf(news.time)] = news.spread;
          params.time = set = curve.at = news.time;
          report({ spread: news.spread });
          events.onTime(curve);
        } else if (news.type === "checking") {
          if (status.phase !== "checking") report({ phase: "checking" });
        } else if (news.type === "fate") {
          report({ fate: news.lost });
        } else if (news.type === "checked") {
          const { wrong, drift } = news;
          report({ phase: "ready", wrong, drift, took: performance.now() - began });
          resume = !surface?.reduced;
          // The slider still stands at the gas. Whoever leaves it there wants the gas.
          if (!resume) {
            params.time = set = 0;
            go(0);
          }
        }
      },
      done: () => {
        busy = false;
        if (resume && surface?.reduced) go((params.time = set = 0));
        else if (resume) play();
        // A nudge came while the marbles were on their way.
        else if (wish !== null && wish !== curve.at) go(wish);
        resume = false;
        surface?.wake();
      },
      failed() {
        busy = false;
        halt();
        report({ phase: "failed" });
      },
    },
    true,
  );
  const ask = (job: GasJob) => {
    busy = true;
    desk.start(job);
  };

  const go = (time: number) => {
    wish = time;
    ask({ type: "to", time });
  };

  let asked = 0;
  const make = async () => {
    const mine = ++asked;
    halt();
    desk.stop();
    wish = null;
    resume = busy = false;
    const word = params.word.trim();
    await typeReady(canvas, word, 700);
    if (destroyed || mine !== asked) return;
    const family = getComputedStyle(canvas).fontFamily;
    const fine = 2;
    const { coverage, mass } = rasteriseWord(
      word,
      fine * WIDE,
      fine * HIGH,
      (px) => `700 ${px}px ${family}`,
      2,
    );
    const spots = placesIn(
      (x, y) => coverage[Math.floor(fine * y) * fine * WIDE + Math.floor(fine * x)] > 0.5,
    );
    curve.shown.fill(NaN);
    curve.still.fill(NaN);
    const marbles = spots.length / 2;
    const ink = mass / (fine * fine * WIDE * HIGH);
    lay(
      Float32Array.from(spots, (at) => at / RADIUS),
      null,
    );
    params.time = set = curve.at = 0;
    const phase = marbles ? "back" : "blank";
    report({
      phase,
      word,
      marbles,
      ink,
      spread: marbles ? status.spread : 0,
      nudges: 0,
      fate: null,
      lost: 0,
      doubling: null,
    });
    events.onTime(curve);
    if (!marbles) return;
    began = performance.now();
    ask({ type: "make", places: spots, seed: hashString(word) });
  };

  // Time ------------------------------------------------------------------------------

  let running = false;
  /** What this scene wrote into the params. Anything else there is somebody's hand. */
  let set = 0;
  /** Where the hand wants the marbles. */
  let wish: number | null = null;
  /** Where the clock is, between two steps. */
  let clock = 0;
  let wait = 0;
  let rewinding = false;
  function halt() {
    if (!running) return;
    running = false;
    report({ running });
  }
  function play() {
    if (running || status.phase !== "ready") return;
    running = true;
    rewinding = false;
    wait = 0.4;
    clock = curve.at;
    wish = null;
    if (clock >= REACH) rewinding = true;
    report({ running });
    surface?.wake();
  }
  const tick = (dt: number) => {
    if (wait > 0) return void (wait -= dt);
    // Slower where the word comes together, and no faster than the keeper can follow.
    const near = Math.min(1, Math.abs(clock) / 700);
    const pace = rewinding ? -PACE.back : PACE.on * (0.3 + 0.7 * near);
    const next = clock + dt * pace;
    if (Math.abs(next - curve.at) > 160) return;
    clock = next;
    if (!rewinding && curve.at < 0 && clock >= 0) [clock, wait] = [0, PACE.word];
    if (clock >= REACH) [clock, wait, rewinding] = [REACH, PACE.end, true];
    if (clock <= -REACH) [clock, wait, rewinding] = [-REACH, PACE.end, false];
  };

  // A hand ----------------------------------------------------------------------------

  /** How the box lies in the picture: scale and shift, from radii to -1 … 1. */
  let lies = { scale: [1, 1], shift: [0, 0] };
  const pointed = (event: PointerEvent) => {
    if (status.phase !== "ready") return;
    const box = canvas.getBoundingClientRect();
    const seen = [
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    ];
    const [x, y] = seen.map((v, k) => (v - lies.shift[k]) / lies.scale[k]);
    let [best, off] = [-1, 5];
    for (let i = 0; i < places.length / 2; i++) {
      const far = Math.hypot(places[2 * i] - x, places[2 * i + 1] - y);
      if (far < off) [best, off] = [i, far];
    }
    if (best < 0) return;
    ask({ type: "nudge", marble: best });
  };
  canvas.addEventListener("click", pointed as EventListener);

  // A frame ---------------------------------------------------------------------------

  let palette: { uPaper: RGB; uInk: RGB; uAccent: RGB; uLine: RGB; uDark: number } | null = null;
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const t = readTokens(canvas, {
        uPaper: "--bg-raised",
        uInk: "--fg",
        uAccent: "--accent",
        uLine: "--line-control",
      });
      palette = { ...t, uDark: luminance(t.uPaper) < 0.2 ? 1 : 0 };
    },
    motion: (reduced) => void (reduced && halt()),
    stats: (fps) => events.onStats(fps),
    frame({ dt }) {
      if (running) {
        tick(dt);
        if (!busy && Math.round(clock) !== curve.at) ask({ type: "to", time: Math.round(clock) });
      }
      const [width, height] = [canvas.width, canvas.height];
      // Room for the curve below, and for the readouts above.
      const [top, bottom] = [40 / Math.max(200, canvas.clientHeight), 0.14];
      const fit = Math.min((0.95 * width) / WIDE, ((1 - top - bottom) * height) / HIGH);
      const scale = [(2 * fit) / width, (2 * fit) / height];
      lies = { scale, shift: [(-scale[0] * WIDE) / 2, bottom - top - (scale[1] * HIGH) / 2] };
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.clearColor(...palette!.uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const own = { ...palette!, uScale: lies.scale, uShift: lies.shift, uBox: [WIDE, HIGH] };
      const load = ({ uniforms }: typeof program, all: Record<string, unknown>) => {
        for (const [name, value] of Object.entries(all))
          if (uniforms[name]) setUniform(gl, uniforms[name], value as number, () => 0);
      };
      edge.use();
      load(edge, own);
      gl.bindVertexArray(none);
      gl.drawArrays(gl.LINE_LOOP, 0, 4);
      program.use();
      gl.bindVertexArray(vao);
      for (const uShadow of [1, 0]) {
        load(program, { ...own, uShadow });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, places.length / 2);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
      return running;
    },
  });

  return {
    make: () => void make(),
    play,
    pause: halt,
    wake() {
      // Not left to the next frame: there is none while the box is out of sight.
      if (params.time !== set && status.phase === "ready") {
        halt();
        set = params.time;
        go(params.time);
      }
      surface?.wake();
    },
    nudge() {
      if (status.phase !== "ready") return;
      halt();
      wish = null;
      ask({ type: "again", time: -REACH });
      resume = true;
    },
    undo() {
      if (status.phase !== "ready") return;
      curve.shown.set(curve.still);
      ask({ type: "undo" });
    },
    destroy() {
      destroyed = true;
      desk.destroy();
      surface?.destroy();
      canvas.removeEventListener("click", pointed as EventListener);
      ctx.dispose();
    },
  };
}
