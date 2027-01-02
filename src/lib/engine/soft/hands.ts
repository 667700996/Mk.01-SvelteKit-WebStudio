/**
 * The hand on the letters, a finger's or that of a button: which one it holds and where, and how far
 * it has led it. What it holds is part of the forces on the bench.
 */
import type { Mesh } from "../ground/mesh";
import type { Point } from "../ground/planar";
import { listen } from "../stage";
import type { Forces } from "./bench";
import { footOf } from "./depths";
import { gripped } from "./swing";
import type { Cast, Look } from "./work";

/** A hand does not pull a letter farther than this, in millimetres. */
const ARM = 130;
/** A finger may be so far beside the gel, in parts of the triangle that is next to it. */
const BESIDE = 0.05;

/** The place in a letter that lies under a point, or the nearest to it. */
export function under([x, y]: Point, { triangles }: Mesh, front: Float32Array) {
  let best = { inside: -Infinity, triangle: 0, s: 0, t: 0 };
  triangles.forEach(([a, b, c], triangle) => {
    const [ax, ay] = [front[3 * a], front[3 * a + 1]];
    const [bx, by] = [front[3 * b] - ax, front[3 * b + 1] - ay];
    const [cx, cy] = [front[3 * c] - ax, front[3 * c + 1] - ay];
    const twice = bx * cy - by * cx;
    const s = ((x - ax) * cy - (y - ay) * cx) / twice;
    const t = (bx * (y - ay) - by * (x - ax)) / twice;
    const inside = Math.min(s, t, 1 - s - t);
    if (inside > best.inside) best = { inside, triangle, s, t };
  });
  return best;
}

interface Letters {
  readonly casts: readonly (Cast | null)[];
  readonly shown: { looks: readonly (Look | null)[] };
}

export function createHands(
  canvas: HTMLCanvasElement,
  letters: Letters,
  forces: Pick<Forces, "grip">,
  on: {
    able(): boolean;
    /** From pixels of the page to millimetres. */
    placeAt(at: Point): Point;
    drawn(piece: number): Float32Array | undefined;
    changed(): void;
    led(): void;
  },
) {
  /** Where the place that is held was at first, and the hand. */
  let [held, from]: Point[] = [
    [0, 0],
    [0, 0],
  ];
  let finger: number | null = null;
  const feet = new WeakMap<Mesh, number>();

  const grab = (piece: number, at: Point) => {
    const [cast, look] = [letters.casts[piece], letters.shown.looks[piece]];
    if (!cast || !look) return false;
    const { triangle, s, t, inside } = under(at, cast.mesh, look.front);
    if (inside < -BESIDE) return false;
    const r = 1 - s - t;
    const { points, triangles } = cast.mesh;
    const [a, b, c] = triangles[triangle].map((p) => points[p]);
    const place = [0, 1].map((i) => r * a[i] + s * b[i] + t * c[i]) as [number, number];
    const shares = gripped(cast.mesh, place);
    // Where that place is now: the finger need not be in the very middle of what it holds.
    held = [0, 1].map((i) =>
      shares.reduce((sum, share, p) => sum + share * look.front[3 * p + i], 0),
    ) as [number, number];
    forces.grip = { piece, shares, to: held };
    from = at;
    on.changed();
    return true;
  };
  const lead = (to: Point) => {
    if (!forces.grip) return;
    const [x, y] = [to[0] - from[0], to[1] - from[1]];
    const share = Math.min(1, ARM / (Math.hypot(x, y) || 1));
    forces.grip.to = [held[0] + share * x, held[1] + share * y];
    on.led();
  };
  const letGo = () => {
    if (!forces.grip) return;
    forces.grip = null;
    on.changed();
  };
  /** A piece is easiest to move by its foot. It is always the same place of it. */
  const handle = (piece: number): Point => {
    const mesh = letters.casts[piece]?.mesh;
    const front = on.drawn(piece) ?? letters.shown.looks[piece]?.front;
    if (!front || !mesh) return [0, 0];
    const foot = feet.get(mesh) ?? footOf(mesh);
    feet.set(mesh, foot);
    return [front[3 * foot], front[3 * foot + 1]];
  };

  const pointOf = (event: PointerEvent) => {
    const { left, top } = canvas.getBoundingClientRect();
    return on.placeAt([event.clientX - left, event.clientY - top]);
  };
  const leave = (event: PointerEvent) => {
    if (event.pointerId === finger) letGo();
    finger = null;
  };
  const unlisten = listen(canvas, {
    pointerdown(event) {
      if (event.button || !on.able()) return;
      const at = pointOf(event);
      if (!letters.casts.some((_, piece) => grab(piece, at))) return;
      finger = event.pointerId;
      canvas.setPointerCapture(finger);
    },
    pointermove(event) {
      if (event.pointerId === finger) return lead(pointOf(event));
      if (event.buttons || event.pointerType !== "mouse") return;
      const at = pointOf(event);
      const isOver = letters.casts.some((cast, piece) => {
        const look = letters.shown.looks[piece];
        return cast && look && under(at, cast.mesh, look.front).inside > -BESIDE;
      });
      canvas.style.cursor = isOver && on.able() ? "grab" : "";
    },
    pointerup: leave,
    pointercancel: leave,
  });
  return {
    handle,
    /** Pulls at a piece by its foot, towards a place, unless it is held already. */
    pull(piece: number, to: Point) {
      if (forces.grip?.piece === piece || grab(piece, handle(piece))) lead(to);
    },
    letGo,
    destroy: unlisten,
  };
}
