/**
 * A sheet of paper on a table, a machine of brushed metal over it, and ink. The machine leaves a
 * trace: where its plate was at each of a hundred moments, one thin line each. They are straight,
 * and what they close in is a curve that nobody drew.
 */
import { rotateHue } from "../color";
import { createGL } from "../gl";
import { turned as seenFrom } from "../gl/shade";
import { createWorkshop, type Piece, prism, tintsOf } from "../gl/workshop";
import type { Point } from "../ground/planar";
import { block as plank, disc } from "../ground/shapes";
import type { Palette } from "../stage";
import { type Camera, cameraAt, project, spot } from "../view";
import { createAssembly } from "./assembly";
import { createPlaces } from "./beside";
import { createFollow } from "./follow";
import { createInk } from "./ink";
import { PAPER } from "./judge";
import { createLabels, PATCH } from "./labels";
import { poseOf } from "./machine";
import { coversOf, type Play, roomOf, stepAt, STOREY } from "./play";
import { ALL, POINTS } from "./points";
import { createStars } from "./stars";

/** From where it is seen: a little from the left, and from well above. */
const LOOK = seenFrom(-0.16, 1.02);
/** How far over the paper something is seen from where it is, for each millimetre of its height. */
const LEAN: Point = [LOOK[2][0] / LOOK[2][2], LOOK[2][1] / LOOK[2][2]];
/** Where the sun stands. */
const SUN = seenFrom(0.62, 0.9);
/** Room over the table that has to be in the picture, in millimetres. */
const HEADROOM = 20;
/** And a little air around it all, as a part of the picture. */
const MARGIN = 1.05;
/** How much of the table the sun's picture takes in, against what is seen of it. */
const SUNNY = 1.24;
/** Moments of a run that leave a trace. */
const MOMENTS = 110;
/** Millimetres between the lines that are printed on the paper. */
const PRINTED = 10;
/** Pixels of the page from a point to the middle of its number. */
const AWAY = 18;
/** How fast the camera and the numbers go to where they should be: so many times nearer in a second, as a power of e. */
const PACE = 7;
/** How much darker the dots get in a second, and how fast they go again. */
const [COMING, GOING] = [4, 2.5];
/** The dots and the others of a pair have a colour beside that of the page, so many degrees round. */
const BESIDE = 48;

type Path = { points: ArrayLike<number>; closed: boolean };
const around = (points: ArrayLike<number>): Path => ({ points, closed: true });

