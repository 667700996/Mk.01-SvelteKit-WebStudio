/**
 * A solid on a turntable, a lamp, and a wall.
 *
 * The lamp shines level, straight at the wall. The solid is drawn twice: once as the lamp sees it,
 * which is its shadow, and once as we do. Both times it is the same net of triangles, the one that
 * would be printed, so the word on the wall is cast and not drawn: the scene does not know it.
 */
import { luminance, readTokens, type RGB } from "../color";
import { createCrew, createDesk } from "../desk";
import { createGL, createPass, createProgram, formats, setUniform, type Program } from "../gl";
import { createSurface, type Surface } from "../surface";
import {
  designSolid,
  HEIGHT,
  WIDTH,
  type SolidFacts,
  type SolidJob,
  type SolidNews,
} from "./design";
import { MOVES, PLINTH, STARTS, type Found, type Places } from "./arrange";
import { lettering, type Lettering } from "./letters";
import { coarser, toStl, type Skin } from "./skin";
import { typeReady } from "../word";

export interface ShadowParams {
  /** One to three words, blank ones left out. */
  words: string[];
  /** Millimetres of flesh round the bone. */
  thick: number;
  /** Degrees that the turntable has turned. */
  turn: number;
}

export interface ShadowStatus {
  phase: "blank" | "moving" | "carving" | "ready" | "failed";
  /** The words that were asked for, and those of the solid on the table. */
  words: string[];
  shown: string[];
  /** Set while the table goes from word to word by itself. */
  turning: boolean;
  tried: number;
  tries: number;
  facts: SolidFacts | null;
  /** Milliseconds from the words to the solid. */
  took: number;
  shadows: { lit: number; spilt: number }[] | null;
}

export interface ShadowScene {
  carve(): void;
  /** Turns the table until the word at this place stands on the wall. */
  show(word: number): void;
  /** Shows the words one after another, until somebody takes the table in hand. Without motion,
   * only the next. */
  parade(): void;
  halt(): void;
  stl(): ArrayBuffer | null;
  wake(): void;
  destroy(): void;
}

/** Millimetres across. */
export const ACROSS = 100;
export const MM = ACROSS / WIDTH;
/** Degrees between two words. */
export const apart = (words: number) => 180 / Math.max(1, words);

const HALF = WIDTH / 2;
/** The turntable under the plinth, and the wall behind it, in cells. */
const TABLE = { radius: HALF * 1.46, thick: 5 };
const WALL = 1.75 * WIDTH;
const FLOOR = -26;
const SPOT = WIDTH * 0.86;
/** Seconds to turn from one word to the next, and to look at it. */
const TURNING = 2.6;
const LOOKING = 2.4;
/** Milliseconds for a frame that no GPU takes, even with nothing but the table in it. One that is
 * busy elsewhere may, so it is asked a few times. */
const SLOW = 60;
const LOOKS = 5;
const LAMP_VIEW = { width: 1536, height: 768 };

const LAMP_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPoint;
uniform vec2 uTurn;
uniform vec2 uReach;   // half of what the lamp's picture covers
uniform float uMiddle;
uniform float uDeep;
out float vDeep;
void main() {
  vec3 p = vec3(aPoint.x * uTurn.x + aPoint.y * uTurn.y, aPoint.y * uTurn.x - aPoint.x * uTurn.y, aPoint.z);
  vDeep = p.y;
  gl_Position = vec4(p.x / uReach.x, (p.z - uMiddle) / uReach.y, p.y / uDeep, 1.0);
}`;
/** How far from the lamp each ray first meets something. 9999 for a ray that meets nothing. */
const LAMP_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in float vDeep;
out vec4 o;
void main() { o = vec4(vDeep); }`;

