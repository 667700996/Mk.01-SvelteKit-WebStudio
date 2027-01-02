/**
 * A hand on the letters: every skin that a pointer enters is struck. A mouse plays at once. A
 * finger may be on its way down the page: it plays once it has moved sideways, or where it lifts.
 */
import { listen } from "../stage";

/** A finger that has moved less than this, in pixels, was a tap. */
const TAP = 10;

interface Pointer<Skin> {
  x: number;
  y: number;
  playing: boolean;
  last: Skin | null;
}

/** `under` says which skin is at a point of the canvas, from 0 to 1. Returns the way to stop. */
export function playByHand<Skin>(
  canvas: HTMLCanvasElement,
  under: (across: number, down: number) => Skin | null,
  strike: (skin: Skin, across: number, down: number) => void,
) {
  const pointers = new Map<number, Pointer<Skin>>();
  const play = (event: PointerEvent, pointer: Pointer<Skin>) => {
    const box = canvas.getBoundingClientRect();
    const across = (event.clientX - box.left) / box.width;
    const down = (event.clientY - box.top) / box.height;
    const found = under(across, down);
    if (found && found !== pointer.last) strike(found, across, down);
    pointer.last = found;
  };
  return listen(canvas, {
    pointerdown(event: PointerEvent) {
      if (!(event.buttons & 1)) return;
      const playing = event.pointerType !== "touch";
      const pointer = { x: event.clientX, y: event.clientY, playing, last: null };
      pointers.set(event.pointerId, pointer);
      if (playing) play(event, pointer);
    },
    pointermove(event: PointerEvent) {
      const pointer = pointers.get(event.pointerId);
      if (!pointer) return;
      if (!(event.buttons & 1)) return void pointers.delete(event.pointerId);
      const across = Math.abs(event.clientX - pointer.x);
      pointer.playing ||= across > TAP && across > Math.abs(event.clientY - pointer.y);
      if (pointer.playing) play(event, pointer);
    },
    pointerup(event: PointerEvent) {
      const pointer = pointers.get(event.pointerId);
      pointers.delete(event.pointerId);
      if (!pointer || pointer.playing) return;
      if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) <= TAP)
        play(event, pointer);
    },
    pointercancel(event: PointerEvent) {
      pointers.delete(event.pointerId);
    },
  });
}