interface Moment {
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

const grid = () =>
  [0, 1].flatMap((k) => {
    const half = Math.floor(PAPER[k] / PRINTED);
    const far = PAPER[1 - k];
    return Array.from({ length: 2 * half + 1 }, (_, i): Path => {
      const at = (i - half) * PRINTED;
      return { points: k ? [-far, at, far, at] : [at, -far, at, far], closed: false };
    });
  });

const traceOf = ({ three, turns, beat, main }: Play) =>
  Array.from({ length: MOMENTS }, (_, i) => {
    const { joints, pen } = poseOf(three[main], turns, stepAt(beat, i / MOMENTS));
    return around([...joints[0], ...joints[1], ...pen]);
  });

/** Stands where all of this room is in the picture, and what stands on it. */
function cameraOn(
  canvas: HTMLCanvasElement,
  [left, low, right, high]: readonly number[],
  up: number,
) {
  const corners = [left, right].flatMap((x) =>
    [low, high].flatMap((y) => [0, up].map((z) => [x, y, z] as const)),
  );
  const camera = cameraAt(
    canvas,
    { look: LOOK, middle: [(left + right) / 2, (low + high) / 2, 0] },
    corners,
    { label: 40, most: 0.1, far: 5 },
  );
  camera.view[0] *= MARGIN;
  return camera;
}

/** `fresh` is called when something has come that makes the picture look better. */
export function createPicture(canvas: HTMLCanvasElement, fresh: () => void) {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const { gl } = ctx;
  const workshop = createWorkshop(ctx, SUN);
  const slab =
    ([wide, tall]: Point, low: number, high: number) =>
    (into: number[]) =>
      prism(into, [0, 0], plank(-wide, -tall, wide, tall), low, high);
  const fixed = workshop.block().cut({
    ground: slab([4000, 4000], -2, -1),
    paper: slab(PAPER, -1, 0),
    dot: (into) => prism(into, [0, 0], disc([0, 0], 1.7), 0, 0.15),
  });
  const assembly = createAssembly(workshop.block());
  const ink = createInk(ctx, PAPER);
  const stars = createStars(ctx, ALL + 32);
  const labels = createLabels(ctx, canvas, POINTS, fresh);
  const lines = {
    printed: ink.lines(),
    /** The paths of all families that can exist, and of those that are asked for. */
    others: ink.lines(),
    asked: ink.lines(),
    trace: ink.lines(),
    /** Joins every dot to the one that it came from. */
    tree: ink.lines(),
    /** Paths that somebody else has come upon as well. */
    met: ink.lines(),
    /** Where the pen would go if the machine were put together the other way. */
    apart: ink.lines(),
    path: ink.lines(),
  };
  lines.printed.fill(grid());

  const SHEET = [-PAPER[0], -PAPER[1], ...PAPER];
  let play: Play | null = null;
  const follow = createFollow(SHEET);
  const camera = (of = follow.room) =>
    cameraOn(canvas, of, HEADROOM + (play?.all ? 2 * STOREY : 0));
  /** How large a pixel of the page is in the middle of the picture. */
  const millimetres = ({ view }: Camera) => (2 * view[0]) / canvas.clientHeight;
  /** Seconds that were drawn so far: the sparks go by them. */
  let now = 0;
  /** How much of the dots is to be seen. */
  let there = 0;

  const places = createPlaces();
  /** Where the numbers of the points are now, and whether they are still on their way. */
  const arrange = (points: readonly Point[], near: Camera, part: number) =>
    places.at(
      points,
      AWAY * millimetres(near),
      part,
      [play, points, follow.wanted, canvas.clientHeight],
      () => {
        // As large as it will be once the camera has arrived.
        const millimetre = millimetres(camera(follow.wanted));
        return {
          away: AWAY * millimetre,
          size: PATCH * millimetre,
          lean: LEAN,
          covers: play ? coversOf(play) : [],
          path: play?.turns.pen ?? [],
        };
      },
    );

  /** Every kind of line with how it looks now, those on top last. */
  const inked = ({ palette: { uInk, uAccent, uDark }, turned, asked }: Moment, drawn: number) => {
    const other = rotateHue(uAccent, BESIDE);
    // The more there are, the fainter each of them.
    const quiet = Math.min(0.5, Math.max(0.12, 6 / Math.max(1, asked)));
    const trail = 3 * Math.ceil(MOMENTS * turned);
    return [
      [lines.printed, { tint: uAccent, width: 1, dark: uDark ? 0.07 : 0.1 }],
      [lines.tree, { tint: uAccent, to: other, width: 1, dark: 0.4 * there }],
      [lines.others, { tint: uInk, width: 1, dark: play ? 0.1 : 0.5 }],
      [lines.asked, { tint: uInk, width: 1, dark: play ? 0.55 * quiet : 0 }],
      [
        lines.trace,
        { tint: uAccent, to: other, free: true, width: 1, dark: uDark ? 0.42 : 0.3, count: trail },
      ],
      [lines.met, { tint: other, width: 1.3, dark: 0.6 }],
      [lines.apart, { tint: uAccent, width: 1.6, dark: 0.9, dash: 6 }],
      [lines.path, { tint: uAccent, width: 1.3, dark: 0.7 }],
      [lines.path, { tint: uAccent, width: 3.2, dark: 1, count: drawn }],
    ] as const;
  };

  return {
    lines: {
      others: (paths: readonly ArrayLike<number>[]) => lines.others.fill(paths.map(around)),
      asked: (paths: readonly ArrayLike<number>[]) => lines.asked.fill(paths.map(around)),
      met: (paths: readonly ArrayLike<number>[]) => lines.met.fill(paths.map(around)),
      tree: (ways: readonly (readonly [Point, Point])[]) =>
        lines.tree.fill(ways.map(([from, to]) => ({ points: [...from, ...to], closed: false }))),
    },
    show(next: Play | null, apart: Path | null) {
      play = next;
      follow.aim(next ? roomOf(next) : SHEET);
      lines.apart.fill(apart ? [apart] : []);
      lines.path.fill(next ? [{ points: next.turns.pen, closed: next.turns.closed }] : []);
      lines.trace.fill(next ? traceOf(next) : []);
      if (next) assembly.cut(next);
    },
    hold: follow.hold,
    /** Lets dots leap from where they come from to where they belong, one shortly after the other. */
    leap(ways: readonly (readonly [from: Point | null, to: Point])[], warm: number) {
      stars.add(
        ways.map(([from, to], i) => ({
          from: from ?? to,
          to,
          at: now + 0.03 * i,
          warm,
          size: 1,
        })),
      );
    },
    clear: () => stars.clear(),

    /** Draws it all. Returns whether the camera has moved, and whether there is more to come. */
    draw(moment: Moment) {
      const { palette, points, turned, searching, dt, reduced } = moment;
      // Without motion, every spark has arrived before it is seen.
      now += reduced ? 10 : dt;
      const part = reduced ? 1 : 1 - Math.exp(-PACE * dt);
      const moved = follow.step(part);
      there = reduced
        ? Number(searching)
        : Math.min(1, Math.max(0, there + (searching ? COMING : -GOING) * dt));

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...palette.uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const near = camera();
      const step = play ? stepAt(play.beat, turned) : 0;
      const { page } = tintsOf(palette);
      const pieces: Piece[] = [
        { solid: fixed.paper, tint: page },
        ...points.map(([x, y]): Piece => {
          return { solid: fixed.dot, tint: palette.uAccent, x, y, flat: true };
        }),
        ...(play ? assembly.pieces(play, palette, step) : []),
      ];
      const [left, low, right, high] = follow.room;
      const reach = (SUNNY * Math.hypot(right - left, high - low)) / 2;
      workshop.render(canvas, near, palette, { ground: fixed.ground, reach }, pieces);
      ink.draw(canvas, near, inked(moment, Math.round(step)));
      const { spots, going: settling } = arrange(points, near, part);
      labels.draw(near, palette, page, spots);
      stars.draw(canvas, near, {
        now,
        size: Math.max(0.9, 0.00145 * canvas.clientWidth),
        there,
        ink: rotateHue(palette.uAccent, BESIDE),
        accent: palette.uAccent,
        dark: palette.uDark,
      });
      const going = (searching && stars.going(now)) || there !== Number(searching);
      return { moved, going: moved || settling || going };
    },
    project: ([x, y]: Point) => project(camera(), canvas, [x, y, 0]),
    spot: (at: Point) => spot(camera(), canvas, at),
    dispose: () => ctx.dispose(),
  };
}