const LIGHT = /* glsl */ `
uniform sampler2D uLamp;
uniform vec2 uReach;
uniform float uMiddle;
uniform float uSpot;
uniform float uTaps;
/** The light that reaches a point: up to sixteen looks at the lamp's picture, over a disc. */
float light(vec3 p, float soft, float slack) {
  vec2 at = vec2(p.x, p.z - uMiddle);
  float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float sum = 0.0;
  for (int i = 0; i < int(uTaps); i++) {
    float r = soft * sqrt((float(i) + 0.5) / uTaps), a = turn + float(i) * 2.39996;
    vec2 uv = (at + r * vec2(cos(a), sin(a))) / uReach * 0.5 + 0.5;
    sum += textureLod(uLamp, uv, 0.0).r < p.y - slack ? 0.0 : 1.0;
  }
  return sum / uTaps * smoothstep(uSpot, uSpot - 9.0, length(at));
}
vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 gamma(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
uniform vec3 uPaper, uInk, uAccent;
uniform float uDark;
`;

const ROOM = /* glsl */ `#version 300 es
precision highp float;
${LIGHT}
uniform vec3 uEye, uRight, uUp, uAhead;
uniform vec2 uField;
uniform vec2 uShift;
uniform float uWall, uFloor, uTable;
in vec2 vUv;
out vec4 o;
void main() {
  vec2 at = (vUv * 2.0 - 1.0) * uField + uShift;
  vec3 ray = uAhead + uRight * at.x + uUp * at.y;
  float t = (uWall - uEye.y) / ray.y;
  vec3 p = uEye + ray * t, paper = linear(uPaper), color;
  vec3 lamp = mix(vec3(1.0), mix(linear(uInk), vec3(1.0, 0.93, 0.82), 0.35), uDark);
  if (p.z > uFloor) {
    float lit = light(p, 0.55, 0.0);
    float near = smoothstep(0.0, 60.0, p.z - uFloor);
    vec3 shade = mix(mix(paper, linear(uInk), 0.09), paper * 0.8, uDark) * mix(0.93, 1.0, near);
    vec3 bright = mix(vec3(1.0), lamp * 0.72, uDark);
    // Inside the lamp's circle, whatever is not lit is the word.
    float inside = smoothstep(uSpot, uSpot - 9.0, length(vec2(p.x, p.z - uMiddle)));
    vec3 dark = mix(mix(paper, linear(uInk), 0.96), paper * 0.55, uDark);
    color = mix(shade, mix(dark, bright, lit / max(inside, 1e-3)), inside);
  } else {
    p = uEye + ray * (uFloor - uEye.z) / ray.z;
    float from = length(p.xy), wall = uWall - p.y;
    vec3 ground = mix(mix(paper, linear(uInk), 0.05), paper, uDark);
    float hid = 0.5 * smoothstep(uTable * 1.5, uTable * 0.8, from);
    // The bright wall lights the floor in front of it.
    float glow = exp(-wall / 70.0) * exp(-p.x * p.x / 9000.0);
    color = ground * (1.0 - hid) + lamp * glow * mix(0.05, 0.16, uDark);
    color *= mix(0.93, 1.0, smoothstep(0.0, 40.0, wall));
  }
  o = vec4(gamma(color), 1.0);
}`;

const VIEW = /* glsl */ `
uniform vec3 uEye, uRight, uUp, uAhead;
uniform vec2 uField, uShift;
vec4 seen(vec3 p) {
  vec3 to = p - uEye;
  float deep = dot(to, uAhead);
  return vec4((vec2(dot(to, uRight), dot(to, uUp)) - uShift * deep) / uField, deep * 1.002 - 20.0, deep);
}
`;
const SOLID_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPoint;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in float aOpen;
uniform vec2 uTurn;
${VIEW}
out vec3 vPoint, vNormal;
out float vOpen;
vec3 turned(vec3 p) { return vec3(p.x * uTurn.x + p.y * uTurn.y, p.y * uTurn.x - p.x * uTurn.y, p.z); }
void main() {
  vPoint = turned(aPoint);
  vNormal = turned(aNormal);
  vOpen = aOpen;
  gl_Position = seen(vPoint);
}`;
const SOLID_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${LIGHT}
uniform vec3 uEye;
uniform float uIsTable;
in vec3 vPoint, vNormal;
in float vOpen;
out vec4 o;
void main() {
  vec3 n = normalize(vNormal), to = normalize(uEye - vPoint);
  float facing = max(-n.y, 0.0);
  float lit = facing > 0.0 ? facing * light(vPoint, 0.7, 1.6) : 0.0;
  vec3 plaster = mix(mix(linear(uPaper), vec3(0.93, 0.91, 0.87), mix(0.75, 0.8, uDark)), linear(uInk), uIsTable * mix(0.86, 0.0, uDark));
  plaster = mix(plaster, linear(uPaper) * 1.6 + 0.01, uIsTable * uDark);
  float open = vOpen * vOpen;
  // Light from the lamp, from the bright wall behind, and from the room.
  float wall = max(n.y, 0.0) * 0.5 + 0.5 * pow(1.0 - max(dot(n, to), 0.0), 3.0);
  vec3 color = plaster * (lit * mix(0.92, 1.0, uDark)
    + open * (mix(0.42, 0.055, uDark) + mix(0.16, 0.05, uDark) * n.z)
    + open * wall * mix(0.1, 0.16, uDark));
  color += linear(uAccent) * plaster * open * max(n.x, 0.0) * mix(0.35, 0.5, uDark) * (1.0 - lit);
  o = vec4(gamma(color), 1.0);
}`;

