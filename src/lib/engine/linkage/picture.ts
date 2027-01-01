/**
 * What there is to see: a sheet of paper on a table, a machine of brushed metal over it, and ink.
 *
 * As the machine turns, it leaves a trace: where its plate was at each of a hundred moments, as one thin
 * line each, like a photograph that is exposed again and again. The lines are straight, and what they
 * close in is a curve that nobody drew.
 */
import { type RGB, rotateHue } from "../color";
import { createGL } from "../gl";
import { turned as seenFrom } from "../gl/shade";
import {
  createWorkshop,
  frame,
  type Mist,
  type Piece,
  prism,
  type Solid,
  tintsOf,
} from "../gl/workshop";
import type { Point } from "../ground/planar";
import { bar, block as plank, disc, skin } from "../ground/shapes";
import type { Palette } from "../stage";
import { type Camera, cameraAt, project, spot } from "../view";
import { HALF, PEN, PIN } from "./build";
import { createInk } from "./ink";
import type { Form } from "./judge";
import { type Kind, lengthsOf, poseOf, type Run, type Three } from "./machine";
import { armOf, cornersOf, floorAt, middleOf, THICK, windowOf } from "./parts";
import { ALL } from "./points";
import { createStars } from "./stars";

/** Half the width and height of the paper in millimetres, and of where points may be put. */
const PAPER: Point = [120, 80];
export const ROOM: Point = [108, 68];

const YAW = -0.16;
const PITCH = 1.02;
/** A machine that cannot be built may reach this much farther than the paper, and is lost in the mist then. */
const AROUND = 2.1;
/** Moments of a run that leave a trace. */
const MOMENTS = 110;
/** Millimetres between the lines that are printed on the paper. */
const PRINTED = 10;
/** How high the next machine stands where all three are on show. */
const STOREY = 15;

/** What is on show, with all that is needed to draw it. */
export interface Play {
  turns: Run;
  three: readonly [Three, Three, Three];
  forms: readonly Form[];
  /** How far along the run each step is, from 0 to 1. */
  beat: Float64Array;
  /** The one of the three that is on show, or the first of them if all are. */
  main: number;
  all: boolean;
}
type Path = { points: ArrayLike<number>; closed: boolean };
const around = (points: ArrayLike<number>): Path => ({ points, closed: true });

/** Even steps of the crank where there is one, and even steps of the run where not. */
export function beatOf(turns: Run, { by }: Three, kind: Kind): Float64Array {
  const steps = turns.pen.length / 2;
  const angles = [turns[by[0]], turns[by[2]]] as Float64Array[];
  const wound = (angle: Float64Array) => Math.abs(angle[steps - 1]);
  const crank = angles[wound(angles[0]) > wound(angles[1]) ? 0 : 1];
  const beat = new Float64Array(steps + 1);
  for (let i = 1; i <= steps; i++)
    beat[i] =
      beat[i - 1] + (kind === "rockers" || i === steps ? 1 : Math.abs(crank[i] - crank[i - 1]));
  if (kind !== "rockers") beat[steps] = beat[steps - 1] + (beat[steps - 1] - beat[steps - 2]);
  return beat.map((v) => v / beat[steps]);
}

/** The step of the run at a share of it. */
export function stepAt(beat: Float64Array, share: number) {
  let [low, high] = [0, beat.length - 1];
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (beat[middle] <= share) low = middle;
    else high = middle;
  }
  return low + Math.min(1, (share - beat[low]) / (beat[high] - beat[low] || 1));
}

/** Everywhere that these machines get to in a whole run: left, low, right, high. And is that all of it? */
function roomOf({ three, turns, forms, main, all }: Play): { room: number[]; whole: boolean } {
  const room = [-PAPER[0], -PAPER[1], ...PAPER];
  const steps = turns.pen.length / 2;
  three.forEach((one, k) => {
    if (!all && k !== main) return;
    for (let look = 0; look < 60; look++) {
      const { joints, pen } = poseOf(one, turns, (look * (steps - 1)) / 60);
      for (const at of [...joints, ...one.machine.pivots, pen])
        at.forEach((v, i) => {
          room[i] = Math.min(room[i], v - 1.5 * HALF);
          room[i + 2] = Math.max(room[i + 2], v + 1.5 * HALF);
        });
    }
  });
  if (!all && forms[main].built) return { room, whole: true };
  const held = room.map((v, i) => {
    const most = AROUND * PAPER[i % 2];
    return Math.min(most, Math.max(-most, v));
  });
  return { room: held, whole: held.every((v, i) => v === room[i]) };
}

