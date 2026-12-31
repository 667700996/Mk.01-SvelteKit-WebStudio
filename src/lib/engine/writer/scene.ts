/**
 * The machine on a table. The crank turns the three cams, the cams push the arms and the paper, and
 * the pen writes. Where the parts stand comes from turning the finished cams, not from the word.
 */
import { luminance, readTokens, type RGB } from "../color";
import { createDesk } from "../desk";
import { createGL, createProgram, setUniform } from "../gl";
import { createSurface, type Surface } from "../surface";
import { framed } from "../view";
import { typeReady } from "../word";
import {
  jointAt,
  restOf,
  RISE,
  rollerAt,
  slideOf,
  TEETH,
  type Machine,
  type Turn,
  type Works,
} from "./machine";
import { BRACKET, CRANK, disc, HALF, PAGE, PEN, PIN, plates, SHAFT, sheet } from "./parts";
import type { Point } from "./strokes";
import { machinist, STEPS, type WriterFacts, type WriterJob, type WriterNews } from "./work";

export interface WriterParams {
  word: string;
  /** Degrees that the crank has turned, 0 to 360. */
  crank: number;
  /** How far the saw is off that cuts the cams, in millimetres. */
  off: number;
}

export interface WriterStatus {
  phase: "blank" | "making" | "ready" | "failed";
  word: string;
  /** The radius that is tried, and then the one of the machine, in millimetres. */
  radius: number;
  facts: WriterFacts | null;
  /** The largest distance between the word and what was written, and the saw that was behind it. */
  miss: number | null;
  off: number;
  took: number;
  turning: boolean;
}

export interface WriterScene {
  /** Makes the machine for the word. */
  make(): void;
  /** Cuts the cams again, with the saw as it is now. */
  saw(): void;
  play(): void;
  pause(): void;
  wake(): void;
  /** Every part as a drawing for the workshop. */
  parts(): string | null;
  destroy(): void;
}

/** Seconds for one turn, and for a look at the word. */
const TURNING = 17;
const LOOKING = 2.6;
/** Pixels: how large a letter is drawn before its middle lines are looked for. */
const SIZE = 150;
const MAP = 2048;

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPoint;
layout(location = 1) in vec3 aNormal;
uniform vec4 uPlace;            // cosine, sine, x, y
uniform float uHeight;
uniform mat3 uLook, uSun;
uniform vec4 uView;             // tall, away, middle
uniform vec3 uMiddle;
uniform float uReach, uAspect;
uniform bool uCast;
out vec3 vNormal, vShade;
void main() {
  vec3 p = vec3(aPoint.xy * mat2(uPlace.x, -uPlace.y, uPlace.y, uPlace.x) + uPlace.zw, aPoint.z + uHeight);
  vNormal = vec3(aNormal.xy * mat2(uPlace.x, -uPlace.y, uPlace.y, uPlace.x), aNormal.z);
  // A little off its own surface, or it would lie half in its own shadow.
  vec3 sun = uSun * (p + (uCast ? 0.0 : 0.9) * vNormal - uMiddle) / uReach;
  vShade = sun * 0.5 + 0.5;
  vec3 q = uLook * (p - uMiddle);
  float deep = uView.y - q.z;
  gl_Position = uCast
    ? vec4(sun.xy, -sun.z, 1.0)
    : vec4((q.x * uView.y - uView.z * deep) / (uView.x * uAspect), (q.y * uView.y - uView.w * deep) / uView.x, deep * 1.002 - 2.0, deep);
  if (uCast) vShade.z = 0.0;
}`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vShade;
uniform highp sampler2DShadow uShade;
uniform vec3 uTint, uPaper, uToSun;
uniform bool uCast, uGround;
uniform float uDark;
out vec4 o;
void main() {
  if (uCast) { o = vec4(1.0); return; }
  vec3 n = normalize(vNormal);
  float towards = max(0.0, dot(n, uToSun)), sun = 0.0;
  // The picture's depth runs away from the sun.
  vec3 at = vec3(vShade.xy, 1.0 - vShade.z);
  float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < 12; i++) {
    float r = 0.0045 * sqrt((float(i) + 0.5) / 12.0), a = turn + float(i) * 2.39996;
    sun += texture(uShade, at + vec3(r * vec2(cos(a), sin(a)), -0.0012));
  }
  sun /= 12.0;
  // Past the edge of the picture nothing stands in the light.
  if (any(greaterThan(abs(vShade - 0.5), vec3(0.5)))) sun = 1.0;
  if (uGround) {
    o = vec4(uPaper * mix(uDark > 0.5 ? 0.45 : 0.8, 1.0, sun), 1.0);
    return;
  }
  float light = 0.42 + 0.14 * n.z + 0.5 * towards * sun;
  o = vec4(uTint * light, 1.0);
}`;

