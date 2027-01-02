/** What every scene asks of the canvas it is drawn on: the colours of the page, and the hand on it. */
import { luminance, readTokens, type RGB } from "./color";

/** By the names the shaders know them by. */
export interface Palette {
  uPaper: RGB;
  uInk: RGB;
  uAccent: RGB;
  /** 1 on dark paper, 0 on light. */
  uDark: number;
}

export function paletteOf(canvas: HTMLCanvasElement): Palette {
  const t = readTokens(canvas, { uPaper: "--bg-raised", uInk: "--fg", uAccent: "--accent" });
  return { ...t, uDark: luminance(t.uPaper) < 0.2 ? 1 : 0 };
}

type Listeners = {
  [Name in keyof HTMLElementEventMap]?: (event: HTMLElementEventMap[Name]) => void;
};

/** Returns the way to stop listening. */
export function listen(canvas: HTMLCanvasElement, listeners: Listeners) {
  const all = Object.entries(listeners) as [string, EventListener][];
  for (const [name, listener] of all) canvas.addEventListener(name, listener);
  return () => {
    for (const [name, listener] of all) canvas.removeEventListener(name, listener);
  };
}

/** A hand that pulls sideways: `pulled` hears how far it went, in widths of the canvas, as long as
 * there is something to pull. Returns the way to stop listening. */
export function listenToPull(
  canvas: HTMLCanvasElement,
  pulled: (by: number) => void,
  able = () => true,
) {
  let hand: { id: number; x: number } | null = null;
  const letGo = () => void (hand = null);
  return listen(canvas, {
    pointerdown(event) {
      if (event.button) return;
      hand = { id: event.pointerId, x: event.clientX };
      canvas.setPointerCapture(event.pointerId);
    },
    pointermove(event) {
      if (hand?.id !== event.pointerId || !able()) return;
      const by = (event.clientX - hand.x) / canvas.clientWidth;
      hand.x = event.clientX;
      pulled(by);
    },
    pointerup: letGo,
    pointercancel: letGo,
  });
}
