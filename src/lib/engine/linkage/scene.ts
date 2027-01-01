/**
 * Nine points on a sheet of paper, and a machine of four bars that stands over them. This file knows what
 * is going on: what is being looked for, what has been found, which machine is on show, and who has the
 * points in hand. What it all looks like is in picture.ts.
 */
import { createDesk } from "../desk";
import type { Point } from "../ground/planar";
import { listen, paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { Answers } from "./count";
import { markOf } from "./cognates";
import { unpack } from "./find";
import { type Form, machineOf, REAL, within } from "./judge";
import known from "./known.answers?url";
import { assembled, run, threeOf } from "./machine";
import { sheet } from "./parts";
import { beatOf, createPicture, dotOf, type Play } from "./picture";
import { bestOf, createSearch, type Found, type SearchStatus } from "./search";
import { visits } from "./verdict";
import { GIVING, linker, type LinkJob, type LinkNews, PLAIN } from "./work";

export { ROOM } from "./picture";
/** All three machines of a family at once. */
export const ALL_THREE = 3;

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

/** What there is to say of the machine on show. */
export interface Shown {
  stage: number;
  /** How far the pen stays away from the points at most, in millimetres. */
  off: number;
  /** The points that it only reaches when it is put together the other way, by their number. */
  misses: number[];
  forms: readonly Form[];
  /** Which of them is on show, or the first to look at where all are. */
  main: number;
}
export interface LinkageStatus extends Omit<SearchStatus, "phase"> {
  /** Somebody may have a point in hand, and then nothing that was found is true any more. */
  phase: SearchStatus["phase"] | "pulled";
  /** How many of the machines that were there still go along with the points. */
  along: number | null;
  shown: Shown | null;
  turning: boolean;
  /** It is looking for points nearby that have a machine with a crank: how far it is with it. */
  giving: Progress | null;
  /** How far the points have moved for it, at most, in millimetres. Nothing if they have not. */
  gave: number | null;
  /** It looked, and came upon no such machine. */
  stays: boolean;
  /** The plain way to do the same, and how many of the families it has come upon. */
  plain: Progress | null;
}
interface Progress {
  tries: number;
  of: number;
  /** How far the best points are from these, or how many families were met. */
  best: number | null;
}

export interface LinkageScene {
  /** Finds the machines for the points as they are now. */
  find(): void;
  /** Shows where the paths go while somebody pulls at a point. */
  pull(): void;
  /** Counts all machines from nothing. */
  count(): void;
  /** Lets the points give way until a motor can drive a machine for them, or stops doing so. */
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

/** Seconds for one run. */
const RUNNING = 9;

export function createLinkageScene(
  canvas: HTMLCanvasElement,
  params: LinkageParams,
  events: {
    onStatus(status: LinkageStatus): void;
    onStats(fps: number): void;
    /** The scene has changed the parameters by itself. */
    onChange(): void;
  },
): LinkageScene {
  const picture = createPicture(canvas);
  let surface: Surface | null = null;
  const status: LinkageStatus = {
    phase: "finding",
    arrived: 0,
    known: [],
    own: false,
    counts: [0, 0, 0, 0, 0],
    cranks: 0,
    took: 0,
    along: null,
    shown: null,
    turning: false,
    giving: null,
    gave: null,
    stays: false,
    plain: null,
  };
  const report = (change: Partial<LinkageStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  // What is on show -----------------------------------------------------------------

  let play: Play | null = null;
  /** The family that is on show, whatever becomes of the list around it. */
  let chosen: Found | null = null;
  let three: Play["three"] | null = null;

  /** Puts a machine over the paper, as it was found for these points. */
  const show = (next: Found | null) => {
    if (next !== chosen) three = null;
    chosen = next;
    if (!next) {
      play = null;
      picture.show(null, null);
      if (status.shown) report({ shown: null });
      return surface?.wake();
    }
    const { points } = params;
    const { size } = within(points);
    const machine = machineOf(next.z, points, size);
    const turns = run(machine, size);
    three ??= threeOf(machine);
    if (params.form < 0) {
      params.form = bestOf(next);
      events.onChange();
    }
    const all = params.form === ALL_THREE;
    const main = all ? bestOf(next) : params.form;
    const beat = beatOf(turns, three[main], next.forms[main].kind);
    play = { turns, three, forms: next.forms, beat, main, all };
    const misses = visits(machine, turns, points, size).at.flatMap((at, i) =>
      at.length ? [] : [i],
    );
    // The same parts, put together so that the pen is where it did not come.
    const other = misses.length ? run(assembled(machine, points[misses[0]]), size) : null;
    picture.show(play, other && { points: other.pen, closed: other.closed });
    const { stage, off, forms } = next;
    report({ shown: { stage, off, misses, forms, main } });
    surface?.wake();
  };

  // Finding -------------------------------------------------------------------------

  const hire = () =>
    new Worker(new URL("./linkage.worker.ts", import.meta.url), { type: "module" });
  /** Which dot every dot of a count came from. */
  const tree: [Point, Point][] = [];
  const search = createSearch(
    hire,
    async () => {
      const answer = await fetch(known);
      if (!answer.ok) throw new Error(answer.statusText);
      return unpack(await answer.arrayBuffer());
    },
    {
      status: (found) => {
        const before = status.phase;
        if (found.phase !== before && found.phase === "finding") clear();
        report(found);
        if (found.phase === "counting") picture.lines.tree(tree);
        surface?.wake();
      },
      arrived(some) {
        const counting = status.phase === "counting";
        const { size } = within(params.points);
        // A machine that was made up has no place among the points of this page.
        const first: Point = counting ? [0, 0] : params.points[0];
        const ways = some.map(({ z, from }): [Point | null, Point] => [
          from && dotOf(from, size, first),
          dotOf(z, size, first),
        ]);
        if (counting) for (const [from, to] of ways) if (from) tree.push([from, to]);
        picture.leap(ways, counting ? Math.exp(-status.known.length / 6) : 0.35);
        surface?.wake();
      },
      found() {
        layInk();
        if (status.phase !== "ready") return;
        // Better a smaller question with an answer than one without.
        const most = status.counts.findLastIndex((count) => count > 0);
        if (params.stage > most && most >= REAL) params.stage = most;
        choose();
        if (!params.turn && chosen) begin();
      },
    },
  );
  const clear = () => {
    tree.length = 0;
    picture.lines.tree(tree);
    picture.clear();
  };
  const list = () => search.found.filter(({ stage }) => stage >= params.stage);
  const layInk = () => {
    const paths = (from: readonly Found[]) => from.map(({ path }) => path);
    picture.lines.others(paths(search.found));
    picture.lines.asked(paths(status.phase === "ready" ? list() : []));
    surface?.wake();
  };
  const choose = () => {
    leave();
    const all = list();
    layInk();
    if (!all.length) return show(null);
    params.pick = ((params.pick % all.length) + all.length) % all.length;
    events.onChange();
    show(all[params.pick]);
  };

  // What one worker does beside the search --------------------------------------------

  /** The points that the machines at hand were found for. */
  let found: Point[] = [];
  let busy = false;
  let again = false;
  /** The families that exist, so that one which is come upon again can be told from the others. */
  let met: { all: Answers; seen: Set<number> } | null = null;
  const desk = createDesk<LinkJob, LinkNews>(
    hire,
    async () => linker,
    {
      news(news) {
        if (news.type === "bent") {
          const paths = news.paths.filter((path) => path !== null);
          picture.lines.others(paths);
          if (status.phase === "pulled") report({ along: paths.length });
        } else if (news.type === "given" && status.giving) {
          const { given, tries } = news;
          if (given) picture.lines.met([given.path]);
          if (tries < GIVING) report({ giving: { tries, of: GIVING, best: given?.moved ?? null } });
          else yielded(given);
        } else if (news.type === "plain" && met) {
          for (const z of news.machines) {
            const at = met.all.find(markOf(z));
            if (at >= 0) met.seen.add(at);
          }
          picture.lines.met([...met.seen].map((at) => search.found[at].path));
          report({ plain: { tries: news.tries, of: PLAIN, best: met.seen.size } });
        }
        surface?.wake();
      },
      done() {
        busy = false;
        if (again) pull();
      },
      failed() {
        busy = false;
        leave();
      },
    },
    true,
  );
  const yielded = (given: Extract<LinkNews, { type: "given" }>["given"]) => {
    // Whoever keeps the points somewhere else looks for them when this is told.
    if (given)
      Object.assign(params, { points: given.points, stage: Infinity, pick: 0, form: -1, turn: 0 });
    report({ giving: null, stays: !given, gave: given?.moved ?? null });
    picture.lines.met([]);
    if (given) find();
    else choose();
  };
  /** Gives up whatever the worker was asked for beside the search. */
  const leave = () => {
    if (status.giving || status.plain) {
      desk.stop();
      busy = false;
      picture.lines.met([]);
      report({ giving: null, plain: null });
    }
    met = null;
  };
  function pull() {
    halt();
    leave();
    search.stop();
    clear();
    if (chosen) show(null);
    if (status.phase !== "pulled") {
      report({ phase: "pulled", along: null, counts: status.counts.map(() => 0), cranks: 0 });
      picture.lines.asked([]);
    }
    again = busy;
    if (busy || !found.length) return;
    busy = true;
    desk.start({
      type: "bend",
      machines: search.found.map(({ z }) => z),
      from: found,
      to: params.points.map(([x, y]): Point => [x, y]),
    });
  }
  const reset = () => {
    halt();
    leave();
    desk.stop();
    busy = again = false;
    clear();
    show(null);
    if (status.stays) report({ stays: false });
    found = params.points.map(([x, y]): Point => [x, y]);
    return found;
  };
  const find = () => search.find(reset());

  // Turning -------------------------------------------------------------------------

  /** Where the machine was last put from in here. Anything else is somebody's hand. */
  let set = params.turn;
  let wait = 0;
  const put = (turn: number) => {
    params.turn = set = turn;
    events.onChange();
    surface?.wake();
  };
  function halt() {
    if (status.turning) report({ turning: false });
  }
  function begin() {
    if (!play || status.turning) return;
    // Without motion the path is there, and the machine stands at its end.
    if (surface?.reduced) return put(params.turn >= 100 ? 0 : 100);
    if (params.turn >= 100) put(0);
    wait = 0.4;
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
      if (hand?.id !== event.pointerId || !play) return;
      halt();
      const by = (100 * (event.clientX - hand.x)) / (0.9 * canvas.clientWidth);
      hand.x = event.clientX;
      put(Math.min(100, Math.max(0, params.turn + by)));
    },
    pointerup: () => void (hand = null),
    pointercancel: () => void (hand = null),
  });

  // A frame -------------------------------------------------------------------------

  let palette: Palette;
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = paletteOf(canvas);
    },
    motion(reduced) {
      if (reduced && status.turning) {
        halt();
        put(100);
      }
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt, reduced }) {
      if (params.turn !== set) {
        // Somebody moved the slider.
        halt();
        set = params.turn;
      }
      if (status.turning) {
        if (wait > 0) wait -= dt;
        else put(Math.min(100, params.turn + (100 * dt) / RUNNING));
        if (params.turn >= 100) halt();
      }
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
      return status.turning || going;
    },
  });

  return {
    find,
    pull,
    choose,
    count() {
      const points = reset();
      search.count(points);
    },
    give() {
      if (status.giving) return choose();
      if (status.phase !== "ready") return;
      halt();
      leave();
      show(null);
      report({ giving: { tries: 0, of: GIVING, best: null }, stays: false });
      desk.start({ type: "give", points: found });
    },
    plain() {
      if (status.plain) return leave();
      if (status.phase !== "ready" || !search.found.length) return;
      leave();
      const all = new Answers();
      for (const { z } of search.found) all.put(z);
      met = { all, seen: new Set() };
      report({ plain: { tries: 0, of: PLAIN, best: 0 } });
      desk.start({ type: "plain", points: found });
    },
    play: begin,
    pause: halt,
    wake: () => surface?.wake(),
    parts() {
      if (!play) return null;
      const { three, forms, main } = play;
      return sheet(three[main].machine, forms[main], params.points);
    },
    project: picture.project,
    spot: picture.spot,
    destroy() {
      search.stop();
      desk.destroy();
      surface?.destroy();
      unlisten();
      picture.dispose();
    },
  };
}
