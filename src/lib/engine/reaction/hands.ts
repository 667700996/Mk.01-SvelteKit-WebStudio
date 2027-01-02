/** A hand on the dish: it takes the seed that it points at and moves it, or else it draws with catalyst. */
import { listen } from "../stage";
import type { Box } from "./grow";
import type { Seed } from "./seeds";

/** How near to a seed a hand has to be to take it, in cells. */
const TAKE = 5;

type Spot = readonly [x: number, y: number];

/** Which seed lies nearest to a point, if it is near enough to be meant. */
export function seedAt(seeds: readonly Seed[], [x, y]: Spot): number | null {
  const near = seeds.map(([ax, ay, bx, by]) => {
    const [dx, dy] = [bx - ax, by - ay];
    const part = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1);
    const on = Math.min(1, Math.max(0, part));
    return Math.hypot(x - ax - on * dx, y - ay - on * dy);
  });
  const least = Math.min(...near);
  return least < TAKE ? near.indexOf(least) : null;
}

interface Work {
  /** The dish that lies there, or nothing, and then a hand does nothing either. */
  dish(): Box | null;
  seeds(): readonly Seed[];
  /** Moves a seed. Says no if the last move is not done with yet: then this one comes with the next. */
  move(seed: number, dx: number, dy: number): boolean;
  draw(from: Spot, to: Spot): void;
}

/** Returns the way to let go for good. */
export function handsOn(canvas: HTMLCanvasElement, work: Work) {
  let finger: { id: number; at: Spot; seed: number | null } | null = null;
  const spot = (event: PointerEvent, { width, height }: Box): Spot => {
    const box = canvas.getBoundingClientRect();
    return [
      ((event.clientX - box.left) / box.width) * width - 0.5,
      ((event.clientY - box.top) / box.height) * height - 0.5,
    ];
  };
  const leave = (event: PointerEvent) => {
    if (finger?.id === event.pointerId) finger = null;
  };
  return listen(canvas, {
    pointerdown(event) {
      const dish = work.dish();
      if (event.button || !dish) return;
      const at = spot(event, dish);
      finger = { id: event.pointerId, at, seed: seedAt(work.seeds(), at) };
      canvas.setPointerCapture(event.pointerId);
      if (finger.seed === null) work.draw(at, at);
    },
    pointermove(event) {
      const dish = work.dish();
      if (finger?.id !== event.pointerId || !dish) return;
      const at = spot(event, dish);
      if (finger.seed === null) work.draw(finger.at, at);
      else if (!work.move(finger.seed, at[0] - finger.at[0], at[1] - finger.at[1])) return;
      finger.at = at;
    },
    pointerup: leave,
    pointercancel: leave,
  });
}
