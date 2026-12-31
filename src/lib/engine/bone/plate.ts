/**
 * How a flat plate gives under a load: linear elasticity in plane stress.
 *
 * The plate is a grid of square cells, each with its own stiffness between 0 and 1, and the
 * unknowns are how far every corner moves. Conjugate gradients solve for them, and one pass of
 * multigrid stands in for the inverse: the same plate on grids two, four, eight… times coarser,
 * where a bend that spans the whole plate is only a few cells long. The coarse plates are the
 * exact Galerkin products of the fine one, so thin struts in empty space do not upset them.
 *
 * O. Amir, N. Aage and B. S. Lazarov, "On multigrid-CG for efficient topology optimization," 2014.
 */
export const POISSON = 1 / 3;

/** Corners of a cell in order: (0,0), (1,0), (1,1), (0,1). */
const CORNERS = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const;

/** Strain (xx, yy, xy) at a point of the unit cell, for each of the eight corner moves. */
export function strainAt(x: number, y: number) {
  const b = [new Float64Array(8), new Float64Array(8), new Float64Array(8)];
  CORNERS.forEach(([cx, cy], i) => {
    const dx = (cx ? 1 : -1) * (cy ? y : 1 - y);
    const dy = (cy ? 1 : -1) * (cx ? x : 1 - x);
    b[0][2 * i] = dx;
    b[1][2 * i + 1] = dy;
    b[2][2 * i] = dy;
    b[2][2 * i + 1] = dx;
  });
  return b;
}

/** Energy of a cell of stiffness 1 as an 8 × 8 form, from its strain at one point. */
export function energyAt(x: number, y: number) {
  const [xx, yy, xy] = strainAt(x, y);
  const scale = 1 / (1 - POISSON ** 2);
  const k = new Float64Array(64);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++)
      k[8 * i + j] =
        scale *
        (xx[i] * xx[j] +
          yy[i] * yy[j] +
          POISSON * (xx[i] * yy[j] + yy[i] * xx[j]) +
          ((1 - POISSON) / 2) * xy[i] * xy[j]);
  return k;
}

/** The stiffness of one solid cell: its energy over the four Gauss points, which is exact here. */
export const CELL = (() => {
  const k = new Float64Array(64);
  const g = 0.5 / Math.sqrt(3);
  for (const x of [0.5 - g, 0.5 + g])
    for (const y of [0.5 - g, 0.5 + g]) energyAt(x, y).forEach((v, i) => (k[i] += v / 4));
  return k;
})();

/** How much of each corner of a coarse cell a corner of its child sees. Children go by row. */
const SHARES = [0, 1, 2, 3].map((child) =>
  CORNERS.map(([x, y]) => {
    const u = ((child & 1) + x) / 2;
    const v = ((child >> 1) + y) / 2;
    return CORNERS.map(([cx, cy]) => (cx ? u : 1 - u) * (cy ? v : 1 - v));
  }),
);

/** Adds a child's stiffness to that of the coarse cell it lies in. */
function gather(
  into: Float64Array,
  at: number,
  child: Float64Array,
  from: number,
  shares: number[][],
  scale = 1,
) {
  for (let m = 0; m < 4; m++)
    for (let a = 0; a < 4; a++) {
      const left = shares[m][a] * scale;
      if (!left) continue;
      for (let n = 0; n < 4; n++)
        for (let b = 0; b < 4; b++) {
          const w = left * shares[n][b];
          if (!w) continue;
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < 2; j++)
              into[at + 8 * (2 * a + i) + 2 * b + j] +=
                w * child[from + 8 * (2 * m + i) + 2 * n + j];
        }
    }
}

const FAMILY = SHARES.map((shares) => {
  const k = new Float64Array(64);
  gather(k, 0, CELL, 0, shares);
  return k;
});

interface Level {
  nx: number;
  ny: number;
  /** Corners in a row, with one spare on either side so that no edge needs care. */
  row: number;
  /** 8 × 8 per cell; the finest level needs only its stiffnesses. */
  cells: Float64Array;
  /** Nine 2 × 2 blocks per corner: how the corner pulls on itself and its neighbours. */
  pull: Float64Array;
  /** The middle block, inverted. */
  settle: Float64Array;
  x: Float64Array;
  f: Float64Array;
  r: Float64Array;
}

/** A corner that is held: how hard, sideways and upwards. */
export interface Spring {
  x: number;
  y: number;
  hold: number;
}

