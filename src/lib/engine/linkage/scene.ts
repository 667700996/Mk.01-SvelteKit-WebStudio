/**
 * Nine points on a sheet of paper, and a machine of four bars over them: what is looked for, what
 * has been found, which machine is on show, and who has the points in hand.
 */
import type { Point } from "../ground/planar";
import { paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { createAside, type Progress } from "./aside";
import { exhibitOf, type Shown } from "./exhibit";
import { unpack } from "./find";
import { REAL, STAGES, within } from "./judge";
import known from "./known.answers?url";
import { sheet } from "./parts";
import { createPicture } from "./picture";
import type { Play } from "./play";
import { type Arrived, bestOf, createSearch, type Found, type SearchStatus } from "./search";
import { dotOf } from "./stars";
import { createTurning } from "./turning";
import { GIVING, PLAIN } from "./work";

export { ALL_THREE } from "./exhibit";

export interface LinkageParams {
  points: Point[];
  /** Families are shown that get at least this far. */
  stage: number;
  /** Which of them, the most useful first. */
  pick: number;
  /** Which of its three machines, or all of them, or −1 for the best. */
  form: number;
  /** How far the machine has turned, in percent of a whole run. */
  turn: number;
}

export interface LinkageStatus extends Omit<SearchStatus, "phase"> {
  /** Somebody may have a point in hand, and then nothing that was found is true any more. */
  phase: SearchStatus["phase"] | "pulled";
  /** How many of the machines that were there still go along with the points. */
  along: number | null;
  shown: Shown | null;
  turning: boolean;
  /** It is looking for points nearby that a machine can be built for: how far it is with it. */
  giving: Progress | null;
  /** How far the points have moved for it, at most, in millimetres. Nothing if they have not. */
  gave: number | null;
  /** It looked, and came upon no such machine. */
  stays: boolean;
  /** The plain way to do the same, and how many of the families it has come upon. */
  plain: Progress | null;
}

export interface LinkageScene {
  find(): void;
  /** Somebody takes a point in hand, or lets it go. */
  hold(on: boolean): void;
  /** Shows where the paths go while somebody pulls at a point. */
  pull(): void;
  count(): void;
  /** Lets the points give way until a machine can be built for them, or stops doing so. */
  give(): void;
  /** Solves the same equations the plain way, or stops doing so. */
  plain(): void;
  /** Shows what the parameters ask for, of what has been found. */
  choose(): void;
  play(): void;
  pause(): void;
  wake(): void;
  parts(): string | null;
  project(at: Point): Point | null;
  spot(at: Point): Point | null;
  destroy(): void;
}

interface Events {
  onStatus(status: LinkageStatus): void;
  onStats(fps: number): void;
  /** The scene has changed the parameters by itself. */
  onChange(): void;
}

const FIRST: LinkageStatus = {
  phase: "finding",
  arrived: 0,
  known: [],
  own: false,
  counts: Array<number>(STAGES).fill(0),
  took: 0,
  along: null,
  shown: null,
  turning: false,
  giving: null,
  gave: null,
  stays: false,
  plain: null,
};
/** How warm the dots are where the answer was known before. In a count they start hot and cool down. */
const KNOWN_WARMTH = 0.35;
/** After so many counted machines of one kind, as a power of e, its dots have cooled down. */
const COOLING = 6;

const hire = () => new Worker(new URL("./linkage.worker.ts", import.meta.url), { type: "module" });
/** The answers for the points of one machine, from which all others are followed. */
const fetchKnown = async () => {
  const answer = await fetch(known);
  if (!answer.ok) throw new Error(answer.statusText);
  return unpack(await answer.arrayBuffer());
};
const copyOf = (points: readonly Point[]) => points.map(([x, y]): Point => [x, y]);
const pathsOf = (found: readonly Found[]) => found.map(({ path }) => path);

/** Dots on the paper, one for each answer, and in a count the lines from which to which it went. */
function createDots(picture: ReturnType<typeof createPicture>) {
  const tree: [Point, Point][] = [];
  const draw = () => picture.lines.tree(tree);
  return {
    draw,
    leap(some: readonly Arrived[], points: readonly Point[], counted: number | null) {
      const { size } = within(points);
      // A machine that was made up has no place among the points of this page.
      const first: Point = counted === null ? points[0] : [0, 0];
      const ways = some.map(({ z, from }): [Point | null, Point] => [
        from && dotOf(from, size, first),
        dotOf(z, size, first),
      ]);
      if (counted !== null) for (const [from, to] of ways) if (from) tree.push([from, to]);
      picture.leap(ways, counted === null ? KNOWN_WARMTH : Math.exp(-counted / COOLING));
    },
    clear() {
      tree.length = 0;
      draw();
      picture.clear();
    },
  };
}

export function createLinkageScene(
  canvas: HTMLCanvasElement,
  params: LinkageParams,
  events: Events,
): LinkageScene {
  let surface: Surface | null = null;
  const wake = () => surface?.wake();
  const picture = createPicture(canvas, wake);
  const dots = createDots(picture);
  const status = { ...FIRST };
  const report = (change: Partial<LinkageStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  // What is on show -----------------------------------------------------------------

  let play: Play | null = null;
  /** The family that is on show, whatever becomes of the list around it. */
  let chosen: Found | null = null;

  const clear = () => {
    play = chosen = null;
    picture.show(null, null);
    if (status.shown) report({ shown: null });
    wake();
  };
  const show = (next: Found) => {
    if (params.form < 0) {
      params.form = bestOf(next);
      events.onChange();
    }
    const before = next === chosen && play ? play.three : null;
    const exhibit = exhibitOf(next, params.points, params.form, before);
    chosen = next;
    play = exhibit.play;
    picture.show(play, exhibit.apart);
    report({ shown: exhibit.shown });
    wake();
  };
  const turning = createTurning(canvas, params, {
    able: () => !!play,
    reduced: () => !!surface?.reduced,
    moved() {
      events.onChange();
      wake();
    },
    turning(on) {
      report({ turning: on });
      wake();
    },
  });

  // Finding -------------------------------------------------------------------------

  /** The points that the machines at hand were found for. */
  let found: Point[] = [];
  const search = createSearch(hire, fetchKnown, {
    status(next) {
      if (next.phase !== status.phase && next.phase === "finding") dots.clear();
      report(next);
      if (next.phase === "counting") dots.draw();
      wake();
    },
    arrived(some) {
      const counted = status.phase === "counting" ? status.known.length : null;
      dots.leap(some, params.points, counted);
      wake();
    },
    found() {
      layInk();
      if (status.phase !== "ready") return;
      // Better a smaller question with an answer than one without.
      const most = status.counts.findLastIndex((count) => count > 0);
      if (params.stage > most && most >= REAL) params.stage = most;
      choose();
      if (!params.turn && chosen) turning.begin();
    },
  });
  const list = () => search.found.filter(({ stage }) => stage >= params.stage);
  const layInk = () => {
    picture.lines.others(pathsOf(search.found));
    picture.lines.asked(pathsOf(status.phase === "ready" ? list() : []));
    wake();
  };
  const choose = () => {
    leave();
    const all = list();
    layInk();
    if (!all.length) return clear();
    params.pick = ((params.pick % all.length) + all.length) % all.length;
    events.onChange();
    show(all[params.pick]);
  };
  /** Whatever was known is forgotten, but how far the points have moved by themselves to get here. */
  const reset = (gave: number | null = null) => {
    turning.halt();
    leave();
    aside.stop();
    dots.clear();
    clear();
    report({ stays: false, gave });
    found = copyOf(params.points);
    return found;
  };

  // Beside the search ---------------------------------------------------------------

  const aside = createAside(hire, {
    bent(paths) {
      picture.lines.others(paths);
      if (status.phase === "pulled") report({ along: paths.length });
      wake();
    },
    giving(progress, best) {
      if (best) picture.lines.met([best.path]);
      report({ giving: progress });
      wake();
    },
    gave(best) {
      // Whoever keeps the points somewhere else looks for them when this is told.
      if (best)
        Object.assign(params, { points: best.points, stage: Infinity, pick: 0, form: -1, turn: 0 });
      report({ giving: null, stays: !best, gave: best?.moved ?? null });
      picture.lines.met([]);
      if (best) search.find(reset(best.moved));
      else choose();
    },
    plain(progress, met) {
      picture.lines.met(pathsOf(met));
      report({ plain: progress });
      wake();
    },
    failed: () => leave(),
  });
  const leave = () => {
    if (!status.giving && !status.plain) return;
    aside.stop();
    picture.lines.met([]);
    report({ giving: null, plain: null });
    wake();
  };
  const pull = () => {
    turning.halt();
    leave();
    search.stop();
    dots.clear();
    if (chosen) clear();
    if (status.phase !== "pulled") {
      report({ phase: "pulled", along: null, counts: [...FIRST.counts] });
      picture.lines.asked([]);
    }
    if (found.length) aside.bend(search.found, found, copyOf(params.points));
  };

  // A frame -------------------------------------------------------------------------

  let palette: Palette;
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme: () => void (palette = paletteOf(canvas)),
    motion(reduced) {
      if (reduced) turning.calm();
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt, reduced }) {
      turning.step(dt);
      const { moved, going } = picture.draw({
        palette,
        points: params.points,
        turned: params.turn / 100,
        asked: list().length,
        searching: status.phase === "finding" || status.phase === "counting",
        dt,
        reduced,
      });
      if (moved) events.onChange();
      return turning.on || going;
    },
  });

  return {
    find: () => search.find(reset()),
    hold(on) {
      picture.hold(on);
      wake();
    },
    pull,
    choose,
    count: () => search.count(reset()),
    give() {
      if (status.giving) return choose();
      if (status.phase !== "ready") return;
      turning.halt();
      leave();
      clear();
      report({ giving: { tries: 0, of: GIVING, best: null, took: 0 }, stays: false });
      aside.give(found);
    },
    plain() {
      if (status.plain) return leave();
      if (status.phase !== "ready" || !search.found.length) return;
      report({ plain: { tries: 0, of: PLAIN, best: 0, took: 0 } });
      aside.plain(found, search.found);
    },
    play: turning.begin,
    pause: turning.halt,
    wake,
    parts: () => play && sheet(play.three[play.main].machine, play.forms[play.main], params.points),
    project: picture.project,
    spot: picture.spot,
    destroy() {
      search.stop();
      aside.destroy();
      surface?.destroy();
      turning.destroy();
      picture.dispose();
    },
  };
}
