/**
 * The machine on a table. The crank turns the three cams, the cams push the arms and the paper, and
 * the pen writes. Where the parts stand comes from turning the finished cams, not from the word.
 */
import { createDesk } from "../desk";
import { createGL } from "../gl";
import { turned } from "../gl/shade";
import { createWorkshop, type Piece, prism, type Solid, tintsOf } from "../gl/workshop";
import type { Point } from "../ground/planar";
import { block as plank, disc } from "../ground/shapes";
import { listen, paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { cameraAt } from "../view";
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
import { BRACKET, CRANK, HALF, PAGE, PEN, PIN, plates, SHAFT, sheet } from "./parts";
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

const YAW = Math.PI - 0.24;
const PITCH = 0.86;

export function createWriterScene(
  canvas: HTMLCanvasElement,
  params: WriterParams,
  events: { onStatus(status: WriterStatus): void; onStats(fps: number): void; onTurn(): void },
): WriterScene {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const { gl } = ctx;
  const workshop = createWorkshop(ctx);
  const [body, ink] = [workshop.block(), workshop.block()];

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
  let line: Solid | null = null;
  /** How far the ink reaches at each step, in points of its buffer. */
  let inked = new Uint32Array(1);

  const cutParts = (machine: Machine, cams: Works["cams"]) => {
    const round = (radius: number, low: number, high: number) => (into: number[]) =>
      prism(into, [0, 0], disc([0, 0], radius), low, high);
    const slab = (wide: number, tall: number, low: number, high: number) => (into: number[]) =>
      prism(into, [0, 0], plank(-wide, -tall, wide, tall), low, high);
    const far = 6 * machine.long;
    const flat = Object.entries(plates(machine, cams)).map(([name, { points, low, high }]) => {
      // Enough of the outline of a cam for the eye.
      const seen = points.length === TEETH ? points.filter((_, i) => i % 4 === 0) : points;
      const middle = seen.reduce(
        ([x, y], [u, v]): Point => [x + u / seen.length, y + v / seen.length],
        [0, 0] as Point,
      );
      // An arm has no point that sees all of its outline but its pivot.
      const from: Point = name.endsWith("Arm") ? [0, 0] : middle;
      return [name, (into: number[]) => prism(into, from, seen, low, high)] as const;
    });
    // As the slide goes out, its wedge gets under the one on the bed.
    const wedge = (into: number[]) => {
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
          for (const i of [0, 1, 2, 0, 2, 3]) into.push(...face[i], ...normals[f]);
        });
      }
    };
    solids = body.cut({
      ground: slab(far, far, -7, -6),
      ...Object.fromEntries(flat),
      paper: slab(PAGE.width, PAGE.height, 4, 4.4),
      wedge,
      roller: round(machine.roller, 0, 3),
      shaft: round(SHAFT, -6, 24),
      knob: round(3, 21, 31),
      leftPost: round(PIN, -6, 6.2),
      rightPost: round(PIN, 15.4, 20.8),
      pillar: round(PIN, -6, 20.8),
      leftPin: round(PIN, 3.6, 9.4),
      rightPin: round(PIN, 9.6, 18.4),
      pen(into) {
        round(PEN, 6.4, 27)(into);
        round(0.8, 4.4 + RISE, 6.4)(into);
      },
      hub: round(HALF, 15, 15.6),
    });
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
    ({ line } = ink.cut({ line: (into) => block.forEach((value) => into.push(value)) }));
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
  const unlisten = listen(canvas, {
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
  });

  // A frame -------------------------------------------------------------------------

  let palette: Palette;
  const at = (values: Float64Array, step: number) => {
    const k = Math.min(values.length - 1, Math.floor(step));
    const next = values[(k + 1) % values.length];
    return values[k] + (step - k) * (next - values[k]);
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = paletteOf(canvas);
    },
    motion(reduced) {
      if (reduced && status.turning) {
        halt();
        show(360);
      }
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt }) {
      const { uPaper, uAccent } = palette;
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
      const tints = tintsOf(palette);
      type Part = [name: string, tint: Piece["tint"], ...place: number[]];
      const parts: Part[] = [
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
        parts.push([name, tints.metal, x, y, Math.atan2(pen[1] - y, pen[0] - x)]);
      });

      const pieces = parts.map(
        ([name, tint, x, y, turned, height]): Piece => ({
          solid: solids[name],
          tint,
          x,
          y,
          turned,
          height,
        }),
      );
      const reach = inked[Math.min(STEPS, Math.floor((params.crank / 360) * STEPS))];
      if (reach && line)
        pieces.push({
          solid: { ...line, count: reach },
          tint: uAccent,
          y: rest[1],
          height: paper,
          flat: true,
        });

      const { wide, low, high } = shown;
      const reachOut = machine.side + machine.long * Math.sin(machine.splay) + 8;
      const camera = cameraAt(
        canvas,
        { look: turned(YAW, PITCH), middle: [0, rest[1] / 2, 0] },
        [
          ...[-wide, wide].flatMap((x) => [low, high].map((y) => [x, y, -6] as const)),
          ...[-reachOut, reachOut].map((x) => [x, machine.up + machine.long * 0.8, 6] as const),
          [0, -machine.side - 8, 14],
          [0, 0, 32],
        ],
        { label: 40, most: 0.1, far: 4 },
      );
      const scene = { ground: solids.ground, reach: 0.72 * (high - low) };
      workshop.render(canvas, camera, palette, scene, pieces);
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
      unlisten();
      ctx.dispose();
    },
  };
}