/** The turntable, as a net of triangles like the solid's. */
function table(): Skin {
  const points: number[] = [];
  const normals: number[] = [];
  const corners: number[] = [];
  const { radius, thick } = TABLE;
  const STEPS = 96;
  const rim = 0.8;
  // Round and round: up the side, over a bevelled rim, and across the top.
  const rings = [
    [radius, -thick, 1, 0],
    [radius, -rim, 1, 0],
    [radius, -rim, 0.7, 0.7],
    [radius - rim, 0, 0.7, 0.7],
    [radius - rim, 0, 0, 1],
    [0, 0, 0, 1],
  ];
  rings.forEach(([r, z, out, up], ring) => {
    for (let i = 0; i < STEPS; i++) {
      const a = (2 * Math.PI * i) / STEPS;
      points.push(r * Math.cos(a), r * Math.sin(a), z);
      normals.push(out * Math.cos(a), out * Math.sin(a), up);
      if (!ring) continue;
      const [p, q] = [ring * STEPS + i, ring * STEPS + ((i + 1) % STEPS)];
      corners.push(p - STEPS, q - STEPS, q, p - STEPS, q, p);
    }
  });
  return {
    points: Float32Array.from(points),
    normals: Float32Array.from(normals),
    open: new Float32Array(points.length / 3).fill(1),
    corners: Uint32Array.from(corners),
  };
}