/** Shapes, end to end in one block: prisms with a top and sides. */
interface Solid {
  from: number;
  count: number;
}
function prism(into: number[], middle: Point, rim: Point[], low: number, high: number) {
  const area = rim.reduce((sum, [x, y], i) => {
    const [u, v] = rim[(i + 1) % rim.length];
    return sum + x * v - u * y;
  }, 0);
  const ring = area > 0 ? rim : rim.slice().reverse();
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    into.push(...middle, high, 0, 0, 1, ...a, high, 0, 0, 1, ...b, high, 0, 0, 1);
    const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n = [(b[1] - a[1]) / size, (a[0] - b[0]) / size, 0];
    for (const [p, z] of [
      [a, low],
      [b, low],
      [b, high],
      [a, low],
      [b, high],
      [a, high],
    ] as [Point, number][])
      into.push(...p, z, ...n);
  });
}

/** Ink is black. A sign with colours of its own keeps its rim, and what is darker than the rest. */
function keepLines(shape: Uint8Array, width: number, data: Uint8ClampedArray) {
  const light = (i: number) => 0.3 * data[4 * i] + 0.6 * data[4 * i + 1] + 0.1 * data[4 * i + 2];
  let [sum, count] = [0, 0];
  shape.forEach((on, i) => {
    if (on && light(i) > 40) [sum, count] = [sum + light(i), count + 1];
  });
  if (!count) return;
  const reach = Math.round(0.08 * SIZE);
  const whole = shape.slice();
  for (let i = 0; i < shape.length; i++)
    if (whole[i] && light(i) > 40 && light(i) > sum / count - 40)
      shape[i] = [-reach, reach, -reach * width, reach * width].some((by) => !whole[i + by])
        ? 1
        : 0;
}

/** Draws the word large and thin, and gives its ink. Nothing for a word without any. */
function inkOf(word: string, fontFamily: string) {
  const canvas = document.createElement("canvas");
  const font = `300 ${SIZE}px ${fontFamily}`;
  let g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = font;
  const metrics = g.measureText(word);
  const room = SIZE / 2;
  const [left, up] = [metrics.actualBoundingBoxLeft, metrics.actualBoundingBoxAscent];
  canvas.width = Math.min(2400, Math.ceil(left + metrics.actualBoundingBoxRight + 2 * room));
  canvas.height = Math.min(800, Math.ceil(up + metrics.actualBoundingBoxDescent + 2 * room));
  g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = font;
  g.fillText(word, left + room, up + room);
  const { width, height } = canvas;
  const { data } = g.getImageData(0, 0, width, height);
  const shape = Uint8Array.from({ length: width * height }, (_, i) =>
    data[4 * i + 3] > 127 ? 1 : 0,
  );
  keepLines(shape, width, data);
  return shape.includes(1) ? { shape, width, height } : null;
}

const turned = (yaw: number, pitch: number) => {
  // Round the shaft first, then back from the table. Rows: right, up, towards the viewer.
  const [c, s, d, t] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return [
    [c, s, 0],
    [-s * t, c * t, d],
    [s * d, -c * d, t],
  ];
};
/** For GLSL, which wants columns. */
const columns = (rows: number[][]) => [0, 1, 2].flatMap((k) => rows.map((row) => row[k]));
const YAW = Math.PI - 0.24;
const PITCH = 0.86;
const SUN = turned(Math.PI + 0.75, 0.9);

