/**
 * Optimal transport: the cheapest way to move one pile of light into another.
 *
 * Even light falls on a pane; a word should appear on the table. Many maps
 * would carry the first to the second. The one that moves the light least, as
 * the square of the distance, is the gradient of a convex function (Brenier,
 * 1991): it never folds or crosses itself, so a single smooth piece of glass
 * can do it.
 *
 * Found here by the back-and-forth method (Jacobs & Léger, 2020). Both piles
 * have a potential; each is improved in turn by one step along the slope of
 * the dual problem, and handed to the other side through the c-transform,
 * which costs one pass along the rows and one along the columns.
 */
import { solvePoisson } from "./cosine";

export interface Grid {
  width: number;
  height: number;
}

/** Cells are 1 / height across: the domain is width / height long and 1 high. */
const sideOf = ({ height }: Grid) => 1 / height;

/**
 * min over j of ½(x − xⱼ)² − f(xⱼ), at every x of the same line: the lower
 * envelope of as many parabolas (Felzenszwalb & Huttenlocher, 2012).
 */
function envelope(
  from: Float64Array,
  to: Float64Array,
  start: number,
  step: number,
  n: number,
  side: number,
  hull: Int32Array,
  meets: Float64Array,
) {
  const scale = 1 / (side * side); // in cells: ½(i − j)² − f · scale
  let last = 0;
  hull[0] = 0;
  meets[0] = -Infinity;
  meets[1] = Infinity;
  for (let j = 1; j < n; j++) {
    const height = j * j - 2 * scale * from[start + j * step];
    for (;;) {
      const i = hull[last];
      const at = (height - (i * i - 2 * scale * from[start + i * step])) / (2 * (j - i));
      if (at > meets[last] || last === 0) {
        if (at > meets[last]) last += 1;
        hull[last] = j;
        meets[last] = last === 0 ? -Infinity : at;
        meets[last + 1] = Infinity;
        break;
      }
      last -= 1;
    }
  }
  for (let i = 0, k = 0; i < n; i++) {
    while (meets[k + 1] < i) k += 1;
    const j = hull[k];
    to[start + i * step] = (0.5 * (i - j) ** 2) / scale - from[start + j * step];
  }
}

/** φᶜ(x) = min over y of ½|x − y|² − φ(y), on the grid. */
export function cTransform(phi: Float64Array, grid: Grid, out = new Float64Array(phi.length)) {
  const { width, height } = grid;
  const side = sideOf(grid);
  const n = Math.max(width, height);
  const hull = new Int32Array(n + 1);
  const meets = new Float64Array(n + 2);
  const half = new Float64Array(phi.length);
  for (let y = 0; y < height; y++) envelope(phi, half, y * width, 1, width, side, hull, meets);
  // The second pass takes −f, so that the two minima compose.
  for (let i = 0; i < half.length; i++) half[i] = -half[i];
  for (let x = 0; x < width; x++) envelope(half, out, x, width, height, side, hull, meets);
  return out;
}

/** How far each corner of the grid moves under x ↦ x − ∇ψ(x), in cells. Edges stay on edges. */
export function displacement(psi: Float64Array, { width, height }: Grid) {
  const across = width + 1;
  const dx = new Float64Array(across * (height + 1));
  const dy = new Float64Array(across * (height + 1));
  const scale = height * height; // ∇ψ over the side of a cell, in cells
  for (let y = 0; y <= height; y++) {
    const [top, bottom] = [Math.max(0, y - 1) * width, Math.min(height - 1, y) * width];
    for (let x = 0; x <= width; x++) {
      const [left, right] = [Math.max(0, x - 1), Math.min(width - 1, x)];
      const [a, b] = [psi[top + left], psi[top + right]];
      const [c, d] = [psi[bottom + left], psi[bottom + right]];
      dx[y * across + x] = (-(b - a + d - c) / 2) * scale;
      dy[y * across + x] = (-(c - a + d - b) / 2) * scale;
    }
  }
  return { dx, dy };
}

/**
 * Carries `mass` along x ↦ x − ∇ψ(x). Each cell travels as a patch, stretched
 * between its moved corners, and is sampled at least once per cell it covers.
 */
export function pushForward(
  mass: Float64Array,
  psi: Float64Array,
  grid: Grid,
  out = new Float64Array(mass.length),
) {
  const { width, height } = grid;
  const { dx, dy } = displacement(psi, grid);
  const across = width + 1;
  out.fill(0);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const m = mass[y * width + x];
      if (m === 0) continue;
      const a = y * across + x;
      const c = a + across;
      const [ax, bx, cx, ex] = [dx[a], dx[a + 1], dx[c], dx[c + 1]];
      const [ay, by, cy, ey] = [dy[a], dy[a + 1], dy[c], dy[c + 1]];
      const wide = Math.max(Math.abs(1 + bx - ax), Math.abs(1 + ex - cx), Math.abs(by - ay));
      const tall = Math.max(Math.abs(1 + cy - ay), Math.abs(1 + ey - by), Math.abs(cx - ax));
      const [m1, m2] = [Math.min(64, Math.ceil(wide) + 1), Math.min(64, Math.ceil(tall) + 1)];
      const share = m / (m1 * m2);
      for (let j = 0; j < m2; j++) {
        const v = (j + 0.5) / m2;
        for (let i = 0; i < m1; i++) {
          const u = (i + 0.5) / m1;
          const [p, q, r, s] = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v];
          const px = x + u + ax * p + bx * q + cx * r + ex * s - 0.5;
          const py = y + v + ay * p + by * q + cy * r + ey * s - 0.5;
          const fx = Math.min(width - 1, Math.max(0, px));
          const fy = Math.min(height - 1, Math.max(0, py));
          const x0 = Math.min(width - 2, Math.floor(fx));
          const y0 = Math.min(height - 2, Math.floor(fy));
          const [tx, ty] = [fx - x0, fy - y0];
          const at = y0 * width + x0;
          out[at] += share * (1 - tx) * (1 - ty);
          out[at + 1] += share * tx * (1 - ty);
          out[at + width] += share * (1 - tx) * ty;
          out[at + width + 1] += share * tx * ty;
        }
      }
    }
  return out;
}

