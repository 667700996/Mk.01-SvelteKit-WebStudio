/**
 * Where the eye stands before the bench, and what lies under a place on the canvas: the card on its
 * rail, or the glass in the magnifier. Distances from the pane are in micrometres, as everywhere in
 * the light; places on the canvas are in pixels of the page.
 */
import type { Point } from "../ground/planar";
import { type Camera, cameraAt, project } from "../view";
import { cardAt } from "./light";
import { FAR, LENS, NEAR, SQUEEZED, TABLE } from "./room";

/** From the side and from above, in radians: so that one sees the beam, and can read the card. */
const TURNED = 0.62;
const RAISED = 0.2;
/** From near by, so that the beam grows towards the eye, and with room for the readouts above. */
const STAND = { label: 46, most: 0.14, far: 3.4 };

const [s, c] = [Math.sin(TURNED), Math.cos(TURNED)];
const [t, u] = [Math.sin(RAISED), Math.cos(RAISED)];
const AXES = [
  [c, 0, s],
  [-s * t, u, c * t],
  [s * u, t, -c * u],
];
const drawnAt = (away: number) => (away / 1000) * SQUEEZED;

interface OnLens {
  at: Point;
  /** What is seen there: a place on the pane, where its sides go from 0 to 1. */
  glass: Point;
  inside: boolean;
}

export function createEye(canvas: HTMLCanvasElement) {
  /** The card grows on its way. The eye steps back for it, but only half as far. */
  const camera = (away: number): Camera => {
    const reach = Math.sqrt(away * FAR);
    const [wide, tall] = cardAt(reach).map((side) => (0.56 * side) / 1000);
    const corners = [-wide, wide].flatMap((x) =>
      [-0.8 * TABLE, tall].map((y) => [x, y, drawnAt(reach)] as const),
    );
    return cameraAt(
      canvas,
      { look: AXES, middle: [0, 0, drawnAt(reach) / 2] },
      [...corners, [-4, -0.8 * TABLE, -2], [-4, 4, -2]],
      STAND,
    );
  };
  const lens = (): [x: number, y: number, radius: number] => {
    const side = Math.min(canvas.width, canvas.height);
    const radius = (canvas.width > 1.3 * canvas.height ? 0.16 : 0.13) * side;
    const edge = 0.05 * side;
    return [canvas.width - radius - edge, radius + edge, radius];
  };
  /** How far to the right a card is seen that stands so far away. */
  const cardX = (away: number) => project(camera(away), canvas, [0, 0, drawnAt(away)])[0];
  return {
    camera,
    lens,
    cardX,
    /** How far away the card has to be to be seen there: halved until it is found. */
    cardUnder(x: number) {
      let [near, far] = [NEAR, FAR];
      for (let i = 0; i < 20; i++) {
        const middle = (near + far) / 2;
        if (cardX(middle) < x) near = middle;
        else far = middle;
      }
      return near;
    },
    onLens([x, y]: Point): OnLens {
      const [mx, my, radius] = lens();
      const ratio = canvas.width / canvas.clientWidth;
      const [dx, dy] = [x * ratio - mx, canvas.height - y * ratio - my];
      return {
        at: [mx + dx, my + dy],
        glass: [0.5 + (LENS * dx) / radius, 0.5 + (LENS * dy) / radius],
        inside: Math.hypot(dx, dy) <= radius,
      };
    },
  };
}
export type Eye = ReturnType<typeof createEye>;