export function createShadowScene(
  canvas: HTMLCanvasElement,
  params: ShadowParams,
  events: { onStatus(status: ShadowStatus): void; onStats(fps: number): void },
): ShadowScene {
  const ctx = createGL(canvas, { antialias: true, depth: true }, { requireHalfFloat: true });
  const { gl } = ctx;
  const room = createPass(ctx, ROOM);
  const lampProgram = createProgram(ctx, LAMP_VERTEX, LAMP_FRAGMENT);
  const solidProgram = createProgram(ctx, SOLID_VERTEX, SOLID_FRAGMENT);

  // The lamp's picture needs a depth buffer of its own.
  const { rgba16f } = formats(gl);
  const lamp = gl.createTexture();
  const depth = gl.createRenderbuffer();
  const lampView = gl.createFramebuffer();
  ctx.track(() => {
    gl.deleteTexture(lamp);
    gl.deleteRenderbuffer(depth);
    gl.deleteFramebuffer(lampView);
  });
  const { width: lampWidth, height: lampHeight } = LAMP_VIEW;
  gl.bindTexture(gl.TEXTURE_2D, lamp);
  gl.texStorage2D(gl.TEXTURE_2D, 1, rgba16f.internalFormat, lampWidth, lampHeight);
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, lampWidth, lampHeight);
  gl.bindFramebuffer(gl.FRAMEBUFFER, lampView);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, lamp, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const reach = [WIDTH, (WIDTH * lampHeight) / lampWidth];
  const middle = HEIGHT / 2;

  interface Net {
    vao: WebGLVertexArrayObject;
    count: number;
    release(): void;
  }
  const load = ({ points, normals, open, corners }: Skin): Net => {
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const buffers = [points, normals, open].map((data, i) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, i === 2 ? 1 : 3, gl.FLOAT, false, 0, 0);
      return buffer;
    });
    const order = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    const release = ctx.track(() => {
      gl.deleteVertexArray(vao);
      for (const buffer of [...buffers, order]) gl.deleteBuffer(buffer);
    });
    return { vao, count: corners.length, release };
  };
  const disc = load(table());
  let net: Net | null = null;
  let skin: Skin | null = null;

  const draw = (
    program: Program,
    uniforms: Record<string, number | readonly number[]>,
    what: Net[],
  ) => {
    program.use();
    for (const [name, value] of Object.entries(uniforms))
      if (program.uniforms[name]) setUniform(gl, program.uniforms[name], value, () => 0);
    for (const { vao, count } of what) {
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    }
    gl.bindVertexArray(null);
  };

  // Words -------------------------------------------------------------------------

  let destroyed = false;
  let looks = 0;
  /** Signals once the last frame is done. */
  let drawn: WebGLSync | null = null;
  let slow = false;
  let surface: Surface | null = null;
  let palette: { uPaper: RGB; uInk: RGB; uAccent: RGB; uDark: number } | null = null;
  const status: ShadowStatus = {
    phase: "carving",
    words: [],
    shown: [],
    turning: false,
    tried: 0,
    tries: 1,
    facts: null,
    took: 0,
    shadows: null,
  };
  const report = (change: Partial<ShadowStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };
  const hire = () => new Worker(new URL("./shadow.worker.ts", import.meta.url), { type: "module" });
  const here = async () => designSolid;
  const failed = () => report({ phase: "failed" });
  /** The words in hand, and where their letters went: a new thickness leaves them there. */
  let job: { words: Lettering[]; key: string; began: number } | null = null;
  let settled: { key: string; places: Places[] } | null = null;
  const cut = (letters: { places: Places[] } | { found: Found[] }) =>
    desk.start({ type: "carve", words: job!.words, thick: params.thick / MM, letters });

  /** What every start has found, and how far it is. */
  let found: Found[] = [];
  let searching = false;
  const tried = new Float64Array(STARTS);
  const crew = createCrew<SolidJob, SolidNews>(hire, here, {
    news(start, news) {
      if (news.type === "found") found[start] = news.found;
      if (news.type !== "moving") return;
      tried[start] = news.tried;
      report({ phase: "moving", tried: tried.reduce((a, b) => a + b), tries: MOVES });
    },
    done() {
      searching = false;
      cut({ found });
    },
    failed() {
      searching = false;
      failed();
    },
  });
  const desk = createDesk<SolidJob, SolidNews>(hire, here, {
    news(news) {
      if (news.type === "moving")
        return report({ phase: "moving", tried: news.tried, tries: news.tries });
      if (news.type === "shadows") return report({ shadows: news.shadows });
      if (news.type !== "solid") return;
      const first = !net;
      net?.release();
      skin = news.skin;
      net = load(slow ? coarser(skin, 2.5) : skin);
      settled = { key: job!.key, places: news.places };
      if (status.words.length !== status.shown.length) {
        // The stops are elsewhere now.
        params.turn = set = 0;
        move = null;
      }
      const took = performance.now() - job!.began;
      report({ phase: "ready", shown: status.words, facts: news.facts, took });
      if (first && !surface?.reduced) parade();
      surface?.wake();
    },
    failed,
  });

  let asked = 0;
  const carve = async () => {
    const mine = ++asked;
    const words = params.words.map((word) => word.trim()).filter(Boolean);
    const key = JSON.stringify(words);
    // Another thickness only, and that is not asked for until the letters stand.
    if (searching && job?.key === key) return;
    crew.stop();
    desk.stop();
    searching = false;
    const { fontFamily } = getComputedStyle(canvas);
    await typeReady(canvas, words.join(""), 800);
    if (destroyed || mine !== asked) return;
    if (!words.length) {
      net?.release();
      net = skin = null;
      halt();
      surface?.wake();
      return report({ phase: "blank", words, shown: [], facts: null, shadows: null });
    }
    report({ phase: "carving", words, tried: 0, facts: null, shadows: null });
    job = {
      words: words.map((word) => lettering(word, HEIGHT - PLINTH, WIDTH, fontFamily)),
      key,
      began: performance.now(),
    };
    if (settled?.key === job.key) return cut(settled);
    if (words.length < 3) return cut({ found: [] });
    found = [];
    tried.fill(0);
    searching = true;
    const { words: letters } = job;
    crew.start(
      Array.from({ length: STARTS }, (_, start) => ({ type: "search", words: letters, start })),
    );
  };

  // Turning -----------------------------------------------------------------------

  /** A turn under way: from where, to where, since when. */
  let move: { from: number; to: number; began: number } | null = null;
  let marching = false;
  const march = (on: boolean) => {
    if (marching === on) return;
    marching = on;
    report({ turning: on });
  };
  const halt = () => {
    march(false);
    move = null;
  };
  /** The way the table was last set from in here. Anything else is somebody's hand. */
  let set = params.turn;
  const show = (word: number) => {
    const to = word * apart(status.shown.length);
    if (surface?.reduced) {
      params.turn = set = to;
      move = null;
    } else move = { from: (set = params.turn), to, began: 0 };
    surface?.wake();
  };
  /** The word after the one that the table is nearest to. */
  const next = () => {
    const words = status.shown.length;
    return (Math.round(params.turn / apart(words)) + 1) % words;
  };
  const parade = () => {
    if (!status.shown.length) return;
    if (surface?.reduced) return show(next());
    march(true);
    set = params.turn;
    // Half the wait has passed: whoever asked should not have to wonder.
    since = performance.now() - 500 * LOOKING;
    surface?.wake();
  };
  /** When the table came to rest. */
  let since = 0;
  const advance = (now: number) => {
    if (params.turn !== set) {
      // Somebody has the table in hand.
      halt();
      set = params.turn;
    }
    if (move) {
      move.began ||= now;
      const t = Math.min(1, (now - move.began) / 1000 / TURNING);
      const eased = t * t * t * (t * (6 * t - 15) + 10);
      params.turn = set = move.from + (move.to - move.from) * eased;
      if (t === 1) move = null;
      since = now;
    } else if (marching && now - since > 1000 * LOOKING) show(next());
    return !!move || marching;
  };

  const hands = new Map<number, number>();
  const listeners = {
    pointerdown(event: PointerEvent) {
      if (!(event.buttons & 1)) return;
      hands.set(event.pointerId, event.clientX);
      canvas.setPointerCapture(event.pointerId);
      halt();
    },
    pointermove(event: PointerEvent) {
      const from = hands.get(event.pointerId);
      if (from === undefined || hands.size > 1) return;
      const turn = params.turn - (event.clientX - from) * 0.35;
      params.turn = set = Math.min(180, Math.max(0, turn));
      hands.set(event.pointerId, event.clientX);
      surface?.wake();
    },
    pointerup: (event: PointerEvent) => void hands.delete(event.pointerId),
    pointercancel: (event: PointerEvent) => void hands.delete(event.pointerId),
  };
  for (const [name, listener] of Object.entries(listeners))
    canvas.addEventListener(name, listener as EventListener);

  // A frame -----------------------------------------------------------------------

  /** Where we stand: to the right of the lamp, further round and lower the wider the stage. */
  const look = (across: number, down: number) => {
    const aspect = across / down;
    const wide = Math.min(1, Math.max(0, (aspect - 0.8) / 0.8));
    const side = ((14 + 22 * wide) * Math.PI) / 180;
    const pitch = ((25 - 12 * wide) * Math.PI) / 180;
    const ahead = [
      -Math.sin(side) * Math.cos(pitch),
      Math.cos(side) * Math.cos(pitch),
      -Math.sin(pitch),
    ];
    const right = [Math.cos(side), Math.sin(side), 0];
    const up = [
      -Math.sin(side) * Math.sin(pitch),
      Math.cos(side) * Math.sin(pitch),
      Math.cos(pitch),
    ];
    const away = 4.4 * WIDTH;
    const aim = [0, WALL * 0.45, HEIGHT * 0.4];
    const eye = aim.map((v, n) => v - ahead[n] * away);
    const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // The table and the lamp's circle on the wall: all of it stays in the picture.
    const box = [Infinity, -Infinity, Infinity, -Infinity];
    const keep = (p: number[]) => {
      const to = p.map((v, n) => v - eye[n]);
      const deep = dot(to, ahead);
      const [x, y] = [dot(to, right) / deep, dot(to, up) / deep];
      box[0] = Math.min(box[0], x);
      box[1] = Math.max(box[1], x);
      box[2] = Math.min(box[2], y);
      box[3] = Math.max(box[3], y);
    };
    for (let i = 0; i < 24; i++) {
      const a = (2 * Math.PI * i) / 24;
      keep([TABLE.radius * Math.cos(a), TABLE.radius * Math.sin(a), -TABLE.thick]);
      const z = middle + SPOT * Math.sin(a);
      if (z > FLOOR) keep([SPOT * Math.cos(a), WALL, z]);
    }
    const [w, h] = [(box[1] - box[0]) / 2, (box[3] - box[2]) / 2];
    const label = Math.min(0.1, 40 / (canvas.clientHeight || 600));
    const half = 1.05 * Math.max(h / (1 - label), w / aspect);
    return {
      uEye: eye,
      uAhead: ahead,
      uRight: right,
      uUp: up,
      uField: [half * aspect, half],
      uShift: [(box[0] + box[1]) / 2, (box[2] + box[3]) / 2 + half * label],
    };
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const t = readTokens(canvas, { uPaper: "--bg-raised", uInk: "--fg", uAccent: "--accent" });
      palette = { ...t, uDark: luminance(t.uPaper) < 0.2 ? 1 : 0 };
    },
    motion(reduced) {
      if (!reduced) return;
      if (move) params.turn = set = move.to;
      halt();
    },
    stats: (fps) => events.onStats(fps),
    frame({ now }) {
      // A slow GPU gets no new frame while it is at the last one: they would only pile up.
      if (drawn && gl.clientWaitSync(drawn, 0, 0) === gl.TIMEOUT_EXPIRED) return true;
      gl.deleteSync(drawn);
      const began = performance.now();
      const moving = !!net && advance(now);
      const angle = (params.turn * Math.PI) / 180;
      const uTurn = [Math.cos(angle), Math.sin(angle)];
      const things = net ? [disc, net] : [disc];
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);

      gl.bindFramebuffer(gl.FRAMEBUFFER, lampView);
      gl.viewport(0, 0, lampWidth, lampHeight);
      gl.clearColor(9999, 0, 0, 0);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const cast = { uReach: reach, uMiddle: middle };
      draw(lampProgram, { ...cast, uTurn, uDeep: 2 * WIDTH }, things);

      const view = look(canvas.width, canvas.height);
      const shared = { ...cast, ...palette!, uSpot: SPOT, uTaps: slow ? 4 : 16 };
      gl.disable(gl.DEPTH_TEST);
      room.run(null, {
        ...shared,
        ...view,
        uLamp: { texture: lamp },
        uWall: WALL,
        uFloor: FLOOR,
        uTable: TABLE.radius,
      });
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, lamp);
      const all = { ...shared, ...view, uTurn };
      draw(solidProgram, { ...all, uIsTable: 1 }, [disc]);
      if (net) draw(solidProgram, { ...all, uIsTable: 0 }, [net]);
      gl.disable(gl.DEPTH_TEST);
      // The first frame also pays for the shaders. The next ones tell whether a GPU is at work
      // here, or a processor that has to play one: then all is coarser, and fewer rays are asked.
      if (looks < LOOKS) {
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        if (++looks === 1) return true;
        if (performance.now() - began < SLOW) looks = LOOKS;
        else if (looks === LOOKS) {
          slow = true;
          surface?.rescale(0.4);
          if (skin) {
            net?.release();
            net = load(coarser(skin, 2.5));
          }
        }
        return true;
      }
      drawn = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      return moving;
    },
  });

  return {
    carve: () => void carve(),
    show(word) {
      march(false);
      show(word);
    },
    parade,
    halt,
    stl: () => (skin && status.phase === "ready" ? toStl(skin, WIDTH, ACROSS) : null),
    wake: () => surface?.wake(),
    destroy() {
      if (destroyed) return;
      destroyed = true;
      crew.stop();
      desk.destroy();
      surface?.destroy();
      for (const [name, listener] of Object.entries(listeners))
        canvas.removeEventListener(name, listener as EventListener);
      ctx.dispose();
    },
  };
}
