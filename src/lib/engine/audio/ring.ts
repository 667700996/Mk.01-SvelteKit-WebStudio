/**
 * The word in its own sound, on the inside of a ring that time runs around in.
 *
 *   find   a worker looks for the sound, and sends its picture every few rounds
 *   hear   while it plays, the last samples that went out are looked at through the same bell
 *   view   one ray per pixel to the wall; the picture stands out from it as a relief
 *
 * What lights up while it plays is what was heard. The sound that was found stands behind it, dim.
 */
import { luminance, readTokens, rotateHue, type RGB } from "../color";
import { createDesk } from "../desk";
import { createGL, createPass } from "../gl";
import { createSurface, type Surface } from "../surface";
import type { FindJob, FindNews, Holes } from "./find";
import {
  ask,
  bell,
  BELL,
  createLook,
  FINE,
  HIGHEST,
  LETTERS,
  LOWEST,
  missOf,
  NOTE,
  RATE,
  SECONDS,
  strength,
  toByte,
  type Voice,
} from "./picture";
import { typeReady } from "../word";

export interface RingParams {
  word: string;
  voice: Voice;
}

export interface RingStatus {
  phase: "blank" | "finding" | "ready" | "failed";
  word: string;
  voice: Voice;
  round: number;
  /** How far the sound's picture is from the drawing, as a share of it. */
  miss: number | null;
  /** The same for what came out of the synthesiser, once a whole word did. */
  heard: number | null;
  holes: Holes | null;
  took: number;
}

/** What is going out, as the synthesiser has it. */
export interface Playing {
  /** Holds the newest samples. */
  scope: AnalyserNode;
  /** Seconds since the word began, and how loud it goes out. None before the first. */
  sung: { since: number; level: number } | null;
  /** Seconds from one word to the next. */
  round: number;
  /** Nothing else can be heard. */
  alone: boolean;
}

