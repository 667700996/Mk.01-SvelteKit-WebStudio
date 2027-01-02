/** How the machine is turned: by itself once through its run, by the slider, or by a hand on the picture. */
import { listenToPull } from "../stage";

/** Seconds for one run. */
const RUNNING = 9;
/** Seconds that it waits before it sets off. */
const WAIT = 0.4;
/** A hand takes it through its whole run on so much of the width of the picture. */
const WAY = 0.9;

interface Turning {
  readonly on: boolean;
  begin(): void;
  halt(): void;
  /** Puts it where the time has taken it, or sees that somebody has moved the slider. */
  step(dt: number): void;
  /** Somebody has asked for less motion. */
  calm(): void;
  destroy(): void;
}

export function createTurning(
  canvas: HTMLCanvasElement,
  /** How far it has turned, in percent. The slider is the other one that writes here. */
  params: { turn: number },
  on: {
    able(): boolean;
    reduced(): boolean;
    moved(): void;
    /** It has set off by itself, or has stopped. */
    turning(on: boolean): void;
  },
): Turning {
  let turning = false;
  let wait = 0;
  /** Where the machine was last put from in here. Anything else is somebody's hand on the slider. */
  let set = params.turn;
  const put = (turn: number) => {
    params.turn = set = Math.min(100, Math.max(0, turn));
    on.moved();
  };
  const halt = () => {
    if (!turning) return;
    turning = false;
    on.turning(false);
  };

  const unlisten = listenToPull(
    canvas,
    (by) => {
      halt();
      put(params.turn + (100 * by) / WAY);
    },
    on.able,
  );

  return {
    get on() {
      return turning;
    },
    begin() {
      if (!on.able() || turning) return;
      // Without motion the path is there, and the machine stands at its end.
      if (on.reduced()) return put(params.turn >= 100 ? 0 : 100);
      if (params.turn >= 100) put(0);
      wait = WAIT;
      turning = true;
      on.turning(true);
    },
    halt,
    step(dt) {
      if (params.turn !== set) {
        halt();
        set = params.turn;
      }
      if (!turning) return;
      if (wait > 0) wait -= dt;
      else put(params.turn + (100 * dt) / RUNNING);
      if (params.turn >= 100) halt();
    },
    calm() {
      if (!turning) return;
      halt();
      put(100);
    },
    destroy: unlisten,
  };
}