/**
 * Where a family has its dot: at the end of the first arm of its simplest machine, as a number in the
 * plane. Most families have numbers that no machine on a table could have, and some very large ones.
 * So it is all drawn together towards the edge of the paper, and nothing gets past that.
 */
export function dotOf(z: ArrayLike<number>, size: number, [x, y]: Point): Point {
  const [u, v] = [(x + size * z[0]) / PAPER[0], (y + size * z[1]) / PAPER[1]];
  const far = Math.hypot(u, v);
  const near = far ? (0.94 * Math.tanh(0.9 * far)) / far : 0;
  return [PAPER[0] * near * u, PAPER[1] * near * v];
}

/** What is different from one picture to the next. */
export interface Moment {
  palette: Palette;
  points: readonly Point[];
  /** How far the machine has turned, from 0 to 1. */
  turned: number;
  /** How many families the lines stand for that are asked for. */
  asked: number;
  /** Whether there are dots to be seen, since the search is not through yet. */
  searching: boolean;
  /** Seconds since the last picture. */
  dt: number;
  reduced: boolean;
}

export function createPicture(canvas: HTMLCanvasElement) {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const { gl } = ctx;
  const workshop = createWorkshop(ctx, seenFrom(0.62, 0.9));
  const [still, body] = [workshop.block(), workshop.block()];
  const slab =
    ([wide, tall]: Point, low: number, high: number) =>
    (into: number[]) =>
      prism(into, [0, 0], plank(-wide, -tall, wide, tall), low, high);
  const fixed = still.cut({
    ground: slab([4000, 4000], -2, -1),
    paper: slab(PAPER, -1, 0),
    dot: (into) => prism(into, [0, 0], disc([0, 0], 1.7), 0, 0.15),
  });
  const ink = createInk(ctx, PAPER);
  const stars = createStars(ctx, ALL + 32);
  const lines = {
    printed: ink.lines(),
    /** The paths of all families that can exist, and of those that are asked for. */
    others: ink.lines(),
    asked: ink.lines(),
    /** Where the plate was. */
    trace: ink.lines(),
    /** Joins every dot to the one that it came from. */
    tree: ink.lines(),
    /** Paths that somebody else has come upon as well. */
    met: ink.lines(),
    /** Where the pen would go if the machine were put together the other way. */
    apart: ink.lines(),
    path: ink.lines(),
  };
  const rule = (k: number) =>
    Array.from({ length: 2 * Math.floor(PAPER[k] / PRINTED) + 1 }, (_, i) => {
      const at = (i - Math.floor(PAPER[k] / PRINTED)) * PRINTED;
      const far = PAPER[1 - k];
      return { points: k ? [-far, at, far, at] : [at, -far, at, far], closed: false };
    });
  lines.printed.fill([...rule(0), ...rule(1)]);

  let play: Play | null = null;
  let solids: Record<string, Solid> = {};
  /** The machines that the parts were cut for. */
  let cut: Play["three"] | null = null;

  const cutParts = ({ three, forms }: Play) => {
    const parts: Record<string, (into: number[]) => void> = {};
    three.forEach(({ machine }, k) => {
      const { left, right } = lengthsOf(machine);
      const [first, plate, second] = forms[k].floors.map(floorAt);
      const round = (radius: number, low: number, high: number) => (into: number[]) =>
        prism(into, [0, 0], disc([0, 0], radius), low, high, Math.min(0.5, (high - low) / 3));
      const arm = (long: number, low: number) => (into: number[]) =>
        prism(into, [long / 2, 0], armOf(long), low, low + THICK, 0.6);
      const pin = (a: number, b: number) =>
        round(PIN, Math.min(a, b) - 0.8, Math.max(a, b) + THICK + 0.8);
      const corners = cornersOf(machine);
      const window = windowOf(corners);
      Object.assign(parts, {
        [`first${k}`]: arm(left, first),
        [`second${k}`]: arm(right, second),
        [`plate${k}`]: (into: number[]) => {
          const from = [middleOf(corners), skin(corners, HALF)] as const;
          if (window.length) frame(into, ...from, window, plate, plate + THICK, 0.6);
          else prism(into, ...from, plate, plate + THICK, 0.6);
        },
        [`firstPost${k}`]: round(PIN, 0, first + THICK + 0.8),
        [`secondPost${k}`]: round(PIN, 0, second + THICK + 0.8),
        [`firstPin${k}`]: pin(first, plate),
        [`secondPin${k}`]: pin(second, plate),
        [`hub${k}`]: round(1.5 * HALF, 0, 1.6),
        [`pen${k}`]: (into: number[]) => {
          round(PEN, 2.2, plate + THICK + 0.8)(into);
          round(0.7, 0.2, 2.2)(into);
        },
      });
    });
    solids = body.cut(parts);
    cut = three;
  };

  const trace = ({ three, turns, beat, main }: Play) => {
    lines.trace.fill(
      Array.from({ length: MOMENTS }, (_, i) => {
        const { joints, pen } = poseOf(three[main], turns, stepAt(beat, i / MOMENTS));
        return { points: [...joints[0], ...joints[1], ...pen], closed: true };
      }),
    );
  };

  /** The parts of one machine where they are now, on top of how many others. */
  const piecesOf = (palette: Palette, k: number, step: number, above: number) => {
    const { three, turns, forms, main } = play!;
    const tints = tintsOf(palette);
    const { uAccent } = palette;
    const pose = poseOf(three[k], turns, step);
    const { machine } = three[k];
    const [a, b] = machine.pivots;
    const [c, d] = pose.joints;
    const way = (from: Point, to: Point) => Math.atan2(to[1] - from[1], to[0] - from[0]);
    const rest = way(...machine.joints);
    const { left, right } = lengthsOf(machine);
    const { kind } = forms[k];
    const first = k === main;
    const steel = first ? tints.steel : tints.bed;
    const arm = (long: number, other: number) =>
      first && kind !== "rockers" && (kind === "two cranks" || long < other) ? uAccent : steel;
    const part = (
      name: string,
      tint: RGB,
      [x, y]: Point,
      turned: number | null = null,
      height = above,
    ): Piece => ({
      solid: solids[`${name}${k}`],
      tint,
      x,
      y,
      turned: turned ?? 0,
      height,
      grain: turned === null ? "round" : "along",
    });
    return [
      part("first", arm(left, right), a, way(a, c)),
      part("second", arm(right, left), b, way(b, d)),
      part("plate", steel, c, way(c, d) - rest),
      part("firstPost", tints.metal, a, null, 0),
      part("secondPost", tints.metal, b, null, 0),
      part("hub", tints.metal, a, null, 0),
      part("hub", tints.metal, b, null, 0),
      part("firstPin", tints.metal, c),
      part("secondPin", tints.metal, d),
      part("pen", uAccent, pose.pen, null, 0),
    ];
  };

  const sheet = { room: [-PAPER[0], -PAPER[1], ...PAPER], whole: true };
  /** What has to be in the picture, and what is. It follows from one machine to the next. */
  let space = sheet;
  let { room } = sheet;
  /** Where the mist begins, and how far it goes, as a part of the picture. */
  let clear = 1;
  const cameraOn = ([left, low, right, high]: number[]): Camera => {
    const up = play?.all ? 2 * STOREY + 20 : 20;
    const corners = [left, right].flatMap((x) =>
      [low, high].flatMap((y) => [0, up].map((z) => [x, y, z] as const)),
    );
    const camera = cameraAt(
      canvas,
      { look: seenFrom(YAW, PITCH), middle: [(left + right) / 2, (low + high) / 2, 0] },
      corners,
      { label: 40, most: 0.1, far: 5 },
    );
    // A little air around it.
    camera.view[0] *= 1.05;
    return camera;
  };

  /** Seconds that were drawn so far: the sparks go by them. */
  let now = 0;
  /** How much of the dots is to be seen. */
  let there = 0;

  return {
    lines: {
      others: (paths: readonly ArrayLike<number>[]) => lines.others.fill(paths.map(around)),
      asked: (paths: readonly ArrayLike<number>[]) => lines.asked.fill(paths.map(around)),
      met: (paths: readonly ArrayLike<number>[]) => lines.met.fill(paths.map(around)),
      tree: (ways: readonly (readonly [Point, Point])[]) =>
        lines.tree.fill(ways.map(([from, to]) => ({ points: [...from, ...to], closed: false }))),
    },
    /** Puts a machine over the paper, or takes it away. */
    show(next: Play | null, apart: Path | null) {
      play = next;
      space = next ? roomOf(next) : sheet;
      lines.apart.fill(apart ? [apart] : []);
      if (!next) {
        lines.path.fill([]);
        return lines.trace.fill([]);
      }
      if (next.three !== cut) cutParts(next);
      lines.path.fill([{ points: next.turns.pen, closed: next.turns.closed }]);
      trace(next);
    },
    /** Lets dots leap from where they come from to where they belong, one shortly after the other. */
    leap(ways: readonly (readonly [from: Point | null, to: Point])[], warm: number, at = now) {
      stars.add(
        ways.map(([from, to], i) => ({
          from: from ?? to,
          to,
          at: at + 0.03 * i,
          warm,
          size: 1,
        })),
      );
    },
    clear: () => stars.clear(),

    /** Draws it all. Returns whether the camera has moved, and whether there is more to come. */
    draw({ palette, points, turned, asked, searching, dt, reduced }: Moment) {
      const { uPaper, uInk, uAccent, uDark } = palette;
      // Without motion, every spark has arrived before it is seen.
      now += reduced ? 10 : dt;
      const { room: wanted, whole } = space;
      const part = reduced ? 1 : 1 - Math.exp(-7 * dt);
      const before = room;
      room = room.map((v, i) =>
        Math.abs(wanted[i] - v) < 0.1 ? wanted[i] : v + part * (wanted[i] - v),
      );
      there = reduced
        ? Number(searching)
        : Math.min(1, Math.max(0, there + (searching ? 4 : -2.5) * dt));
      const moved = room.some((v, i) => v !== before[i]);
      const sight = whole ? 1 : 0.55;
      clear = reduced || Math.abs(sight - clear) < 0.01 ? sight : clear + part * (sight - clear);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const camera = cameraOn(room);
      const pieces: Piece[] = [
        { solid: fixed.paper, tint: tintsOf(palette).page },
        ...points.map(([x, y]): Piece => ({ solid: fixed.dot, tint: uAccent, x, y, flat: true })),
      ];
      let drawn = 0;
      if (play) {
        const step = stepAt(play.beat, turned);
        drawn = Math.round(step);
        const all = play.all ? [0, 1, 2] : [play.main];
        all.forEach((k, i) => pieces.push(...piecesOf(palette, k, step, STOREY * i)));
      }
      const [left, low, right, high] = room;
      const reach = Math.hypot(right - left, high - low) / 2;
      const mist: Mist = [(left + right) / 2, (low + high) / 2, clear * reach, 1.9 * clear * reach];
      workshop.render(
        canvas,
        camera,
        palette,
        { ground: fixed.ground, reach: 1.24 * reach, mist },
        pieces,
      );
      const other = rotateHue(uAccent, 48);
      const dim = play ? 0.55 : 1;
      const quiet = Math.min(0.5, Math.max(0.12, 6 / Math.max(1, asked)));
      ink.draw(canvas, camera, mist, [
        [lines.printed, { tint: uAccent, width: 1, dark: uDark ? 0.07 : 0.1 }],
        [lines.tree, { tint: uAccent, to: other, width: 1, dark: 0.4 * there }],
        [lines.others, { tint: uInk, width: 1, dark: play ? 0.1 : 0.5 }],
        [lines.asked, { tint: uInk, width: 1, dark: play ? dim * quiet : 0 }],
        [
          lines.trace,
          {
            tint: uAccent,
            to: other,
            free: true,
            width: 1,
            dark: uDark ? 0.42 : 0.3,
            count: 3 * Math.ceil(MOMENTS * turned),
          },
        ],
        [lines.met, { tint: other, width: 1.3, dark: 0.6 }],
        [lines.apart, { tint: uAccent, width: 1.6, dark: 0.9, dash: 6 }],
        [lines.path, { tint: uAccent, width: 1.3, dark: 0.7 }],
        [lines.path, { tint: uAccent, width: 3.2, dark: 1, count: drawn }],
      ]);
      stars.draw(canvas, camera, {
        now,
        size: Math.max(0.9, 0.00145 * canvas.clientWidth),
        there,
        ink: other,
        accent: uAccent,
        dark: uDark,
      });
      const going = (searching && stars.going(now)) || there !== Number(searching);
      return { moved, going: moved || going };
    },
    project: ([x, y]: Point) => project(cameraOn(room), canvas, [x, y, 0]),
    spot: (at: Point) => spot(cameraOn(room), canvas, at),
    dispose: () => ctx.dispose(),
  };
}
