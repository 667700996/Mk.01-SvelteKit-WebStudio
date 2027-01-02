/** A hand on the picture: to the side it walks round the table, and up or down it moves the glass. */
import { listen } from "../stage";

/** Degrees for each pixel, and how far round it goes. */
const DEGREES = 0.25;
const ROUND = 60;
/** Millimetres for each pixel. */
const MILLIMETRES = 0.4;

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

/** Writes into the parameters, in whole steps as the sliders do. Returns the way to let go of it. */
export function createHand(
  canvas: HTMLCanvasElement,
  params: { turn: number; distance: number },
  range: { min: number; max: number },
  on: { taken(): void; moved(): void },
) {
  const hands = new Map<number, { x: number; y: number; turn: number; distance: number }>();
  const letGo = (event: PointerEvent) => void hands.delete(event.pointerId);
  return listen(canvas, {
    pointerdown(event) {
      if (!(event.buttons & 1)) return;
      const { turn, distance } = params;
      hands.set(event.pointerId, { x: event.clientX, y: event.clientY, turn, distance });
      canvas.setPointerCapture(event.pointerId);
      on.taken();
    },
    pointermove(event) {
      const hand = hands.get(event.pointerId);
      if (!hand || hands.size > 1) return;
      // Not rounded in here, so that nothing of a slow hand is lost.
      hand.turn = clamp(hand.turn - (event.clientX - hand.x) * DEGREES, -ROUND, ROUND);
      hand.distance = clamp(
        hand.distance - (event.clientY - hand.y) * MILLIMETRES,
        range.min,
        range.max,
      );
      [hand.x, hand.y] = [event.clientX, event.clientY];
      params.turn = Math.round(hand.turn);
      // A finger that moves up or down is on its way through the page.
      if (event.pointerType !== "touch") params.distance = Math.round(hand.distance);
      on.moved();
    },
    pointerup: letGo,
    pointercancel: letGo,
  });
}
