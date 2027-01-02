/**
 * The hands on the stage. One that takes hold of the card pulls it along its rail, and one on the
 * magnifier paints the glass black. What a hand has taken hold of it keeps until it lets go.
 */
import type { Point } from "../ground/planar";
import { listen } from "../stage";
import type { Eye } from "./eye";
import { type Glass, HAND } from "./glass";
import type { Rail } from "./rail";
import { LENS } from "./room";

/** A hand as near to the card as this takes hold of it, in widths of the canvas. Any other calls it. */
const NEAR_BY = 0.2;

type Grip = { type: "card"; off: number } | { type: "lens"; last: Point };

export function createHands(
  canvas: HTMLCanvasElement,
  { eye, rail, glass }: { eye: Eye; rail: Rail; glass: Glass },
  params: { readonly away: number },
  on: { painted(): void; moved(): void },
) {
  let grip: Grip | null = null;
  let brush: [x: number, y: number, radius: number] | null = null;

  const at = (event: PointerEvent): Point => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  /** Where on the glass a hand is, if it is on the magnifier or has not let go of it. */
  const onGlass = (point: Point, held = false) => {
    const there = eye.onLens(point);
    const isOn = glass.many > 0 && (held || there.inside);
    brush = isOn ? [...there.at, (HAND * eye.lens()[2]) / LENS] : null;
    return isOn ? there.glass : null;
  };
  const paint = (from: Point, to: Point) => {
    glass.paint(from, to);
    on.painted();
  };
  const letGo = () => void (grip = null);

  const unlisten = listen(canvas, {
    pointerdown(event) {
      if (event.button) return;
      const point = at(event);
      const there = onGlass(point);
      rail.takeOver();
      if (there) {
        grip = { type: "lens", last: there };
        paint(there, there);
      } else {
        const off = point[0] - eye.cardX(params.away * 1000);
        grip = { type: "card", off: Math.abs(off) < NEAR_BY * canvas.clientWidth ? off : 0 };
      }
      canvas.setPointerCapture(event.pointerId);
      on.moved();
    },
    pointermove(event) {
      const point = at(event);
      // A hand that paints may leave the magnifier and come back.
      const there = onGlass(point, grip?.type === "lens");
      if (grip?.type === "lens" && there) {
        paint(grip.last, there);
        grip.last = there;
      }
      if (grip?.type === "card") rail.put(eye.cardUnder(point[0] - grip.off) / 1000);
      canvas.style.cursor = there ? "crosshair" : grip ? "grabbing" : "grab";
      on.moved();
    },
    pointerup: letGo,
    pointercancel: letGo,
    pointerleave() {
      brush = null;
      on.moved();
    },
  });
  return {
    get brush() {
      return brush;
    },
    destroy: unlisten,
  };
}
