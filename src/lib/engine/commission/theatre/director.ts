/**
 * Runs one play on one canvas: forwards, backwards, at once, and with another cause in the middle of
 * it. It does not mind whether it lives in a worker or in the page.
 */
import type { Causes, Kind } from "../kinds";
import { harmed } from "../harm";
import type { Piece } from "../piece";
import { cams } from "./cams";
import { cells } from "./cells";
import { gas } from "./gas";
import { glass } from "./glass";
import { solid } from "./solid";
import { sound } from "./sound";
import { css, tones, type Brush, type Ink, type Play } from "./stage";

const PLAYS: { [K in Kind]: (cause: Causes[K]) => Play } = {
  machine: cams,
  marbles: gas,
  sound,
  glass,
  life: cells,
  solid,
};
/** The play of a cause as it is, or after so much damage: 1 is the least. */
export function playOf({ kind, cause }: Piece, degree = 0): Play {
  const own = degree ? harmed(kind, cause as never, degree - 1) : cause;
  return (PLAYS[kind] as (cause: unknown) => Play)(own);
}

interface Size {
  width: number;
  height: number;
}
export type Order =
  | { type: "stage"; canvas: OffscreenCanvas | HTMLCanvasElement }
  | { type: "piece"; piece: Piece }
  | ({ type: "look"; ink: Ink } & Size)
  /** To where the play is to go, or to be. */
  | { type: "go"; to: 0 | 1; jump?: boolean }
  | { type: "harm"; degree: number }
  /** The poster alone, for somebody else to put to paper. */
  | ({ type: "print"; ink: Ink } & Size);
export type Report =
  | { type: "came"; to: 0 | 1 }
  | { type: "print"; picture: ImageBitmap }
  | { type: "failed" };

/** Seconds from one end to the other. */
const LONG = 2.6;
const EDGE = 0.07;
/** Milliseconds of a frame that may go into work for later. */
const SPARE = 9;

export function createDirector(say: (report: Report, hand?: Transferable[]) => void) {
  let canvas: OffscreenCanvas | HTMLCanvasElement | null = null;
  let piece: Piece | null = null;
  let own: Play | null = null;
  let play: Play | null = null;
  let look: ({ ink: Ink } & Size) | null = null;
  let [at, to] = [0, 0] as [number, 0 | 1];
  let [last, frame, stale, idle] = [0, 0, true, false];

  function show(
    g: Brush,
    which: Play,
    { ink, width, height }: { ink: Ink } & Size,
    still: boolean,
  ) {
    const edge = Math.round(EDGE * width);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = css(ink.paper);
    g.fillRect(0, 0, width, height);
    g.save();
    g.translate(edge, edge);
    which.draw(
      {
        ...{ g, still, ink: ink.ink, tone: tones(ink), paper: css(ink.paper) },
        ...{ width: width - 2 * edge, height: height - 2 * edge },
      },
      at,
    );
    g.restore();
  }

  function step(now: number) {
    frame = 0;
    if (!canvas || !play || !look) return;
    const by = last ? Math.min(0.05, (now - last) / 1000) / LONG : 0;
    last = now;
    if (at !== to) {
      const next = to ? Math.min(1, at + by) : Math.max(0, at - by);
      // It does not go where nothing has been worked out yet, but waits.
      if (play.can(next)) {
        stale ||= next !== at;
        at = next;
      }
    }
    if (stale) {
      stale = false;
      if (canvas.width !== look.width) canvas.width = look.width;
      if (canvas.height !== look.height) canvas.height = look.height;
      show(canvas.getContext("2d", { alpha: false }) as Brush, play, look, at === to);
      if (at === to) say({ type: "came", to });
    }
    for (const end = performance.now() + SPARE; !idle && performance.now() < end; )
      idle = !!play.ahead.next().done;
    if (at !== to || !idle) wake();
    else last = 0;
  }
  const wake = () => {
    frame ||= requestAnimationFrame((now) => {
      try {
        step(now);
      } catch {
        say({ type: "failed" });
      }
    });
  };
  const change = (next: Play | null) => {
    play = next;
    [stale, idle] = [true, false];
  };

  return {
    order(order: Order) {
      if (order.type === "stage") canvas = order.canvas;
      if (order.type === "look") [look, stale] = [order, true];
      if (order.type === "piece") {
        piece = order.piece;
        own = playOf(piece);
        [at, to] = [0, 0];
        change(own);
      }
      if (order.type === "harm" && piece) change(order.degree ? playOf(piece, order.degree) : own);
      if (order.type === "go") {
        to = order.to;
        if (order.jump) at = to;
        // Also where it is there already, somebody waits for word.
        stale = true;
      }
      if (order.type === "print" && own) {
        const paper = new OffscreenCanvas(order.width, order.height);
        const before = at;
        at = 0;
        show(paper.getContext("2d")!, own, order, true);
        at = before;
        const picture = paper.transferToImageBitmap();
        say({ type: "print", picture }, [picture]);
      }
      wake();
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