export function createWriterScene(
  canvas: HTMLCanvasElement,
  params: WriterParams,
  events: { onStatus(status: WriterStatus): void; onStats(fps: number): void; onTurn(): void },
): WriterScene {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const [body, ink] = [gl.createVertexArray(), gl.createVertexArray()];
  const [bodyBuffer, inkBuffer] = [gl.createBuffer(), gl.createBuffer()];
  for (const [vao, buffer] of [
    [body, bodyBuffer],
    [ink, inkBuffer],
  ]) {
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  }
  gl.bindVertexArray(null);
  const shade = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shade);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  const cast = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, cast);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  ctx.track(() => {
    for (const vao of [body, ink]) gl.deleteVertexArray(vao);
    for (const buffer of [bodyBuffer, inkBuffer]) gl.deleteBuffer(buffer);
    gl.deleteTexture(shade);
    gl.deleteFramebuffer(cast);
  });

  let destroyed = false;
  let surface: Surface | null = null;
  const status: WriterStatus = {
    phase: "making",
    word: "",
    radius: 0,
    facts: null,
    miss: null,
    off: 0,
    took: 0,
    turning: false,
  };
  const report = (change: Partial<WriterStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  // The parts -----------------------------------------------------------------------

  let works: Works | null = null;
  let turn: Turn | null = null;
  /** The machine on show, and how far its base reaches. */
  let shown: { machine: Machine; wide: number; low: number; high: number } | null = null;
  let word: string | null = null;
  let solids: Record<string, Solid> = {};
  /** How far the ink reaches at each step, in points of its buffer. */
  let inked = new Uint32Array(1);

  const cutParts = (machine: Machine, cams: Works["cams"]) => {
    const block: number[] = [];
    solids = {};
    const add = (name: string, build: () => void) => {
      const from = block.length / 6;
      build();
      solids[name] = { from, count: block.length / 6 - from };
    };
    const round = (radius: number, low: number, high: number) =>
      prism(block, [0, 0], disc([0, 0], radius), low, high);
    const far = 6 * machine.long;
    add("ground", () =>
      prism(
        block,
        [0, 0],
        [
          [-far, -far],
          [far, -far],
          [far, far],
          [-far, far],
        ],
        -7,
        -6,
      ),
    );
    for (const [name, { points, low, high }] of Object.entries(plates(machine, cams))) {
      // Enough of the outline of a cam for the eye.
      const seen = points.length === TEETH ? points.filter((_, i) => i % 4 === 0) : points;
      const middle = seen.reduce(
        ([x, y], [u, v]): Point => [x + u / seen.length, y + v / seen.length],
        [0, 0] as Point,
      );
      // An arm has no point that sees all of its outline but its pivot.
      add(name, () => prism(block, name.endsWith("Arm") ? [0, 0] : middle, seen, low, high));
    }
    const { width, height } = PAGE;
    add("paper", () =>
      prism(
        block,
        [0, 0],
        [
          [-width, -height],
          [width, -height],
          [width, height],
          [-width, height],
        ],
        4,
        4.4,
      ),
    );
    // As the slide goes out, its wedge gets under the one on the bed.
    add("wedge", () => {
      for (const k of [-1, 1]) {
        const x = k * 5;
        const corner = (side: number, y: number, z: number) => [x + side, y, z];
        const faces = [
          [corner(-4, -1.3, 2), corner(4, -1.3, 2), corner(4, 1.3, -0.6), corner(-4, 1.3, -0.6)],
          [corner(-4, -1.3, -0.6), corner(4, -1.3, -0.6), corner(4, -1.3, 2), corner(-4, -1.3, 2)],
        ];
        const normals = [
          [0, Math.SQRT1_2, Math.SQRT1_2],
          [0, -1, 0],
        ];
        faces.forEach((face, f) => {
          for (const i of [0, 1, 2, 0, 2, 3]) block.push(...face[i], ...normals[f]);
        });
      }
    });
    add("roller", () => round(machine.roller, 0, 3));
    add("shaft", () => round(SHAFT, -6, 24));
    add("knob", () => round(3, 21, 31));
    add("leftPost", () => round(PIN, -6, 6.2));
    add("rightPost", () => round(PIN, 15.4, 20.8));
    add("pillar", () => round(PIN, -6, 20.8));
    add("leftPin", () => round(PIN, 3.6, 9.4));
    add("rightPin", () => round(PIN, 9.6, 18.4));
    add("pen", () => {
      round(PEN, 6.4, 27);
      round(0.8, 4.4 + RISE, 6.4);
    });
    add("hub", () => round(HALF, 15, 15.6));
    gl.bindBuffer(gl.ARRAY_BUFFER, bodyBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(block), gl.STATIC_DRAW);
  };

  /** What the pen leaves: a strip of ink for every step with the paper up. */
  const layInk = (machine: Machine, { pen, down }: Turn) => {
    const block: number[] = [];
    const rest = restOf(machine);
    inked = new Uint32Array(pen.length + 1);
    const half = 0.5;
    pen.forEach((to, i) => {
      const from = pen[(i || 1) - 1];
      if (i && down[i] && down[i - 1]) {
        const size = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const [x, y] = size > 1e-4 ? [(to[0] - from[0]) / size, (to[1] - from[1]) / size] : [1, 0];
        const corner = (at: Point, along: number, across: number) =>
          block.push(
            at[0] - rest[0] + half * (along * x - across * y),
            at[1] - rest[1] + half * (along * y + across * x),
            4.45,
            0,
            0,
            1,
          );
        // A little further at both ends, so that corners are closed.
        for (const [at, along, across] of [
          [from, -0.7, -1],
          [to, 0.7, -1],
          [to, 0.7, 1],
          [from, -0.7, -1],
          [to, 0.7, 1],
          [from, -0.7, 1],
        ] as [Point, number, number][])
          corner(at, along, across);
      }
      inked[i + 1] = block.length / 6;
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, inkBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(block), gl.STATIC_DRAW);
  };

  // Making --------------------------------------------------------------------------

  let began = 0;
  const clear = () => {
    halt();
    works = shown = turn = word = null;
    surface?.wake();
  };
  const failed = () => {
    clear();
    report({ phase: "failed" });
  };
  const desk = createDesk<WriterJob, WriterNews | null>(
    () => new Worker(new URL("./writer.worker.ts", import.meta.url), { type: "module" }),
    async () => machinist,
    {
      news(news) {
        if (!news) return;
        if (news.type === "making") report({ radius: news.radius });
        else if (news.type === "made") {
          works = news.works;
          report({ facts: news.facts, radius: works.radius });
        } else {
          const { machine } = works!;
          const first = word !== status.word;
          word = status.word;
          const base = plates(machine, news.cams).base.points;
          const [[left, low], , [, high]] = base;
          shown = { machine, wide: -left, low, high };
          turn = news.turn;
          cutParts(machine, news.cams);
          layInk(machine, turn);
          report({
            phase: "ready",
            miss: news.miss,
            off: news.off,
            ...(first && { took: performance.now() - began }),
          });
          if (first && surface?.reduced) show(360);
          // Somebody had stopped it here before the browser took the picture away.
          else if (first && !params.crank) play();
          surface?.wake();
        }
      },
      failed,
    },
  );

  let asked = 0;
  const make = async () => {
    const mine = ++asked;
    const word = params.word.trim();
    desk.stop();
    works = null;
    if (status.word && status.word !== word) {
      halt();
      show(0);
    }
    await typeReady(canvas, word, 300);
    if (destroyed || mine !== asked) return;
    const drawn = word ? inkOf(word, getComputedStyle(canvas).fontFamily) : null;
    if (!drawn) {
      clear();
      return report({ phase: "blank", word, facts: null, miss: null });
    }
    began = performance.now();
    report({ phase: "making", word, facts: null, miss: null });
    desk.start({ type: "make", ...drawn, stroke: 0.08 * SIZE, off: params.off });
  };
  const saw = () => {
    // Before the machine is made there is nothing to cut, and then it is cut like this at once.
    if (!works || params.word.trim() !== status.word) return void make();
    desk.start({ type: "turn", works, off: params.off });
  };

  // Turning -------------------------------------------------------------------------

  /** Where the crank was last put from in here. Anything else is somebody's hand. */
  let set = params.crank;
  let wait = 0;
  const show = (crank: number) => {
    params.crank = set = crank;
    events.onTurn();
    surface?.wake();
  };
  function halt() {
    if (status.turning) report({ turning: false });
  }
  function play() {
    if (!shown || status.turning) return;
    wait = params.crank >= 360 ? 0 : 0.5;
    if (params.crank >= 360) show(0);
    report({ turning: true });
    surface?.wake();
  }

  let hand: { id: number; x: number } | null = null;
  const listeners = {
    pointerdown(event: PointerEvent) {
      if (event.button) return;
      hand = { id: event.pointerId, x: event.clientX };
      canvas.setPointerCapture(event.pointerId);
    },
    pointermove(event: PointerEvent) {
      if (hand?.id !== event.pointerId || !shown) return;
      halt();
      const by = (360 * (event.clientX - hand.x)) / (0.9 * canvas.clientWidth);
      hand.x = event.clientX;
      show(Math.min(360, Math.max(0, params.crank + by)));
    },
    pointerup: () => void (hand = null),
    pointercancel: () => void (hand = null),
  };
  for (const [name, listener] of Object.entries(listeners))
    canvas.addEventListener(name, listener as EventListener);

  // A frame -------------------------------------------------------------------------

  let palette: { uPaper: RGB; uInk: RGB; uAccent: RGB; uDark: number } | null = null;
  const mix = (a: RGB, b: RGB, part: number): RGB => [
    a[0] + part * (b[0] - a[0]),
    a[1] + part * (b[1] - a[1]),
    a[2] + part * (b[2] - a[2]),
  ];
  const at = (values: Float64Array, step: number) => {
    const k = Math.min(values.length - 1, Math.floor(step));
    const next = values[(k + 1) % values.length];
    return values[k] + (step - k) * (next - values[k]);
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const t = readTokens(canvas, { uPaper: "--bg-raised", uInk: "--fg", uAccent: "--accent" });
      palette = { ...t, uDark: luminance(t.uPaper) < 0.2 ? 1 : 0 };
    },
    motion(reduced) {
      if (reduced && status.turning) {
        halt();
        show(360);
      }
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt }) {
      const { uPaper, uInk, uAccent, uDark } = palette!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!shown || !turn) return false;
      if (params.crank !== set) {
        // Somebody moved the slider.
        halt();
        set = params.crank;
      }
      if (status.turning) {
        if (wait > 0) {
          wait -= dt;
          if (wait <= 0 && params.crank >= 360) show(0);
        } else {
          show(Math.min(360, params.crank + (360 * dt) / TURNING));
          if (params.crank >= 360) wait = LOOKING;
        }
      }
      const { machine } = shown;
      const crank = (params.crank * Math.PI) / 180;
      const step = Math.min(STEPS - 1, (params.crank / 360) * STEPS);
      const arms = turn.arms.map((all) => at(all, step));
      const paper = at(turn.paper, step);
      const rest = restOf(machine);
      const joints = ([-1, 1] as const).map((side, k) => jointAt(machine, side, arms[k]));
      const rollers = ([-1, 1] as const).map((side, k) => rollerAt(machine, side, arms[k]));
      const k = Math.min(STEPS - 1, Math.floor(step));
      const [p, n] = [turn.pen[k], turn.pen[(k + 1) % STEPS]];
      const pen: Point = [p[0] + (step - k) * (n[0] - p[0]), p[1] + (step - k) * (n[1] - p[1])];
      const wood = (part: number) => mix(uPaper, uInk, part);
      const tints = uDark
        ? {
            base: wood(0.1),
            bed: wood(0.2),
            page: wood(0.05),
            metal: wood(0.42),
            bright: wood(0.8),
          }
        : {
            base: wood(0.02),
            bed: wood(0.2),
            page: [1.5, 1.5, 1.5] as RGB,
            metal: wood(0.45),
            bright: wood(0.72),
          };
      type Piece = [
        name: string,
        tint: RGB,
        x?: number,
        y?: number,
        turned?: number,
        height?: number,
      ];
      const pieces: Piece[] = [
        ["base", tints.base],
        ["slide", tints.metal, 0, paper],
        ["bed", tints.bed, 0, rest[1], 0, paper],
        ["paper", tints.page, 0, rest[1], 0, paper],
        ["lift", tints.metal, 0, 0, crank],
        ["left", uAccent, 0, 0, crank],
        ["right", tints.bright, 0, 0, crank],
        ["hub", tints.metal],
        ["shaft", tints.bright],
        ["handle", tints.metal, 0, 0, crank - 0.6],
        ["knob", uAccent, CRANK * Math.cos(crank - 0.6), CRANK * Math.sin(crank - 0.6)],
        // An arm that pushes its roller out turns against its side.
        ["leftArm", tints.metal, -machine.side, machine.up, -arms[0]],
        ["rightArm", tints.metal, machine.side, machine.up, arms[1]],
        ["bracket", tints.metal, machine.side, machine.up],
        ["pillar", tints.bright, machine.side + BRACKET, machine.up],
        ["wedge", tints.bed, 0, rest[1] - PAGE.height + 4 + paper],
        ["leftPost", tints.bright, -machine.side, machine.up],
        ["rightPost", tints.bright, machine.side, machine.up],
        ["roller", tints.bright, ...rollers[0], 0, 7],
        ["roller", tints.bright, ...rollers[1], 0, 12],
        ["roller", tints.bright, 0, slideOf(machine) + paper, 0, 0],
        ["leftPin", tints.bright, ...joints[0]],
        ["rightPin", tints.bright, ...joints[1]],
        ["pen", uAccent, ...pen],
      ];
      (["leftRod", "rightRod"] as const).forEach((name, side) => {
        const [x, y] = joints[side];
        pieces.push([name, tints.metal, x, y, Math.atan2(pen[1] - y, pen[0] - x)]);
      });

      program.use();
      const { wide, low, high } = shown;
      const middle = [0, rest[1] / 2, 0];
      const look = turned(YAW, PITCH);
      const reachOut = machine.side + machine.long * Math.sin(machine.splay) + 8;
      const corners = [
        ...[-wide, wide].flatMap((x) => [low, high].map((y) => [x, y, -6])),
        ...[-reachOut, reachOut].map((x) => [x, machine.up + machine.long * 0.8, 6]),
        [0, -machine.side - 8, 14],
        [0, 0, 32],
      ].map((corner) => {
        const from = corner.map((v, i) => v - middle[i]);
        return look.map((row) => row.reduce((sum, v, i) => sum + v * from[i], 0)) as [
          number,
          number,
          number,
        ];
      });
      const aspect = canvas.width / canvas.height;
      const label = Math.min(0.1, 40 / (canvas.clientHeight || 600));
      const shared = {
        uLook: columns(look),
        uSun: columns(SUN),
        uToSun: SUN[2],
        uView: framed(corners, { aspect, label, far: 4 }),
        uMiddle: middle,
        uReach: 0.72 * (high - low),
        uAspect: aspect,
        uPaper,
        uDark,
      };
      const put = (name: string, value: number | number[] | boolean | RGB) => {
        const location = program.uniforms[name];
        if (!location) return;
        if (Array.isArray(value) && value.length === 9) gl.uniformMatrix3fv(location, false, value);
        else setUniform(gl, location, value, () => 0);
      };
      for (const [name, value] of Object.entries(shared)) put(name, value);
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(body);
      const draw = (pieces: Piece[]) => {
        for (const [name, tint, x = 0, y = 0, turned = 0, height = 0] of pieces) {
          put("uTint", tint);
          put("uPlace", [Math.cos(turned), Math.sin(turned), x, y]);
          put("uHeight", height);
          gl.drawArrays(gl.TRIANGLES, solids[name].from, solids[name].count);
        }
      };
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, cast);
      gl.viewport(0, 0, MAP, MAP);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      put("uCast", true);
      put("uGround", false);
      draw(pieces);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, shade);
      put("uShade", { texture: shade } as never);
      put("uCast", false);
      put("uGround", true);
      draw([["ground", uPaper]]);
      put("uGround", false);
      draw(pieces);
      const reach = inked[Math.min(STEPS, Math.floor((params.crank / 360) * STEPS))];
      if (reach) {
        gl.bindVertexArray(ink);
        put("uTint", uAccent);
        put("uPlace", [1, 0, 0, rest[1]]);
        put("uHeight", paper);
        gl.drawArrays(gl.TRIANGLES, 0, reach);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
      return status.turning;
    },
  });

  return {
    make: () => void make(),
    saw,
    play,
    pause: halt,
    wake: () => surface?.wake(),
    // As they should be cut: the next saw will be off by itself.
    parts: () => works && sheet(works.machine, works.cams, status.word),
    destroy() {
      destroyed = true;
      desk.destroy();
      surface?.destroy();
      for (const [name, listener] of Object.entries(listeners))
        canvas.removeEventListener(name, listener as EventListener);
      ctx.dispose();
    },
  };
}
