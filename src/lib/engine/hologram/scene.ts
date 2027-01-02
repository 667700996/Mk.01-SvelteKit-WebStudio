/**
 * A clear pane, three lamps and a card: wherever it stands, and for every lamp, the pane writes
 * something else. The pane starts out rough, and the search polishes it in full view. When it is
 * done, a worker adds up the same light the long way, and the two are compared. Then the pane may
 * be broken: every piece of it still has all the words.
 */
import { createGL } from "../gl";
import { createSurface, type Surface } from "../surface";
import { type Check, createClerk } from "./clerk";
import { createEye } from "./eye";
import { type Broken, createGlass, type Left } from "./glass";
import { createHands } from "./hands";
import { createJudge, type Reading } from "./judge";
import { PIXEL, PLACES } from "./light";
import { createMaker } from "./maker";
import { LEVELS } from "./pace";
import { toPng } from "./pane";
import { createRail } from "./rail";
import { createRoom, FAR, NEAR } from "./room";
import { ATTEMPTS } from "./search";
import type { Result } from "./wish";

export interface HologramParams {
  /** By lamp, and then by place. Blank ones are left out. */
  words: string[][];
  /** How far the card is from the pane, in millimetres. */
  away: number;
  lamps: boolean[];
  /** How deep the glass came out, of how deep it was to be. */
  etched: number;
}

export interface HologramStatus {
  phase: "blank" | "searching" | "ready";
  /** What the pane on the stand has been made for. */
  words: string[][];
  attempts: number;
  /** Milliseconds that the search took. */
  took: number;
  /** Squares along one side of the pane. */
  many: number;
  /** How each word comes out at its place, as the glass and the lamps are now. */
  results: Result[];
  /** What can be read where the card stands. */
  here: Reading | null;
  left: Left;
  /** How much of the glass is there, from 0 to 1. */
  glass: number;
  checks: Check[];
  /** No worker could do the long sum. */
  unchecked: boolean;
}

export interface HologramScene {
  make(): void;
  take(left: Broken): void;
  /** Slides the card to one of the places, unless somebody moves it in the meantime. */
  slide(place: number): void;
  hold(): void;
  /** The pane as a picture for a workshop, unless it is still being made. */
  save(): Promise<Blob | null>;
  wake(): void;
  destroy(): void;
}

interface Events {
  onStatus(status: HologramStatus): void;
  onStats(fps: number): void;
  /** The card was moved on the stage, to so many millimetres. */
  onAway(away: number): void;
}

export const REACH = [NEAR / 1000, FAR / 1000] as const;

/** Where a frame is this late, in milliseconds, a processor plays the GPU. */
const SLOW = 120;
const FADE = 0.18;
/** While a hand changes the light, the mist follows it slowly, up to so many milliseconds after. */
const HURRY = 120;

/** How bright each lamp is now. A lamp takes a moment to come on, and to go out. */
function createLamps(params: { readonly lamps: readonly boolean[] }) {
  const lit = params.lamps.map(Number);
  return {
    lit,
    /** Says whether any of them is still on its way. */
    pass(dt: number, atOnce: boolean) {
      params.lamps.forEach((shines, lamp) => {
        const left = Number(shines) - lit[lamp];
        lit[lamp] += atOnce || Math.abs(left) < 0.01 ? left : left * (1 - Math.exp(-dt / FADE));
      });
      return params.lamps.some((shines, lamp) => lit[lamp] !== Number(shines));
    },
  };
}

