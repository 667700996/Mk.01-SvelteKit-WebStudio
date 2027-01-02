/**
 * Whether what has grown is what was meant. The error alone does not say: to close the mouth of a C
 * costs a handful of cells, hardly a tenth of its ink, and then it is an O. So the eyes are counted
 * as well, the paper that ink encloses, and the pieces that came to nothing or from nowhere.
 */
import { piecesOf, type Plan } from "./plan";

/** A word further off than this has not come out, whatever its eyes say. */
export const CLOSE = 0.15;
/** Paper enclosed by ink is an eye from so many cells on, and ink on its own a piece: less is a speck. */
const EYE = 3;

export interface Verdict {
  /**
   * How far it is from the drawing: the squared error of all cells, as a share of the drawing's own
   * squares. An empty dish is 1 off, one that is overrun more.
   */
  off: number;
  /** Openings that have closed, eyes that have filled up, and pieces that are not there. */
  closed: number;
  filled: number;
  lost: number;
  /** Pieces that are not in the drawing at all. */
  stray: number;
  right: boolean;
}

/**
 * A cell on the edge of a stroke is half ink. A drawing is only sure of what is an eye, or is none,
 * whether such cells are taken for ink or for paper: the mouth of a heavy e is narrower than that.
 */
const UNSURE = [0.35, 0.65] as const;

/** The patches of paper that no way leads out of, each a list of cells. Ink is solid from `level` on. */
export function eyesOf(solid: ArrayLike<number>, width: number, height: number, level = 0.5) {
  const seen = new Uint8Array(width * height);
  const eyes: number[][] = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || solid[start] >= level) continue;
    seen[start] = 1;
    const patch = [start];
    let open = false;
    for (const cell of patch) {
      const [x, y] = [cell % width, Math.floor(cell / width)];
      if (!x || !y || x === width - 1 || y === height - 1) open = true;
      // Straight on only: ink that touches at a corner is closed.
      for (const [u, v] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]) {
        const next = v * width + u;
        if (u < 0 || v < 0 || u >= width || v >= height || seen[next] || solid[next] >= level)
          continue;
        seen[next] = 1;
        patch.push(next);
      }
    }
    if (!open && patch.length >= EYE) eyes.push(patch);
  }
  return eyes;
}

export function judge(
  solid: ArrayLike<number>,
  { target, power, width, height }: Pick<Plan, "target" | "power" | "width" | "height">,
): Verdict {
  let sum = 0;
  for (let i = 0; i < target.length; i++)
    sum += (Math.min(1, Math.max(0, solid[i])) - target[i]) ** 2;
  const off = sum / Math.max(1, power);
  const [most, least] = UNSURE.map((level) => eyesOf(target, width, height, level));
  const grown = eyesOf(solid, width, height);
  /** Eyes of one that are in none of the other. */
  const without = (some: number[][], others: number[][]) => {
    const known = new Set(others.flat());
    return some.filter((eye) => !eye.some((cell) => known.has(cell))).length;
  };
  const lost = piecesOf(target, width, height).filter(
    (piece) => piece.filter((cell) => solid[cell] >= 0.5).length < piece.length / 2,
  ).length;
  const stray = piecesOf(solid, width, height).filter(
    (piece) => piece.length >= EYE && !piece.some((cell) => target[cell] >= 0.5),
  ).length;
  const closed = without(grown, [...most, ...least]);
  const sure = new Set(least.flat());
  const filled = without(
    most.filter((eye) => eye.some((cell) => sure.has(cell))),
    grown,
  );
  const right = off <= CLOSE && !(closed + filled + lost + stray);
  return { off, closed, filled, lost, stray, right };
}
