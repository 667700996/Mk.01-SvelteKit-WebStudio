/**
 * Letters as drums. Each connected piece of the word is a skin over its own outline, and a blow
 * rings it: heard as the sum of its modes (strike.ts), and seen as the same modes, slowed down.
 *
 *   solve    the worker sends one skin at a time; its modes go into an atlas
 *   bend     if a chord is asked for, the outlines move until the skins have it, each in its own worker
 *   strike   adds a push to every mode of one skin; nothing else changes
 *   frame    turn each mode by its own angle, fade it, sum them all per pixel
 */
import { createCrew, createDesk } from "../desk";
import { createGL } from "../gl";
import { toSvg } from "../ground/outline";
import { createSurface } from "../surface";
import { typeReady } from "../word";
import { chordOf, type Tuning } from "./chords";
import { createBoard, type Board } from "./drum-board";
import { playByHand } from "./drum-hand";
import { FINER, letter, type Lettering } from "./drum-lettering";
import { colorsOf, createPasses } from "./drum-look";
import { calm, hit, hitWell, place, type Blow, type PlacedSkin } from "./drum-skin";
import { createSpeaker } from "./drum-sound";
import { BLANK, statusOf, type DrumStatus } from "./drum-status";
import { bends, type Bend, type Skin, type SkinJob } from "./skins";
import { voice } from "./strike";

export type { DrumStatus };

export interface DrumParams {
  word: string;
  /** Two drums with one spectrum instead of the word. */
  twins: boolean;
  /** What the letters are bent to sound like, or `drawn` to leave them alone. */
  tuning: Tuning;
  /** Hz of the lowest mode of the word. */
  lowest: number;
  /** Seconds the lowest mode takes to fall to 1/e. */
  ring: number;
  /** Radius of the mallet, as a fraction of the width of a stroke or so: 0 hard, 1 soft. */
  soft: number;
  /** 0 to strike; n ≤ MODES to look at the nth mode of every skin alone. */
  mode: number;
  sound: boolean;
}

interface DrumEvents {
  onStatus(status: DrumStatus): void;
  /** The number of the key, in the last status. */
  onStrike(key: number): void;
  onStats(fps: number): void;
}

export interface DrumScene {
  /** Takes the word and the shape from the params again. */
  restring(): unknown;
  strike(key: number): void;
  roll(): void;
  outline(): string;
  wake(): void;
  destroy(): void;
}

/** Milliseconds before the first blow of a roll, and between two. */
const ROLL = { first: 50, gap: 160 };
/** Milliseconds that a typeface may take to arrive. */
const PATIENCE = 800;
/** A window that is being resized has come to rest after so many milliseconds. */
const REST = 200;

/** Everything that belongs to one word, and goes when the next one comes. */
interface Strung extends Lettering {
  board: Board;
  skins: (PlacedSkin | undefined)[];
  keys: number[][];
  /** Under reduced motion, the letters that are bent and not yet shown, by skin. */
  unseen: Map<number, Bend>;
  began: number;
  took: number;
}