export interface RingEvents {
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

/** The part of the ring that the word stands on, in radians, and how high it is for a radius of 1. */
const ARC = 2.2;
const TALL = 0.8;

const VIEW = `#version 300 es
precision highp float;
uniform sampler2D uPicture;  // found, heard
uniform vec4 uCamera;        // turn, tilt, height, distance behind the middle
uniform float uAspect;
uniform float uLens;
uniform float uPixel;
uniform float uHead;         // where the word is being sung, as a share of its length; or below -1
uniform float uRound;        // from one word to the next, in lengths of the word
uniform float uLive;         // 0 at rest, 1 while it plays
uniform float uNote;
uniform float uDark;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uLow;
uniform vec3 uHigh;
in vec2 vUv;
out vec4 outColor;

const float ARC = ${ARC.toFixed(3)};
const float TALL = ${TALL.toFixed(3)};
const float DEEP = 0.035;
const float FROM = ${FINE.from.toFixed(4)};
const float ACROSS = ${(FINE.step * FINE.pitches).toFixed(4)};

vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 gamma(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

/** Strength at a place of the picture: found, heard. The bytes hold roots. */
vec2 at(vec2 p) {
  if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0) return vec2(0.0);
  // Cubic between the samples: straight lines would show as facets.
  vec2 size = vec2(textureSize(uPicture, 0));
  vec2 q = p.yx * size - 0.5;
  vec2 f = fract(q);
  q = floor(q) + 0.5;
  vec2 g = f * f, h = g * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * g - h) / 6.0;
  vec2 w1 = (4.0 - 6.0 * g + 3.0 * h) / 6.0;
  vec2 w3 = h / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 a = w0 + w1, b = w2 + w3;
  vec2 lo = (q - 1.0 + w1 / a) / size, hi = (q + 1.0 + w3 / b) / size;
  vec2 r = a.y * (a.x * texture(uPicture, vec2(lo.x, lo.y)).rg + b.x * texture(uPicture, vec2(hi.x, lo.y)).rg)
         + b.y * (a.x * texture(uPicture, vec2(lo.x, hi.y)).rg + b.x * texture(uPicture, vec2(hi.x, hi.y)).rg);
  // The picture ends softly, or the relief would show its cut edge.
  return r * r * 1.6 * smoothstep(0.0, 0.012, p.x) * smoothstep(1.0, 0.988, p.x);
}

/** How long ago the head was here, in lengths of the word; large where it has not been. */
float ago(float u) {
  float d = uHead - u;
  return d >= 0.0 ? d : d + uRound;
}

float lit(vec2 p) {
  vec2 s = at(p);
  float seen = smoothstep(uRound, uRound * 0.75, ago(p.x));
  return mix(s.r, max(s.r * mix(0.3, 0.16, uDark), s.g * seen), uLive);
}

void main() {
  // A little above the middle: there is a button below.
  vec2 screen = (vUv * 2.0 - 1.0 - vec2(0.0, 0.16)) * vec2(uAspect, 1.0) / uLens;
  float ct = cos(uCamera.x), st = sin(uCamera.x), cp = cos(uCamera.y), sp = sin(uCamera.y);
  vec3 ray = normalize(vec3(screen, 1.0));
  ray.yz = mat2(cp, sp, -sp, cp) * ray.yz;
  ray.xz = mat2(ct, -st, st, ct) * ray.xz;
  vec3 eye = vec3(-st * uCamera.w, uCamera.z, -ct * uCamera.w);

  // Where the ray meets rings, from the innermost shell of the relief to the wall.
  float a = dot(ray.xz, ray.xz), b = dot(eye.xz, ray.xz), c = dot(eye.xz, eye.xz);
  vec3 color = linear(uPaper);
  float wall = 0.0;
  float high = 0.0;
  vec2 spot = vec2(0.0);
  const int SHELLS = 12;
  float above = 1.0;
  float up = 1.0;
  for (int i = 0; i <= SHELLS + 4; i++) {
    float r = 1.0 - DEEP * up;
    wall = (-b + sqrt(max(0.0, b * b - a * (c - r * r)))) / a;
    vec3 hit = eye + wall * ray;
    spot = vec2(atan(hit.x, hit.z) / ARC + 0.5, hit.y / TALL + 0.5);
    high = lit(spot);
    bool under = high * 0.72 > up || up <= 0.0;
    // Down shell by shell, and once below the surface, closer and closer to it.
    if (i < SHELLS && !under) { above = up; up = 1.0 - float(i + 1) / float(SHELLS); }
    else if (i < SHELLS) { i = SHELLS - 1; up = (above + up) / 2.0; }
    else {
      float half_ = 0.25 / float(SHELLS) * exp2(-float(i - SHELLS));
      up = max(0.0, up + (under ? half_ : -half_));
    }
  }
  vec3 hit = eye + wall * ray;
  float angle = atan(hit.x, hit.z);
  // A pixel, measured on the wall.
  float fine = uPixel * wall / max(0.2, dot(normalize(vec3(hit.x, 0.0, hit.z)), ray));
  float far = smoothstep(2.9, 1.1, abs(angle));

  vec3 tone = mix(linear(uLow), linear(uHigh), clamp(spot.y, 0.0, 1.0));
  // The staff: a line for every tenth pitch, all the way around.
  float hertz = FROM + spot.y * ACROSS;
  float place = hertz / ${NOTE.toFixed(1)};
  float lineAt = abs(place - round(place)) * ${NOTE.toFixed(1)} / ACROSS * TALL;
  bool inside = round(place) >= ${LOWEST.toFixed(1)} && round(place) <= ${HIGHEST.toFixed(1)};
  float staff = inside ? clamp(1.0 - lineAt / fine, 0.0, 1.0) : 0.0;
  float ink = staff * far * mix(0.2, 0.17, uDark) * mix(0.6, 1.0, uNote);
  color = mix(color, linear(uInk), ink);

  // The relief, lit from above and from the left.
  const vec2 e = vec2(${(0.5 / FINE.columns).toFixed(7)}, ${(0.5 / FINE.pitches).toFixed(7)});
  float dx = lit(spot + vec2(e.x, 0.0)) - lit(spot - vec2(e.x, 0.0));
  float dy = lit(spot + vec2(0.0, e.y)) - lit(spot - vec2(0.0, e.y));
  float shade = clamp(0.5 - 0.55 * dx + 0.75 * -dy * -1.0, 0.0, 1.0);
  float body = smoothstep(0.06, 0.55, high);
  float fresh = uLive * exp(-ago(spot.x) * 9.0) * step(ago(spot.x), uRound * 0.9);
  vec3 light = mix(tone * mix(0.75, 1.0, shade), mix(tone, vec3(1.0), 0.45), uDark * smoothstep(0.7, 1.4, high) * 0.7);
  vec3 dark = tone * mix(0.35, 1.05, shade);
  vec3 stuff = mix(dark, light, uDark);
  stuff = mix(stuff, mix(linear(uInk), vec3(1.0), uDark), fresh * mix(0.55, 0.8, uDark));
  color = mix(color, stuff, body);
  color += uDark * tone * 0.10 * smoothstep(0.0, 0.5, high) * (1.0 + 3.0 * fresh);

  // Where it is being sung now.
  if (uHead > -1.0) {
    float d = abs(spot.x - uHead);
    d = min(d, uRound - d) * ARC;
    float ends = smoothstep(0.62, 0.5, abs(spot.y - 0.5));
    float beam = clamp(1.5 - d / fine, 0.0, 1.0) * ends;
    float glow = exp(-d * 45.0) * ends * ends * 0.14;
    vec3 beamed = mix(linear(uInk), vec3(1.0), uDark);
    color = mix(color, beamed, (beam * 0.9 + glow) * uLive * far);
  }
  outColor = vec4(gamma(clamp(color, 0.0, 1.0)), 1.0);
}`;

/** Letters as wide as they are, unless there is no room, and capitals as high as the picture. */
function lettersOf(word: string, font: (px: number) => string) {
  const { width, height } = LETTERS;
  const FINER = 4;
  const canvas = document.createElement("canvas");
  canvas.width = width * FINER;
  canvas.height = height * FINER;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = font(200);
  const ink = g.measureText(word);
  // A full stop stays small: there is always room for a capital beside it.
  const up = Math.max(ink.actualBoundingBoxAscent, g.measureText("H").actualBoundingBoxAscent);
  const down = Math.max(ink.actualBoundingBoxDescent, 0);
  const across = Math.max(1, ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight);

  // The wall is this many times wider than high, where the word is.
  const wall = ARC / TALL;
  const wide = Math.min(0.94, across / (up + down) / wall);
  // A long word gets less high too, but is stretched rather than made small.
  const rise = Math.min(1, (wide * wall * (up + down)) / across / 0.55);
  const [sx, sy] = [(wide * canvas.width) / across, (rise * canvas.height) / (up + down)];
  g.setTransform(
    sx,
    0,
    0,
    sy,
    ((1 - wide) / 2) * canvas.width + ink.actualBoundingBoxLeft * sx,
    ((1 - rise) / 2) * canvas.height + up * sy,
  );
  g.fillText(word, 0, 0);

  const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
  const letters = new Float32Array(width * height);
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++)
      letters[(height - 1 - Math.floor(y / FINER)) * width + Math.floor(x / FINER)] +=
        data[(y * canvas.width + x) * 4 + 3] / 255 / FINER ** 2;
  return letters;
}