/** Scaled so that a cell holds 1 on average. */
export function normalise(density: Float64Array) {
  let sum = 0;
  for (const d of density) sum += d;
  const scale = density.length / sum;
  return density.map((d) => d * scale);
}

function halve(field: Float64Array, { width, height }: Grid) {
  const [w, h] = [width / 2, height / 2];
  const out = new Float64Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const at = 2 * y * width + 2 * x;
      out[y * w + x] = (field[at] + field[at + 1] + field[at + width] + field[at + width + 1]) / 4;
    }
  return out;
}

function double(field: Float64Array, { width, height }: Grid) {
  const [w, h] = [width * 2, height * 2];
  const out = new Float64Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = Math.min(height - 1, Math.max(0, (y + 0.5) / 2 - 0.5));
    const y0 = Math.min(height - 2, Math.floor(fy));
    for (let x = 0; x < w; x++) {
      const fx = Math.min(width - 1, Math.max(0, (x + 0.5) / 2 - 0.5));
      const x0 = Math.min(width - 2, Math.floor(fx));
      const [tx, ty] = [fx - x0, fy - y0];
      const at = y0 * width + x0;
      const top = field[at] * (1 - tx) + field[at + 1] * tx;
      const bottom = field[at + width] * (1 - tx) + field[at + width + 1] * tx;
      out[y * w + x] = top * (1 - ty) + bottom * ty;
    }
  }
  return out;
}

export interface TransportStep extends Grid {
  /** Rounds so far, over all grids, and how many are planned. */
  round: number;
  rounds: number;
  /** The light still in the wrong place, as a share of all of it. */
  misplaced: number;
  /** Potential on the pane: a cell at x sends its light to x − ∇ψ(x). */
  psi: Float64Array;
}

/** The part of a gain that a step of this length should bring, and what to do otherwise. */
const [LEAST, MOST, SCALE] = [0.25, 0.75, 0.8];

/**
 * Finds ψ that carries even light into `target`, on a coarse grid first and
 * on ever finer ones after it. Yields after every round, so the caller can
 * draw it, stop it, or simply take the last.
 */
export function* transport(
  target: Float64Array,
  grid: Grid,
  { coarsest = 32, rounds = 6, enough = 0.004 } = {},
): Generator<TransportStep, void, void> {
  const levels = [{ ...grid, nu: normalise(target) }];
  while (Math.min(levels[0].width, levels[0].height) > coarsest)
    levels.unshift({
      width: levels[0].width / 2,
      height: levels[0].height / 2,
      nu: halve(levels[0].nu, levels[0]),
    });

  let phi: Float64Array | null = null;
  let round = 0;
  for (const [index, level] of levels.entries()) {
    const { width, height, nu } = level;
    const n = width * height;
    const side = sideOf(level);
    const mu = new Float64Array(n).fill(1);
    phi = phi ? double(phi, levels[index - 1]) : new Float64Array(n);
    let psi = cTransform(phi, level);
    const pushed = new Float64Array(n);
    // Light that a dense target attracts moves fast, so the denser it is, the shorter the step.
    let step = 4 / nu.reduce((a, b) => Math.max(a, b), 1);

    /** One step up the dual on the side of `potential`; returns the light that is not yet home. */
    const climb = (
      potential: Float64Array,
      other: Float64Array,
      here: Float64Array,
      there: Float64Array,
    ) => {
      pushForward(there, other, level, pushed);
      const slope = new Float64Array(n);
      let astray = 0;
      for (let i = 0; i < n; i++) {
        slope[i] = here[i] - pushed[i];
        astray += Math.abs(slope[i]);
      }
      const direction = slope.slice();
      solvePoisson(direction, width, height, side);
      let square = 0;
      for (let i = 0; i < n; i++) square += direction[i] * slope[i];
      square /= n;
      const next = new Float64Array(n);
      for (let i = 0; i < n; i++) next[i] = potential[i] + step * direction[i];
      return { next, square, astray: astray / (2 * n) };
    };
    const dual = (a: Float64Array, b: Float64Array, onA: Float64Array, onB: Float64Array) => {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += a[i] * onA[i] + b[i] * onB[i];
      return sum / n;
    };
    const learn = (gain: number, square: number) => {
      if (gain > MOST * step * square) step /= SCALE;
      else if (gain < LEAST * step * square) step *= SCALE;
    };

    let worth = dual(phi, psi, nu, mu);
    for (let i = 0; i < rounds; i++) {
      const one = climb(phi, psi, nu, mu);
      phi = one.next;
      psi = cTransform(phi, level);
      let now = dual(phi, psi, nu, mu);
      learn(now - worth, one.square);
      worth = now;

      phi = cTransform(psi, level);
      const two = climb(psi, phi, mu, nu);
      psi = two.next;
      phi = cTransform(psi, level);
      now = dual(phi, psi, nu, mu);
      learn(now - worth, two.square);
      worth = now;
      // Twice transformed, ½x² − ψ is convex to the last digit: no two rays cross.
      psi = cTransform(phi, level);

      round += 1;
      yield {
        width,
        height,
        round,
        rounds: (levels.length - index - 1) * rounds + round + rounds - 1 - i,
        misplaced: one.astray,
        psi,
      };
      if (one.astray < enough) break;
    }
  }
}
