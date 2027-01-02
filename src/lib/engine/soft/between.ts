/**
 * The letters as they are drawn: between two moments of the bench, and, as long as their moulds are
 * still looked for, on the way from one find to the next. It keeps where each was drawn last.
 */
import type { Mesh } from "../ground/mesh";
import type { Passing } from "./bench";
import type { Shape } from "./picture";
import { asWritten } from "./work";

/** How quickly a letter that is still looked for takes the shape that was found last, in 1/s. */
const EASE = 7;

/** Between two moments, on a curve through the one before them and the one after them. */
function mixed(
  { last, from, to, after, along: s }: Passing,
  piece: number,
  part: "front" | "apart",
): Float32Array {
  const [p, a, b, q] = [last, from, to, after].map(({ looks }) => looks[piece]![part]);
  if (!s) return a;
  const [before, next] = [-0.5 * s * (1 - s) ** 2, -0.5 * s * s * (1 - s)];
  const end = s * s * (3 - 2 * s);
  return a.map((v, i) => (1 - end) * v + end * b[i] + before * (p[i] - b[i]) + next * (q[i] - v));
}

export function createBetween() {
  let drawn: (Float32Array | undefined)[] = [];
  /** The letters on the way to the newest mould that was found for them. */
  let eased: (Float32Array | undefined)[] = [];
  return {
    clear() {
      [drawn, eased] = [[], []];
    },
    drawn: (piece: number) => drawn[piece],
    /** All that can be drawn. A mould is found in leaps: in `easing` seconds the eye sees them as one
     * way. Without them everything is where it is. */
    shapes(passing: Passing, meshes: readonly (Mesh | null)[], easing: number | null) {
      return meshes.flatMap((mesh, piece): Shape[] => {
        if (!mesh || !passing.from.looks[piece]) return [];
        let at = mixed(passing, piece, "front");
        if (easing !== null) {
          const was = eased[piece] ?? asWritten(mesh);
          const share = 1 - Math.exp(-easing * EASE);
          at = eased[piece] = was.map((v, i) => v + share * (at[i] - v));
        }
        drawn[piece] = at;
        return [{ mesh, at, apart: mixed(passing, piece, "apart") }];
      });
    },
  };
}
