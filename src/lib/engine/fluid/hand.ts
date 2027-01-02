/** A hand that drags through the ink: where it is, and how far it has gone since somebody last asked. */
import { listen } from "../stage";

/** Pixels a finger has to move sideways before it takes the ink, so that a swipe still scrolls. */
const TOUCH_SLACK = 12;

/** All in parts of the canvas, from the bottom left. */
interface Drag {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export function createHand(
  canvas: HTMLCanvasElement,
  on: {
    able(): boolean;
    /** It drags. A press alone changes nothing: the ink is only taken once it is dragged. */
    drag(): void;
  },
) {
  let [x, y, dx, dy] = [0, 0, 0, 0];
  let down = false;
  let slack = 0;
  let began = 0;
  const local = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) / rect.width, 1 - (event.clientY - rect.top) / rect.height];
  };
  const leave = () => void (down = false);
  const unlisten = listen(canvas, {
    pointerdown(event) {
      if (!on.able()) return;
      canvas.setPointerCapture(event.pointerId);
      [x, y] = local(event);
      [began, dx, dy] = [x, 0, 0];
      down = true;
      // A finger may only be on its way down the page.
      slack = event.pointerType === "touch" ? TOUCH_SLACK / canvas.clientWidth : 0;
    },
    pointermove(event) {
      if (!down) return;
      const [nextX, nextY] = local(event);
      dx += nextX - x;
      dy += nextY - y;
      [x, y] = [nextX, nextY];
      if (Math.abs(x - began) < slack) return;
      slack = 0;
      on.drag();
    },
    pointerup: leave,
    pointercancel: leave,
  });
  return {
    get down() {
      return down;
    },
    /** Takes what it has done since the last time. */
    take(): Drag {
      const drag = { x, y, dx, dy };
      dx = dy = 0;
      return drag;
    },
    destroy: unlisten,
  };
}
