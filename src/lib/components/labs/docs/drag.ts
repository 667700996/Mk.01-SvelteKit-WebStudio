/** A number in the text that is dragged sideways, or moved with the keys of a slider. */
import type { Attachment } from "svelte/attachments";

interface Hold {
  start(): void;
  /** It is this far from where it went down. `fine` with Shift. */
  move(px: number, fine: boolean): void;
  end(): void;
  step(by: number): void;
  /** To the lowest, or the highest. */
  limit(side: 0 | 1): void;
}

const STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
  PageUp: 10,
  PageDown: -10,
};

export const drag =
  (hold: Hold): Attachment<HTMLElement> =>
  (node) => {
    let from: number | null = null;
    const down = (event: PointerEvent) => {
      if (event.button) return;
      hold.start();
      from = event.clientX;
      node.setPointerCapture(event.pointerId);
      event.preventDefault();
      node.focus({ preventScroll: true });
    };
    const move = (event: PointerEvent) => {
      if (from !== null) hold.move(event.clientX - from, event.shiftKey);
    };
    // The capture ends with the press, however that ends.
    const end = () => {
      if (from === null) return;
      from = null;
      hold.end();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Home") hold.limit(0);
      else if (event.key === "End") hold.limit(1);
      else if (event.key in STEPS) hold.step(STEPS[event.key]);
      else return;
      event.preventDefault();
    };
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointermove", move);
    node.addEventListener("lostpointercapture", end);
    node.addEventListener("keydown", key);
    return () => {
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("lostpointercapture", end);
      node.removeEventListener("keydown", key);
    };
  };
