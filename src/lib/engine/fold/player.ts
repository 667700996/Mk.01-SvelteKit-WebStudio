/**
 * The time of the three acts while nobody moves it. It lies in the params, where the slider reads
 * and writes it, so any time that was not put there from in here is somebody's hand.
 */
import { onwards, OPEN } from "./act";

/** Seconds to look at the flat sheet, before the first act. */
const BEFORE = 0.2;

export function createPlayer(
  params: { time: number },
  on: { moved(): void; running(running: boolean): void },
) {
  let set = params.time;
  let rest = 0;
  let running = false;

  const show = (time: number) => {
    params.time = set = time;
    on.moved();
  };
  const turn = (to: boolean) => {
    if (running === to) return;
    running = to;
    on.running(running);
  };
  return {
    get running() {
      return running;
    },
    show,
    pause: () => turn(false),
    /** From where it stands, or from the start if it is over. In `steps` it only goes to the end of an act. */
    play(steps = false) {
      if (running) return;
      if (steps) return show(params.time >= OPEN ? 0 : Math.floor(params.time) + 1);
      if (params.time >= OPEN) show(0);
      rest = params.time ? 0 : BEFORE;
      turn(true);
    },
    tick(seconds: number) {
      if (params.time !== set) {
        turn(false);
        set = params.time;
      }
      if (!running) return;
      const next = onwards(params.time, rest, seconds);
      rest = next.rest;
      show(next.time);
      if (next.time >= OPEN) turn(false);
    },
  };
}