export function createDrumScene(
  canvas: HTMLCanvasElement,
  params: DrumParams,
  events: DrumEvents,
): DrumScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const { gl } = ctx;
  const passes = createPasses(ctx);
  const speaker = createSpeaker();
  let colors = colorsOf(canvas);
  let strung: Strung | null = null;
  let id = 0;
  let time = 0;
  let idle = false;
  let destroyed = false;

  const chordFor = (letter: number) => (params.twins ? undefined : chordOf(params.tuning, letter));
  const report = (phase: DrumStatus["phase"]) => {
    if (!strung) return events.onStatus({ ...BLANK, thread: desk.thread });
    const { twins, tuning } = params;
    const { status, letters } = statusOf(strung, { phase, thread: desk.thread, twins, tuning });
    strung.keys = letters;
    events.onStatus(status);
  };

  // The workers, or this thread without them -------------------------------------------

  const hire = () => new Worker(new URL("./drum.worker.ts", import.meta.url), { type: "module" });
  const here = () => import("./skins").then(({ solveSkins }) => solveSkins);
  const failed = () => report("failed");
  const take = (news: Skin | Bend) => (news.type === "bend" ? redraw(news) : receive(news));
  const desk = createDesk<SkinJob, Skin | Bend>(hire, here, { news: take, done: bendAll, failed });
  /** Bends all letters at the same time: none has to know how the others get on. */
  const crew = createCrew<SkinJob, Skin | Bend>(hire, here, {
    news: (_, news) => take(news),
    done: finish,
    failed,
  });

  // A word -----------------------------------------------------------------------------

  const restring = async () => {
    const mine = ++id;
    rest();
    const { width, height } = surface.size;
    const font = getComputedStyle(canvas).fontFamily;
    await typeReady(canvas, params.word, PATIENCE);
    if (destroyed || mine !== id) return;
    desk.stop();
    crew.stop();
    idle = false;
    strung?.board.release();
    const lettering = width && height ? letter(params, width / height, font) : null;
    strung = lettering && {
      ...lettering,
      board: createBoard(ctx, passes, lettering),
      skins: [],
      keys: [],
      unseen: new Map(),
      began: performance.now(),
      took: 0,
    };
    if (strung) desk.start(strung.job);
    report("solving");
    surface.wake();
  };

  /** All letters share one lowest pitch, so a late, larger one retunes the rest. With a chord, each
   * has its own. */
  const tension = () => {
    const skins = strung?.skins.filter((skin) => !!skin) ?? [];
    const base = Math.min(...skins.map(({ values }) => values[0]));
    for (const skin of skins) {
      const chord = chordFor(skin.letter);
      const root = chord ? skin.values[0] / chord.root ** 2 : base;
      skin.voice = voice(skin.values, root, params.lowest, params.ring);
    }
  };

  function receive(skin: Skin) {
    if (!strung) return;
    const { board, places, skins, unseen } = strung;
    skins.length = skin.count;
    const old = skins[skin.index];
    const bent = unseen.get(skin.index);
    if (bent) board.paint(bent);
    unseen.delete(skin.index);
    const now = place(skin, places, old);
    skins[skin.index] = now;
    board.put(now, old);
    strung.took = performance.now() - strung.began;
    tension();
    report(old ? "bending" : "solving");
    surface.wake();
  }

  /** All skins are solved as they were drawn. Now for their chords, if there are any to have. */
  function bendAll() {
    if (!strung || !chordFor(0)) return finish();
    const { job, places } = strung;
    const chords = places.map((own, i) => ({ ...own, ratios: chordFor(i)!.ratios }));
    report("bending");
    const able = strung.skins.filter((skin) => skin && bends(skin));
    crew.start(able.map((skin) => ({ ...job, chords, bend: skin!.index })));
  }

  function redraw(bend: Bend) {
    if (!strung) return;
    const { board, skins, unseen } = strung;
    const skin = skins[bend.index]!;
    const { cents, values } = bend;
    if (surface.reduced) {
      // One change, when it is done: until then the letter stands as it was, and so do its marks.
      unseen.set(bend.index, { ...bend, was: bend.was ?? unseen.get(bend.index)?.was });
      skin.passing = { pitches: skin.voice.pitches, cents };
    } else {
      board.paint(bend);
      const lowest = params.lowest * chordFor(skin.letter)!.root;
      const pitches = values.map((value) => lowest * Math.sqrt(value / values[0]));
      skin.passing = { pitches, cents };
      surface.wake();
    }
    report("bending");
  }

  function finish() {
    idle = true;
    report("ready");
    // Shown once, in silence: a page should not start to make noise by itself.
    if (!surface.reduced) roll(false);
    surface.wake();
  }

  // A blow -----------------------------------------------------------------------------

  /** Where nothing may move, a new pattern takes the place of the last. */
  const before = (skin: PlacedSkin) => void (surface.reduced && calm(skin));
  const after = (key: number, blows: Blow[], across: number) => {
    if (params.sound) speaker.sound(blows, across, params.ring);
    events.onStrike(key);
  };
  /** Near the middle of each of its skins. Unless `aloud`, only to be seen. */
  const strike = (key: number, aloud = true) => {
    const letters = strung?.keys[key] ?? [];
    const skins = (strung?.skins ?? []).filter((skin) => !!skin && letters.includes(skin.letter));
    const struck = skins as PlacedSkin[];
    if (!struck.length || struck.some((skin) => skin.passing)) return;
    struck.forEach(before);
    const blows = struck.flatMap((skin) => hitWell(skin, params.soft));
    surface.wake();
    if (aloud) after(key, blows, struck[0].middle[0] / struck[0].width);
  };

  let beats: number[] = [];
  const rest = () => {
    beats.forEach((beat) => clearTimeout(beat));
    beats = [];
  };
  // By the clock and not by the frame: off the screen there are no frames, and it still sounds.
  const roll = (aloud: boolean) => {
    rest();
    beats = (strung?.keys ?? []).map((_, i) =>
      window.setTimeout(() => strike(i, aloud), ROLL.first + i * ROLL.gap),
    );
  };

  const cellAt = (across: number, down: number) => {
    const { width, height } = strung!.job;
    return [Math.floor(across * width), Math.floor(down * height)] as const;
  };
  const unlisten = playByHand<PlacedSkin>(
    canvas,
    (across, down) => {
      const skin = strung?.skins[strung.board.at(...cellAt(across, down))];
      return skin && !skin.passing ? skin : null;
    },
    (skin, across, down) => {
      before(skin);
      const blow = hit(skin, ...cellAt(across, down), params.soft);
      surface.wake();
      after(
        strung!.keys.findIndex((letters) => letters.includes(skin.letter)),
        [blow],
        across,
      );
    },
  );

  // A frame ----------------------------------------------------------------------------

  let shape = "";
  let settling = 0;
  const surface = createSurface(canvas, {
    resize({ width, height }) {
      const next = `${Math.round(width)} ${Math.round(height)}`;
      if (next === shape) return;
      shape = next;
      // The first call comes from inside createSurface, before there is a surface to use. While a
      // window is being resized the old drums are stretched, and strung again when it rests.
      clearTimeout(settling);
      settling = window.setTimeout(restring, id ? REST : 0);
    },
    theme() {
      colors = colorsOf(canvas);
    },
    stats: events.onStats,
    frame({ dt, reduced }) {
      time += dt;
      const { board, skins } = strung ?? {};
      if (board)
        return board.draw(skins!, { dt, now: time, reduced, alone: params.mode - 1 }, colors);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(...colors.uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return false;
    },
  });

  return {
    restring,
    strike: (key) => strike(key),
    roll: () => roll(true),
    outline: () => {
      const { board, job } = strung!;
      return toSvg(board.ink, job.width * FINER, job.height * FINER);
    },
    wake() {
      if (!params.sound) speaker.hush();
      tension();
      if (strung?.skins.length && strung.skins.every((skin) => !!skin))
        report(idle ? "ready" : "bending");
      surface.wake();
    },
    destroy() {
      destroyed = true;
      rest();
      clearTimeout(settling);
      unlisten();
      desk.destroy();
      crew.stop();
      speaker.close();
      surface.destroy();
      ctx.dispose();
    },
  };
}