export function createHologramScene(
  canvas: HTMLCanvasElement,
  params: HologramParams,
  { onStatus, onStats, onAway }: Events,
): HologramScene {
  const ctx = createGL(canvas);
  const { gl } = ctx;
  let surface: Surface | null = null;
  const status: HologramStatus = {
    phase: "searching",
    words: [],
    attempts: 0,
    took: 0,
    many: LEVELS[0],
    results: [],
    here: null,
    left: "whole",
    glass: 1,
    checks: [],
    unchecked: false,
  };
  const report = (change: Partial<HologramStatus>) => {
    Object.assign(status, change);
    onStatus({ ...status });
  };

  const room = createRoom(ctx);
  const eye = createEye(canvas);
  const glass = createGlass(params.etched);
  const lamps = createLamps(params);
  const rail = createRail(
    PLACES.map((place) => place / 1000),
    params.away,
    onAway,
  );
  /** When somebody last changed the light, in milliseconds. */
  let touchedAt = -Infinity;
  let shown = -Infinity;
  /** Something else than the search asks for a new picture. */
  let touched = true;
  let on = params.lamps.join();

  /** Something about the light is different: the card, the mist and the marks are to follow. */
  const changed = () => {
    touchedAt = performance.now();
    room.stir();
    judge.look(true);
    surface?.wake();
  };
  const lay = (left: Left) => {
    report({ left });
    changed();
  };
  /** Gives the graphics card the glass as it is now, if it has an older one. */
  const handOver = () => {
    const news = maker.order && glass.news();
    if (!news) return;
    maker.order?.search.cover(news.texels);
    report({ glass: news.share });
  };

  const clerk = createClerk(ctx, {
    checked: (check) => report({ checks: [...status.checks, check] }),
    failed: () => report({ unchecked: true }),
  });
  const judge = createJudge(ctx, params, glass, {
    ready: () => (status.phase === "ready" ? maker.order : null),
    looks: handOver,
    seen: (results, here) => report({ results, here }),
  });
  const maker = createMaker(ctx, canvas, params, {
    began({ search: { many }, words }) {
      clerk.stop();
      glass.begin(many);
      report({
        phase: maker.searching ? "searching" : "blank",
        words,
        many,
        attempts: 0,
        results: [],
        here: null,
        checks: [],
        unchecked: false,
      });
      shown = -Infinity;
      lay("whole");
    },
    came(attempts, took) {
      report({ attempts, took, phase: maker.searching ? "searching" : "ready" });
      surface?.wake();
    },
    done(order) {
      changed();
      void clerk.check(order);
    },
  });
  const hands = createHands(canvas, { eye, rail, glass }, params, {
    painted: () => lay("cut"),
    moved: () => surface?.wake(),
  });
  const worded = (place: number) => status.words.some((row) => row[place]?.trim());

  let slow = false;
  let looks = 0;
  /** The first frame also pays for the shaders. The second one tells whether a GPU is at work here. */
  const clock = (began: number) => {
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    if (++looks < 2 || performance.now() - began <= SLOW) return;
    slow = true;
    surface?.rescale(0.4);
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    stats: onStats,
    frame({ dt, reduced }) {
      const { order } = maker;
      if (!order) return false;
      const { search, full } = order;
      maker.attempt();
      if (reduced) rail.takeOver();
      rail.pass(dt, status.phase === "ready" && status.here ? worded : null);
      const fading = lamps.pass(dt, reduced);
      const { searching } = maker;
      handOver();
      // A processor that plays the GPU has no time to draw every attempt, and not everybody wants to see it.
      const every = slow ? 10 : reduced ? ATTEMPTS / 2 : 1;
      if (searching && !touched && search.attempts < shown + every) return true;
      touched = false;
      shown = search.attempts;
      // While the glass still changes, the mist follows it round and round.
      if (searching && !room.stirring) room.stir();
      const busy = searching || performance.now() - touchedAt < HURRY;
      // At first there is no mist at all, and a coarse one is better. Then it gets finer in its own time.
      if (room.empty) room.lay(search, glass.etched, full, 7, 16);
      else if (!searching) room.lay(search, glass.etched, full, slow ? 4 : busy ? 1 : 8);
      else if (!slow) room.lay(search, glass.etched, full, reduced ? 28 : 1, 4);
      const began = performance.now();
      const away = params.away * 1000;
      room.draw(
        {
          camera: eye.camera(away),
          away,
          lamps: lamps.lit,
          full,
          light: search.light(away, glass.etched),
          lens: eye.lens(),
          stops: slow ? 12 : 48,
          hand: hands.brush,
        },
        search,
      );
      if (looks < 2) clock(began);
      return searching || rail.busy || fading || room.stirring || looks < 2;
    },
  });

  return {
    make() {
      // Other words than the first ones are somebody's.
      if (maker.order) rail.takeOver();
      void maker.make();
    },
    take(left) {
      if (!maker.order) return;
      rail.takeOver();
      glass.take(left);
      lay(left);
    },
    slide(place) {
      rail.takeOver();
      rail.slideTo(place);
      const { top, bottom } = canvas.getBoundingClientRect();
      // Nobody has to wait for what they do not see.
      if (surface?.reduced || bottom < 0 || top > innerHeight) rail.arrive();
      surface?.wake();
    },
    hold: rail.takeOver,
    async save() {
      if (!maker.order || status.phase !== "ready") return null;
      const { search } = maker.order;
      return toPng({ many: search.many, depths: await search.depths() });
    },
    wake() {
      const lit = params.lamps.join();
      const deeper = glass.etch(params.etched);
      if (rail.found(params.away) || deeper || lit !== on) rail.takeOver();
      touched = true;
      if (deeper) changed();
      judge.look(lit !== on);
      on = lit;
      surface?.wake();
    },
    destroy() {
      maker.destroy();
      judge.destroy();
      clerk.destroy();
      hands.destroy();
      surface?.destroy();
      surface = null;
      ctx.dispose();
    },
  };
}

/** How wide a pane is, in millimetres. */
export const sizeOf = (many: number) => (many * PIXEL) / 1000;
