/**
 * From a map of where light should land to a piece of glass that sends it
 * there, and back again to check.
 *
 * The pane is flat on top, where the light comes in, and shaped underneath.
 * Each point of the underside must turn its ray towards a known spot on the
 * table. Snell's law, solved for the surface instead of the ray, gives the
 * slope that does it; the surface with those slopes is one Poisson equation
 * away. Nothing here is a thin-lens approximation. The idea of shaping a pane
 * by optimal transport is Schwartzburg et al.'s (2014).
 *
 * Lengths are millimetres. The table is z = 0 and light falls along −z.
 */
import { solvePoisson } from "./cosine";
import { displacement, type Grid } from "./transport";
import type { Glass } from "./glass";

/** Rounds of "shape it, then aim again from where the surface now is". */
const AIMS = 4;

/**
 * The height of the underside above its mean, one number per cell, for light
 * that should leave the cell at x and land at x − ∇ψ(x).
 */
export function shapeLens(psi: Float64Array, grid: Grid, glass: Glass): Float64Array {
  const { width, height } = grid;
  const cell = glass.across / width;
  const { dx, dy } = displacement(psi, grid);
  const across = width + 1;
  let relief = new Float64Array(width * height);
  // Slopes live between cells, where a difference of heights is exact.
  const sx = new Float64Array(across * height);
  const sy = new Float64Array(width * (height + 1));

  for (let aim = 0; aim < AIMS; aim++) {
    /** Slopes that a point needs for its light to land `mx, my` further on. */
    const slope = (mx: number, my: number, z: number): [number, number] => {
      const drop = glass.focus + z;
      const far = Math.sqrt(mx * mx + my * my + drop * drop);
      const bend = glass.index - drop / far;
      return [-mx / far / bend, -my / far / bend];
    };
    for (let y = 0; y < height; y++)
      for (let x = 1; x < width; x++) {
        const at = y * across + x;
        const mx = ((dx[at] + dx[at + across]) / 2) * cell;
        const my = ((dy[at] + dy[at + across]) / 2) * cell;
        sx[at] = slope(mx, my, (relief[y * width + x - 1] + relief[y * width + x]) / 2)[0];
      }
    for (let y = 1; y < height; y++)
      for (let x = 0; x < width; x++) {
        const at = y * across + x;
        const mx = ((dx[at] + dx[at + 1]) / 2) * cell;
        const my = ((dy[at] + dy[at + 1]) / 2) * cell;
        sy[y * width + x] = slope(
          mx,
          my,
          (relief[(y - 1) * width + x] + relief[y * width + x]) / 2,
        )[1];
      }
    const next = new Float64Array(width * height);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        next[y * width + x] =
          -(
            sx[y * across + x + 1] -
            sx[y * across + x] +
            sy[(y + 1) * width + x] -
            sy[y * width + x]
          ) / cell;
    solvePoisson(next, width, height, cell);
    relief = next;
  }
  return relief;
}

export interface TraceOptions {
  rays: number;
  /** From the underside to the table. The glass is made for `focus`. */
  distance?: number;
  /** Degrees across of the light, as seen from the pane. */
  size?: number;
  random?: () => number;
}

/** A surface through heights on a grid, smooth to its first derivative (Catmull–Rom), mirrored at its edges. */
function surfaceOf(relief: ArrayLike<number>, { width, height }: Grid, cell: number) {
  const edge = (i: number, n: number) => (i < 0 ? -1 - i : i >= n ? 2 * n - 1 - i : i);
  const [wx, wy, vx, vy] = [0, 1, 2, 3].map(() => new Float64Array(4));
  const weigh = (t: number, w: Float64Array, v: Float64Array) => {
    const t2 = t * t;
    const t3 = t2 * t;
    w[0] = (-t3 + 2 * t2 - t) / 2;
    w[1] = (3 * t3 - 5 * t2 + 2) / 2;
    w[2] = (-3 * t3 + 4 * t2 + t) / 2;
    w[3] = (t3 - t2) / 2;
    v[0] = (-3 * t2 + 4 * t - 1) / 2;
    v[1] = (9 * t2 - 10 * t) / 2;
    v[2] = (-9 * t2 + 8 * t + 1) / 2;
    v[3] = (3 * t2 - 2 * t) / 2;
  };
  /** The last point asked about: its height, and the slopes there. */
  const point = { z: 0, sx: 0, sy: 0 };
  /** False beyond the rim. */
  const at = (x: number, y: number) => {
    const gx = x / cell - 0.5;
    const gy = y / cell - 0.5;
    if (gx < -0.5 || gy < -0.5 || gx > width - 0.5 || gy > height - 0.5) return false;
    const i = Math.floor(gx);
    const j = Math.floor(gy);
    weigh(gx - i, wx, vx);
    weigh(gy - j, wy, vy);
    let z = 0;
    let sx = 0;
    let sy = 0;
    for (let b = 0; b < 4; b++) {
      const row = edge(j - 1 + b, height) * width;
      let level = 0;
      let slope = 0;
      for (let a = 0; a < 4; a++) {
        const h = relief[row + edge(i - 1 + a, width)];
        level += h * wx[a];
        slope += h * vx[a];
      }
      z += level * wy[b];
      sx += slope * wy[b];
      sy += level * vy[b];
    }
    point.z = z;
    point.sx = sx / cell;
    point.sy = sy / cell;
    return true;
  };
  return { point, at };
}

