/** The turntable: it goes from word to word by itself until somebody takes it in hand. */
import { listen } from "../stage";

/** Seconds to turn from one word to the next, to look at it, and to wait for the first when asked. */
const TURNING = 2.6;
const LOOKING = 2.4;
const ASKED = 1.2;
/** Degrees for each pixel that a hand goes, and as far as the table turns. */
const DEGREES = 0.35;
const ROUND = 180;

/** Degrees between two words. */
export const apart = (words: number) => 180 / Math.max(1, words);

interface Turntable {
  /** Turns until the word at this place stands on the wall. */
  show(word: number): void;
  /** Shows the words one after another. Without motion, only the next. */
  parade(): void;
  halt(): void;
  reset(): void;
  /** Goes straight to where it was going. */
  arrive(): void;
  /** Turns as far as the time says, and tells whether there is more to come. */
  advance(now: number): boolean;
  release(): void;
}

export function createTurntable(
  canvas: HTMLCanvasElement,
  params: { turn: number },
  on: {
    words(): number;
    still(): boolean;
    /** The table turns by itself from now on, or no longer. */
    marching(on: boolean): void;
    wake(): void;
  },
): Turntable {
  /** A turn under way: from where, to where, since when. */
  let move: { from: number; to: number; began: number } | null = null;
  let marching = false;
  let since = 0;
  /** The way it was last set from in here. Anything else is somebody's hand. */
  let set = params.turn;
  const turnTo = (turn: number) => (params.turn = set = turn);
  const march = (to: boolean) => {
    if (marching === to) return;
    marching = to;
    on.marching(to);
  };
  const halt = () => {
    march(false);
    move = null;
  };
  const go = (word: number) => {
    const to = word * apart(on.words());
    move = null;
    if (on.still()) turnTo(to);
    else move = { from: turnTo(params.turn), to, began: 0 };
    on.wake();
  };
  /** The word after the one that the table is nearest to. */
  const next = () => (Math.round(params.turn / apart(on.words())) + 1) % on.words();

  const hands = new Map<number, number>();
  const letGo = (event: PointerEvent) => void hands.delete(event.pointerId);
  const release = listen(canvas, {
    pointerdown(event) {
      if (!(event.buttons & 1)) return;
      hands.set(event.pointerId, event.clientX);
      canvas.setPointerCapture(event.pointerId);
      halt();
    },
    pointermove(event) {
      const from = hands.get(event.pointerId);
      if (from === undefined || hands.size > 1) return;
      turnTo(Math.min(ROUND, Math.max(0, params.turn - (event.clientX - from) * DEGREES)));
      hands.set(event.pointerId, event.clientX);
      on.wake();
    },
    pointerup: letGo,
    pointercancel: letGo,
  });

  return {
    halt,
    release,
    show(word) {
      march(false);
      go(word);
    },
    parade() {
      if (!on.words()) return;
      if (on.still()) return go(next());
      march(true);
      turnTo(params.turn);
      // Whoever asked should not have to wonder.
      since = performance.now() - 1000 * (LOOKING - ASKED);
      on.wake();
    },
    reset() {
      move = null;
      turnTo(0);
    },
    arrive() {
      if (move) turnTo(move.to);
      halt();
    },
    advance(now) {
      if (params.turn !== set) {
        halt();
        set = params.turn;
      }
      if (move) {
        move.began ||= now;
        const t = Math.min(1, (now - move.began) / 1000 / TURNING);
        const eased = t * t * t * (t * (6 * t - 15) + 10);
        turnTo(move.from + (move.to - move.from) * eased);
        if (t === 1) move = null;
        since = now;
      } else if (marching && now - since > 1000 * LOOKING) go(next());
      return !!move || marching;
    },
  };
}
