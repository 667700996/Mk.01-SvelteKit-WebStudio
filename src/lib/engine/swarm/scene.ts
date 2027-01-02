/**
 * A swarm of grains that goes from one word to the next. A worker finds out who goes where. Here
 * the word is drawn, the grains are sent off, and a hand may push them, then all are paired anew.
 */
import { createDesk } from "../desk";
import { mulberry32 } from "../random";
import { listen, paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { typeReady } from "../word";
import { createCrowd, type Spots, TRIP } from "./crowd";
import { heap } from "./grains";
import { createPicture, STAGE } from "./picture";
import { type Found, type Kind, type SwarmJob, type SwarmNews, swarmWork } from "./work";

export interface SwarmParams {
  word: string;
  /** How bold the letters are, from 100 to 900. */
  weight: number;
  count: number;
  kind: Kind;
  /** Whether the ways stay to be seen once everybody is there. */
  ways: boolean;
}

export interface SwarmStatus {
  /** `blank`: there is no ink to stand on. `pushed`: a hand is among them. */
  phase: "blank" | "looking" | "going" | "there" | "pushed" | "failed";
  word: string;
  count: number;
  /** How much of the search is done. */
  share: number;
  found: Record<Kind, Found> | null;
  /** Ways that were looked at for the proof that none is shorter in all. */
  proof: number | null;
  /** Milliseconds from the question to the answer. */
  took: number;
}

export interface SwarmScene {
  /** Takes the word, the letters and the number of grains again, and sends everybody there. */
  go(): void;
  /** The same way once more, by whoever tells them where to go now. */
  again(): void;
  /** Throws them all over the stage. They come back. */
  scatter(): void;
  wake(): void;
  destroy(): void;
}

/** How much of the stage a word may fill, across and down. */
const FILL = { wide: 0.9, high: 0.56 };
const HEAP = { at: [STAGE.width / 2, STAGE.height / 2], radius: 180 } as const;
/** How long the ways take to fade once everybody is there, in seconds. */
const FADE = 1.2;
/** How well the ways are seen: under way, and for good. */
const GOING = 0.8;
const REST = 0.16;
/** The word on the stage, one unit to a pixel. */
function inked({ word, weight }: SwarmParams, family: string): Uint8Array {
  const { width, height } = STAGE;
  const sheet = document.createElement("canvas");
  [sheet.width, sheet.height] = [width, height];
  const g = sheet.getContext("2d", { willReadFrequently: true })!;
  const set = (px: number) => (g.font = `${weight} ${px}px ${family}`);
  set(100);
  const box = g.measureText(word);
  const wide = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
  const high = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  const fit = Math.min((FILL.wide * width) / (wide || 1), (FILL.high * height) / (high || 1));
  set(100 * fit);
  // The ink itself in the middle, and not the line it stands on.
  const x = (width - fit * wide) / 2 + fit * box.actualBoundingBoxLeft;
  const y = (height - fit * high) / 2 + fit * box.actualBoundingBoxAscent;
  g.fillText(word, x, y);
  const { data } = g.getImageData(0, 0, width, height);
  return Uint8Array.from({ length: width * height }, (_, i) => data[4 * i + 3]);
}

export function createSwarmScene(
  canvas: HTMLCanvasElement,
  params: SwarmParams,
  events: { onStatus(status: SwarmStatus): void; onStats(fps: number): void },
): SwarmScene {
  const picture = createPicture(canvas);
  const random = mulberry32(5);
  let surface: Surface | null = null;
  let palette: Palette;
  const status: SwarmStatus = {
    phase: "looking",
    word: "",
    count: 0,
    share: 0,
    found: null,
    proof: null,
    took: 0,
  };
  const report = (change: Partial<SwarmStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  const crowd = createCrowd(STAGE);
  /** The places of the word, and how much of the stage each of them has for itself. */
  let places: Spots = new Float64Array();
  let room = 1;
  const halt = () => {
    crowd.halt();
    picture.set(crowd.ends());
  };
  const leave = () => {
    if (!status.found) return;
    crowd.send(places, status.found[params.kind].pairs, room, surface!.reduced);
    picture.set(crowd.ends());
    report({ phase: surface!.reduced ? "there" : "going" });
    surface!.wake();
  };

  // Who goes where ---------------------------------------------------------------------

  let began = 0;
  const desk = createDesk<SwarmJob, SwarmNews>(
    () => new Worker(new URL("./swarm.worker.ts", import.meta.url), { type: "module" }),
    async () => swarmWork,
    {
      news(news) {
        if (news.type === "looking") return report({ share: news.share });
        places = news.places as Spots;
        room = news.room;
        const { found, proof } = news;
        report({ found, proof, took: performance.now() - began });
        leave();
      },
      failed: () => report({ phase: "failed" }),
    },
  );
  let asked = 0;
  let ink: Uint8Array | null = null;
  const look = () => {
    if (!ink) return;
    began = performance.now();
    report({ phase: "looking", share: 0 });
    desk.start({ ink, width: STAGE.width, from: crowd.from });
  };
  const go = async () => {
    const mine = ++asked;
    const word = params.word.trim();
    await typeReady(canvas, word, params.weight);
    if (mine !== asked || !surface) return;
    const sheet = inked({ ...params, word }, getComputedStyle(canvas).fontFamily);
    if (!word || !sheet.some((v) => v > 127)) {
      desk.stop();
      ink = null;
      return report({ phase: "blank", word, found: null });
    }
    ink = sheet;
    if (crowd.from.length !== 2 * params.count) {
      const own = (Math.PI * HEAP.radius ** 2) / params.count;
      crowd.replace(heap(params.count, HEAP.at, HEAP.radius), own);
    } else crowd.halt();
    picture.set(crowd.ends());
    report({ word, count: params.count });
    look();
  };

  // Hands ------------------------------------------------------------------------------

  const placeOf = (event: PointerEvent): [number, number] => {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const each = Math.min(width / STAGE.width, height / STAGE.height);
    return [
      STAGE.width / 2 + (event.clientX - left - width / 2) / each,
      STAGE.height / 2 + (event.clientY - top - height / 2) / each,
    ];
  };
  let finger: { id: number; at: [number, number] } | null = null;
  const unlisten = listen(canvas, {
    pointerdown(event) {
      if (event.button || !ink) return;
      desk.stop();
      halt();
      finger = { id: event.pointerId, at: placeOf(event) };
      canvas.setPointerCapture(event.pointerId);
      report({ phase: "pushed" });
    },
    pointermove(event) {
      if (finger?.id !== event.pointerId) return;
      const at = placeOf(event);
      crowd.push(finger.at, at);
      picture.set(crowd.ends());
      finger.at = at;
      surface?.wake();
    },
    pointerup: (event) => release(event),
    pointercancel: (event) => release(event),
  });
  const release = (event: PointerEvent) => {
    if (finger?.id !== event.pointerId) return;
    finger = null;
    look();
  };

  // A frame ----------------------------------------------------------------------------

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = paletteOf(canvas);
    },
    stats: (fps) => events.onStats(fps),
    motion: () => surface?.wake(),
    frame({ dt, reduced }) {
      if (reduced) crowd.arrive();
      else crowd.step(dt);
      const { gone } = crowd;
      const shown = status.phase === "going" || status.phase === "there";
      const faded = Math.min(1, Math.max(0, gone - TRIP) / FADE);
      picture.draw(
        {
          along: crowd.along,
          room: crowd.room,
          rest: shown && params.ways ? REST * Math.min(1, gone / FADE) : 0,
          going: shown ? GOING * (1 - faded) * Math.min(1, gone / 0.3) : 0,
        },
        palette,
      );
      if (gone >= TRIP && status.phase === "going") report({ phase: "there" });
      return gone < TRIP + FADE;
    },
  });

  return {
    go: () => void go(),
    again() {
      if (status.phase === "going" || status.phase === "there") leave();
    },
    scatter() {
      if (!ink) return;
      desk.stop();
      crowd.halt();
      const all = crowd.from.map((_, n) => random() * (n & 1 ? STAGE.height : STAGE.width));
      crowd.replace(all, crowd.room);
      picture.set(crowd.ends());
      look();
    },
    wake: () => surface?.wake(),
    destroy() {
      asked++;
      unlisten();
      desk.destroy();
      surface?.destroy();
      surface = null;
      picture.destroy();
    },
  };
}