/** A direction, or a normal. */
type Vector = [number, number, number];

/**
 * Snell's law for unit vectors, written into `out`: `n` points against the
 * ray, `ratio` is n₁ / n₂. False when the light is reflected inside instead.
 */
export function refract(d: Vector, n: Vector, ratio: number, out: Vector) {
  const cos = -(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]);
  const k = 1 - ratio * ratio * (1 - cos * cos);
  if (k < 0) return false;
  const along = ratio * cos - Math.sqrt(k);
  for (let i = 0; i < 3; i++) out[i] = ratio * d[i] + along * n[i];
  return true;
}

/**
 * Drops rays on the pane at random and follows each through both surfaces to
 * the table. It shares no step with `shapeLens`: it is given heights, and
 * refracts vectors. Returns the light per cell of the table, 1 on average.
 */
export function trace(
  relief: ArrayLike<number>,
  grid: Grid,
  glass: Glass,
  { rays, distance = glass.focus, size = 0, random = Math.random }: TraceOptions,
  on: Grid = grid,
): Float64Array {
  const cell = glass.across / grid.width;
  const deep = cell * grid.height;
  const landed = new Float64Array(on.width * on.height);
  const { point, at } = surfaceOf(relief, grid, cell);
  const wide = Math.tan(((size / 2) * Math.PI) / 180);
  const light: Vector = [0, 0, -1];
  const inside: Vector = [0, 0, -1];
  const out: Vector = [0, 0, -1];
  const normal: Vector = [0, 0, 1];
  const up: Vector = [0, 0, 1];
  for (let ray = 0; ray < rays; ray++) {
    const px = random() * glass.across;
    const py = random() * deep;
    if (wide > 0) {
      const r = wide * Math.sqrt(random());
      const a = 2 * Math.PI * random();
      const length = Math.sqrt(r * r + 1);
      light[0] = (r * Math.cos(a)) / length;
      light[1] = (r * Math.sin(a)) / length;
      light[2] = -1 / length;
    }
    refract(light, up, 1 / glass.index, inside);
    // Where a slanting ray meets the underside depends on how low that is: two looks settle it.
    let qx = px;
    let qy = py;
    let met = at(qx, qy);
    for (let look = 0; look < 2 && met && wide > 0; look++) {
      const down = (glass.thick - point.z) / -inside[2];
      qx = px + inside[0] * down;
      qy = py + inside[1] * down;
      met = at(qx, qy);
    }
    if (!met) continue;
    const length = Math.sqrt(point.sx * point.sx + point.sy * point.sy + 1);
    normal[0] = -point.sx / length;
    normal[1] = -point.sy / length;
    normal[2] = 1 / length;
    if (!refract(inside, normal, glass.index, out)) continue;
    const fall = (distance + point.z) / -out[2];
    const x = Math.floor(((qx + out[0] * fall) / glass.across) * on.width);
    const y = Math.floor(((qy + out[1] * fall) / deep) * on.height);
    if (x >= 0 && y >= 0 && x < on.width && y < on.height) landed[y * on.width + x] += 1;
  }
  const scale = landed.length / rays;
  return landed.map((l) => l * scale);
}

/** Pearson's correlation of two pictures. */
export function correlation(a: ArrayLike<number>, b: ArrayLike<number>) {
  const n = a.length;
  let [ma, mb] = [0, 0];
  for (let i = 0; i < n; i++) {
    ma += a[i] / n;
    mb += b[i] / n;
  }
  let [aa, bb, ab] = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    aa += (a[i] - ma) ** 2;
    bb += (b[i] - mb) ** 2;
    ab += (a[i] - ma) * (b[i] - mb);
  }
  return ab / Math.sqrt(aa * bb || 1);
}

/** Averages blocks of cells: `by` × `by` become one. */
export function shrink(field: ArrayLike<number>, { width, height }: Grid, by: number) {
  const [w, h] = [Math.floor(width / by), Math.floor(height / by)];
  const out = new Float64Array(w * h);
  for (let y = 0; y < h * by; y++)
    for (let x = 0; x < w * by; x++)
      out[Math.floor(y / by) * w + Math.floor(x / by)] += field[y * width + x] / (by * by);
  return out;
}