/** Samples around a column that are looked at. */
const SPAN = 8192;
/** Seconds on either side of a column that its bell still hears. */
const REACH = (4.2 * BELL) / RATE;

export function createRingScene(
  canvas: HTMLCanvasElement,
  params: RingParams,
  playing: () => Playing | null,
  events: RingEvents,
): RingScene {
  const ctx = createGL(canvas);
  const { gl } = ctx;
  const view = createPass(ctx, VIEW);
  const { columns, pitches } = FINE;

  // Pitches run along the rows of the texture: a new column of the picture is one line of it.
  const texture = gl.createTexture()!;
  ctx.track(() => gl.deleteTexture(texture));
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG8, pitches, columns);
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const pairs = new Uint8Array(columns * pitches * 2);
  const upload = (first = 0, count = columns) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    const part = pairs.subarray(first * pitches * 2, (first + count) * pitches * 2);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, first, pitches, count, gl.RG, gl.UNSIGNED_BYTE, part);
  };

  let surface: Surface | null = null;
  let destroyed = false;
  let palette = {
    uPaper: [1, 1, 1] as RGB,
    uInk: [0, 0, 0] as RGB,
    uLow: [0, 0, 1] as RGB,
    uHigh: [1, 0, 1] as RGB,
    uDark: 0,
  };

  const status: RingStatus = {
    phase: "finding",
    word: params.word,
    voice: params.voice,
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
        for (let i = 0; i < news.print.length; i++) pairs[2 * i] = news.print[i];
        upload();
        surface?.wake();
        // On a raster twice as fine as the one it was found on.
        const miss = missOf(Float32Array.from(news.print, strength), asked);
        if (news.type === "live") return report({ round: news.round, miss });
        const took = (performance.now() - began) / 1000;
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
    forget();
    events.onSound(null);
    const blank = !asked.some((a) => a > 0.5);
    began = performance.now();
    report({ phase: blank ? "blank" : "finding", word, voice, round: 0, miss: null, holes: null });
    if (!blank) return desk.start({ letters, voice });
    pairs.fill(0);
    upload();
    surface?.wake();
  };

  // Hearing -------------------------------------------------------------------

  const heard = new Float32Array(columns * pitches);
  const known = new Uint8Array(columns);
  let next = 0;
  let samples = new Float32Array(0);
  let look: ReturnType<typeof createLook> | null = null;
  let rate = 0;
  function forget() {
    heard.fill(0);
    known.fill(0);
    next = 0;
    for (let i = 1; i < pairs.length; i += 2) pairs[i] = 0;
    if (status.heard !== null) report({ heard: null });
  }

  const hear = ({ scope, sung, alone }: Playing) => {
    if (!sung) return;
    if (rate !== scope.context.sampleRate) {
      rate = scope.context.sampleRate;
      samples = new Float32Array(scope.fftSize);
      look = createLook(SPAN, bell(SPAN, rate));
    }
    scope.getFloatTimeDomainData(samples);
    const wide = SECONDS / columns;
    // Columns whose bell lies wholly within the samples there are.
    const last = Math.min(columns - 1, Math.floor((sung.since - REACH) / wide - 0.5));
    const first = Math.ceil((sung.since - samples.length / rate + REACH) / wide - 0.5);
    if (last < next - 1) next = 0;
    const from = Math.max(0, next, first);
    const loud = RATE / rate / sung.level ** 2;
    const step = rate / SPAN;
    const column = [new Float32Array(SPAN / 2), new Float32Array(SPAN / 2)];
    const place = (j: number) =>
      samples.length - Math.round((sung.since - (j + 0.5) * wide) * rate);
    for (let j = from; j <= last; j += 2) {
      look!(
        (i) => samples[i] ?? 0,
        [place(j), place(Math.min(j + 1, last))],
        (which, k, much) => (column[which][k] = much * loud),
        Math.ceil((FINE.from + pitches * FINE.step) / step) + 1,
      );
      for (let which = 0; which < 2 && j + which <= last; which++) {
        const line = (j + which) * pitches;
        for (let k = 0; k < pitches; k++) {
          const at = (FINE.from + k * FINE.step) / step;
          const i = Math.floor(at);
          const much = column[which][i] * (i + 1 - at) + column[which][i + 1] * (at - i);
          heard[line + k] = much;
          pairs[2 * (line + k) + 1] = toByte(much);
        }
        known[j + which] = alone ? 1 : 0;
      }
    }
    if (last < from) return;
    upload(from, last - from + 1);
    next = last + 1;
    if (last === columns - 1 && known.every(Boolean)) report({ heard: missOf(heard, asked) });
  };

  // Viewing -------------------------------------------------------------------

  const camera = { turn: 0, tilt: 0, toTurn: 0, toTilt: 0 };
  let live = 0;
  const lean = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    camera.toTurn = ((event.clientX - rect.left) / rect.width - 0.5) * 0.36;
    camera.toTilt = ((event.clientY - rect.top) / rect.height - 0.5) * 0.2;
    surface?.wake();
  };
  const leave = () => {
    camera.toTurn = camera.toTilt = 0;
    surface?.wake();
  };
  canvas.addEventListener("pointermove", lean);
  canvas.addEventListener("pointerleave", leave);

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const { paper, ink, accent } = readTokens(canvas, {
        paper: "--bg-raised",
        ink: "--fg",
        accent: "--accent",
      });
      palette = {
        uPaper: paper,
        uInk: ink,
        uLow: rotateHue(accent, -34),
        uHigh: rotateHue(accent, 52),
        uDark: luminance(paper) < 0.2 ? 1 : 0,
      };
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt, reduced }) {
      const now = playing();
      if (now) hear(now);
      const goal = now?.sung ? 1 : 0;
      live += (goal - live) * (reduced ? 1 : 1 - Math.exp(-dt / 0.15));
      const pace = reduced ? 1 : 1 - Math.exp(-dt * 5);
      camera.turn += (camera.toTurn - camera.turn) * pace;
      camera.tilt += (camera.toTilt - camera.tilt) * pace;
      const aspect = canvas.width / canvas.height;
      const lens = Math.max(1.5, aspect * 1.42);
      view.run(null, {
        uPicture: { texture },
        uCamera: [camera.turn, -0.03 + camera.tilt, 0.05 + 0.9 * camera.tilt, 0.82],
        uAspect: aspect,
        uLens: lens,
        uPixel: 2 / canvas.height / lens,
        uHead: now?.sung ? now.sung.since / SECONDS : -2,
        uRound: (now?.round ?? 0) / SECONDS || 2,
        uLive: live,
        uNote: params.voice === "note" ? 1 : 0,
        ...palette,
      });
      const still =
        Math.abs(camera.toTurn - camera.turn) + Math.abs(camera.toTilt - camera.tilt) < 1e-4;
      return !!now || live > 0.01 || !still;
    },
  });
  void find();

  return {
    find: () => void find(),
    wake: () => surface?.wake(),
    destroy() {
      destroyed = true;
      canvas.removeEventListener("pointermove", lean);
      canvas.removeEventListener("pointerleave", leave);
      surface?.destroy();
      desk.destroy();
      ctx.dispose();
    },
  };
}
