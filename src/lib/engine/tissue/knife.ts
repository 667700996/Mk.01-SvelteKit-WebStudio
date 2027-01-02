/** A knife that follows the hand through the cells. However fast the hand is, the cut has no gaps. */
import type { Point } from "../ground/planar";
import { listen } from "../stage";

/** Radius of a cut, in cells. */
export const KNIFE = 3.2;

export function createKnife(
  canvas: HTMLCanvasElement,
  on: {
    /** From a place on the canvas, in parts of it from the bottom left, to one among the cells. */
    place(x: number, y: number): Point | null;
    cut(x: number, y: number, radius: number): void;
    lifted(): void;
  },
) {
  let last: Point | null = null;
  /** A finger may be on its way through the page: it cuts once it moves sideways, or is lifted. */
  let waits = false;
  const place = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return on.place(
      (event.clientX - rect.left) / rect.width,
      1 - (event.clientY - rect.top) / rect.height,
    );
  };
  const slice = (event: PointerEvent) => {
    const to = place(event);
    if (!to) return;
    const from = last ?? to;
    const way = [to[0] - from[0], to[1] - from[1]];
    const pieces = Math.max(1, Math.ceil(Math.hypot(way[0], way[1]) / KNIFE));
    for (let i = 1; i <= pieces; i++)
      on.cut(from[0] + (way[0] * i) / pieces, from[1] + (way[1] * i) / pieces, KNIFE);
    last = to;
  };
  const drop = () => {
    last = null;
    waits = false;
    on.lifted();
  };
  const unlisten = listen(canvas, {
    pointerdown(event) {
      canvas.setPointerCapture(event.pointerId);
      last = null;
      waits = event.pointerType === "touch";
      if (waits) last = place(event);
      else slice(event);
    },
    pointermove(event) {
      if (!last) return;
      waits = false;
      slice(event);
    },
    pointerup(event) {
      if (waits) slice(event);
      drop();
    },
    pointercancel: drop,
  });
  return { destroy: unlisten };
}