/** A corner that is pushed. */
export interface Plate {
  readonly nx: number;
  readonly ny: number;
  /** Index of the sideways move of a corner; the upward one is next to it. */
  at(x: number, y: number): number;
  /** An empty field of corner moves. */
  field(): Float64Array;
  /** Sets what the plate is made of, cell by cell, and where it is held. */
  make(stiffness: Float32Array | Float64Array, springs: Spring[]): void;
  /** Moves `u` until the forces balance to within `close` of the load. Returns the rounds it took. */
  solve(u: Float64Array, load: Float64Array, close?: number, most?: number): number;
  /** Twice the energy in each cell, had it stiffness 1. Adds to `into`. */
  energy(u: Float64Array, into: Float64Array): void;
}

export function createPlate(nx: number, ny: number): Plate {
  const levels: Level[] = [];
  for (let w = nx, h = ny; ; w /= 2, h /= 2) {
    const size = (w + 3) * (h + 3);
    levels.push({
      nx: w,
      ny: h,
      row: w + 3,
      cells: new Float64Array(levels.length ? 64 * w * h : 0),
      pull: new Float64Array(36 * size),
      settle: new Float64Array(4 * size),
      x: new Float64Array(2 * size),
      f: new Float64Array(2 * size),
      r: new Float64Array(2 * size),
    });
    if (w % 2 || h % 2 || (w + 1) * (h + 1) <= 60) break;
  }
  const finest = levels[0];
  const coarsest = levels[levels.length - 1];
  const spot = (l: Level, x: number, y: number) => (y + 1) * l.row + x + 1;

  // Where each of the 64 numbers of a cell goes, seen from the pulls of its first corner.
  const homes = levels.map((l) =>
    Int32Array.from({ length: 64 }, (_, i) => {
      const [[ax, ay], [bx, by]] = [CORNERS[i >> 4], CORNERS[(i & 7) >> 1]];
      const near = 4 * (3 * (by - ay + 1) + bx - ax + 1);
      return 36 * (ay * l.row + ax) + near + 2 * ((i >> 3) & 1) + (i & 1);
    }),
  );
  /** Writes a cell's stiffness into the pulls between its four corners. */
  const place = (d: number, x: number, y: number, k: Float64Array, from: number, scale: number) => {
    const { pull } = levels[d];
    const home = homes[d];
    const node = 36 * spot(levels[d], x, y);
    for (let i = 0; i < 64; i++) pull[node + home[i]] += scale * k[from + i];
  };

  const invert = (l: Level) => {
    for (let y = 0; y <= l.ny; y++)
      for (let x = 0; x <= l.nx; x++) {
        const node = spot(l, x, y);
        const m = 36 * node + 16;
        const [a, b, c, d] = [l.pull[m], l.pull[m + 1], l.pull[m + 2], l.pull[m + 3]];
        const det = a * d - b * c || 1;
        const s = 4 * node;
        l.settle[s] = d / det;
        l.settle[s + 1] = -b / det;
        l.settle[s + 2] = -c / det;
        l.settle[s + 3] = a / det;
      }
  };

  // The coarsest plate has a few dozen corners: factor it once, and solve it outright.
  const few = 2 * (coarsest.nx + 1) * (coarsest.ny + 1);
  const root = new Float64Array(few * few);
  const factor = () => {
    root.fill(0);
    const l = coarsest;
    const wide = l.nx + 1;
    for (let y = 0; y <= l.ny; y++)
      for (let x = 0; x <= l.nx; x++)
        for (let q = 0; q < 9; q++) {
          const [tx, ty] = [x + (q % 3) - 1, y + Math.floor(q / 3) - 1];
          if (tx < 0 || ty < 0 || tx > l.nx || ty > l.ny) continue;
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < 2; j++)
              root[(2 * (y * wide + x) + i) * few + 2 * (ty * wide + tx) + j] =
                l.pull[36 * spot(l, x, y) + 4 * q + 2 * i + j];
        }
    for (let j = 0; j < few; j++) {
      let d = root[j * few + j];
      for (let k = 0; k < j; k++) d -= root[j * few + k] ** 2;
      const pivot = Math.sqrt(Math.max(d, 1e-14));
      root[j * few + j] = pivot;
      for (let i = j + 1; i < few; i++) {
        let s = root[i * few + j];
        for (let k = 0; k < j; k++) s -= root[i * few + k] * root[j * few + k];
        root[i * few + j] = s / pivot;
      }
    }
  };
  const line = new Float64Array(few);
  const outright = (l: Level) => {
    const wide = l.nx + 1;
    for (let i = 0; i < few; i++) {
      const node = i >> 1;
      let s = l.f[2 * spot(l, node % wide, Math.floor(node / wide)) + (i & 1)];
      for (let k = 0; k < i; k++) s -= root[i * few + k] * line[k];
      line[i] = s / root[i * few + i];
    }
    for (let i = few - 1; i >= 0; i--) {
      let s = line[i];
      for (let k = i + 1; k < few; k++) s -= root[k * few + i] * line[k];
      line[i] = s / root[i * few + i];
      const node = i >> 1;
      l.x[2 * spot(l, node % wide, Math.floor(node / wide)) + (i & 1)] = line[i];
    }
  };

  /** What the pulls add up to at every corner, or with `f`, what is left of the load. */
  const apply = (l: Level, x: Float64Array, out: Float64Array, f?: Float64Array) => {
    const { pull, row } = l;
    for (let y = 0; y <= l.ny; y++) {
      let node = spot(l, 0, y);
      for (let i = 0; i <= l.nx; i++, node++) {
        let s = 0;
        let t = 0;
        let p = 36 * node;
        let n = 2 * (node - row - 1);
        for (let dy = 0; dy < 3; dy++, p += 12, n += 2 * row) {
          const a = x[n];
          const b = x[n + 1];
          const c = x[n + 2];
          const d = x[n + 3];
          const e = x[n + 4];
          const g = x[n + 5];
          s += pull[p] * a + pull[p + 1] * b + pull[p + 4] * c;
          s += pull[p + 5] * d + pull[p + 8] * e + pull[p + 9] * g;
          t += pull[p + 2] * a + pull[p + 3] * b + pull[p + 6] * c;
          t += pull[p + 7] * d + pull[p + 10] * e + pull[p + 11] * g;
        }
        out[2 * node] = f ? f[2 * node] - s : s;
        out[2 * node + 1] = f ? f[2 * node + 1] - t : t;
      }
    }
  };

  /** Lets every corner in turn go to where its neighbours want it, one way over the plate or back. */
  const sweep = (l: Level, back: boolean) => {
    const { pull, settle, row, x, f } = l;
    const step = back ? -1 : 1;
    for (let line = 0; line <= l.ny; line++) {
      let node = back ? spot(l, l.nx, l.ny - line) : spot(l, 0, line);
      for (let i = 0; i <= l.nx; i++, node += step) {
        const here = 2 * node;
        // The corner's own pull must not count, so it moves to nought first.
        x[here] = x[here + 1] = 0;
        let s = f[here];
        let t = f[here + 1];
        let p = 36 * node;
        let n = 2 * (node - row - 1);
        for (let dy = 0; dy < 3; dy++, p += 12, n += 2 * row) {
          const a = x[n];
          const b = x[n + 1];
          const c = x[n + 2];
          const d = x[n + 3];
          const e = x[n + 4];
          const g = x[n + 5];
          s -= pull[p] * a + pull[p + 1] * b + pull[p + 4] * c;
          s -= pull[p + 5] * d + pull[p + 8] * e + pull[p + 9] * g;
          t -= pull[p + 2] * a + pull[p + 3] * b + pull[p + 6] * c;
          t -= pull[p + 7] * d + pull[p + 10] * e + pull[p + 11] * g;
        }
        const k = 4 * node;
        x[here] = settle[k] * s + settle[k + 1] * t;
        x[here + 1] = settle[k + 2] * s + settle[k + 3] * t;
      }
    }
  };

  const restrict = (fine: Level, coarse: Level) => {
    coarse.f.fill(0);
    for (let y = 0; y <= coarse.ny; y++)
      for (let x = 0; x <= coarse.nx; x++) {
        const to = 2 * spot(coarse, x, y);
        const mid = spot(fine, 2 * x, 2 * y);
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const w = (dx ? 0.5 : 1) * (dy ? 0.5 : 1);
            const from = 2 * (mid + dy * fine.row + dx);
            coarse.f[to] += w * fine.r[from];
            coarse.f[to + 1] += w * fine.r[from + 1];
          }
      }
  };

  const prolong = (coarse: Level, fine: Level) => {
    for (let y = 0; y <= fine.ny; y++)
      for (let x = 0; x <= fine.nx; x++) {
        const a = spot(coarse, x >> 1, y >> 1);
        const right = x & 1;
        const up = (y & 1) * coarse.row;
        const to = 2 * spot(fine, x, y);
        for (let i = 0; i < 2; i++)
          fine.x[to + i] +=
            (coarse.x[2 * a + i] +
              coarse.x[2 * (a + right) + i] +
              coarse.x[2 * (a + up) + i] +
              coarse.x[2 * (a + up + right) + i]) /
            4;
      }
  };

  /** One pass over all the plates. The coarser ones are cheap, and each is visited twice. */
  const cycle = (depth: number, again = false) => {
    const l = levels[depth];
    if (l === coarsest) return outright(l);
    if (!again) l.x.fill(0);
    sweep(l, false);
    apply(l, l.x, l.r, l.f);
    const below = levels[depth + 1];
    restrict(l, below);
    cycle(depth + 1);
    if (below !== coarsest) cycle(depth + 1, true);
    prolong(below, l);
    sweep(l, true);
  };

  const p = new Float64Array(finest.x.length);
  const q = new Float64Array(finest.x.length);
  const rest = new Float64Array(finest.x.length);
  const dot = (a: Float64Array, b: Float64Array) => {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  };

  return {
    nx,
    ny,
    at: (x, y) => 2 * spot(finest, x, y),
    field: () => new Float64Array(finest.x.length),
    make(stiffness, springs) {
      for (const l of levels) l.pull.fill(0);
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) place(0, x, y, CELL, 0, stiffness[y * nx + x]);
      for (const { x, y, hold } of springs) {
        const node = 36 * spot(finest, x, y) + 16;
        finest.pull[node] += hold;
        finest.pull[node + 3] += hold;
      }
      invert(finest);
      for (let d = 1; d < levels.length; d++) {
        const [above, l] = [levels[d - 1], levels[d]];
        l.cells.fill(0);
        for (let y = 0; y < l.ny; y++)
          for (let x = 0; x < l.nx; x++) {
            const at = 64 * (y * l.nx + x);
            for (let child = 0; child < 4; child++) {
              const from = (2 * y + (child >> 1)) * above.nx + 2 * x + (child & 1);
              if (d === 1) {
                const k = FAMILY[child];
                const e = stiffness[from];
                for (let i = 0; i < 64; i++) l.cells[at + i] += e * k[i];
              } else gather(l.cells, at, above.cells, 64 * from, SHARES[child]);
            }
          }
        if (d === 1)
          for (const { x, y, hold } of springs) {
            const [cx, cy] = [Math.min(l.nx - 1, x >> 1), Math.min(l.ny - 1, y >> 1)];
            const [u, v] = [x / 2 - cx, y / 2 - cy];
            const w = CORNERS.map(([a, b]) => (a ? u : 1 - u) * (b ? v : 1 - v));
            for (let a = 0; a < 4; a++)
              for (let b = 0; b < 4; b++)
                for (let i = 0; i < 2; i++)
                  l.cells[64 * (cy * l.nx + cx) + 8 * (2 * a + i) + 2 * b + i] +=
                    hold * w[a] * w[b];
          }
        for (let y = 0; y < l.ny; y++)
          for (let x = 0; x < l.nx; x++) place(d, x, y, l.cells, 64 * (y * l.nx + x), 1);
        invert(l);
      }
      factor();
    },
    solve(u, load, close = 1e-5, most = 200) {
      apply(finest, u, rest, load);
      const goal = close * Math.sqrt(dot(load, load));
      let last = 0;
      for (let round = 0; round < most; round++) {
        if (Math.sqrt(dot(rest, rest)) <= goal) return round;
        finest.f.set(rest);
        cycle(0);
        const now = dot(rest, finest.x);
        if (!round) p.fill(0);
        const more = round ? now / last : 0;
        last = now;
        for (let i = 0; i < p.length; i++) p[i] = finest.x[i] + more * p[i];
        apply(finest, p, q);
        const step = now / dot(p, q);
        // Nothing left to gain in these numbers.
        if (!(step > 0)) return round;
        for (let i = 0; i < p.length; i++) {
          u[i] += step * p[i];
          rest[i] -= step * q[i];
        }
      }
      return most;
    },
    energy(u, into) {
      const m = new Float64Array(8);
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
          for (let c = 0; c < 4; c++) {
            const n = 2 * spot(finest, x + CORNERS[c][0], y + CORNERS[c][1]);
            m[2 * c] = u[n];
            m[2 * c + 1] = u[n + 1];
          }
          let e = 0;
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 8; j++) e += m[i] * CELL[8 * i + j] * m[j];
          // A cell that only moves along may come out a hair below nought.
          into[y * nx + x] += Math.max(0, e);
        }
    },
  };
}
