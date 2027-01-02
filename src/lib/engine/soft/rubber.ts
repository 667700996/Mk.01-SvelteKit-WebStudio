/**
 * A piece of soft rubber: how it pulls back when it is drawn out of shape, and how that changes.
 *
 * The energy is that of a neo-Hookean solid (Rivlin, 1948) that can hardly be squeezed. Watched at
 * every place, its volume would make a mesh as good as rigid; watched for a piece as a whole, one
 * that bends would swell on one side for nothing. So the pressure in a piece is a plane: a height,
 * and two slopes (after Nagtegaal, Parks and Rice, 1974).
 *
 * One piece is a triangle with curved sides, drawn out to a prism. It bends as a parabola does
 * along every direction, and hangs on 18 corners: six to a floor, on three floors.
 *
 * It is asked two things: which way the corners pull when somebody moves them, to find where it
 * comes to rest; and what would change if it had been made otherwise, to find the piece for a rest.
 */

export const CORNERS = 18;
/** Three numbers to a corner. */
export const WIDE = 3 * CORNERS;

/** What it is made of, in millimetres, seconds and newtons: a ton is what a newton gets going. */
export interface Stuff {
  /** How hard it is to shear, in N/mm² = MPa. */
  shear: number;
  /** How hard it is to squeeze. */
  bulk: number;
  /** In t/mm³. */
  density: number;
}

/** How fast everything would fall, in mm/s². */
export type Pull = readonly [number, number, number];

const FLAT = [
  [1 / 6, 1 / 6],
  [2 / 3, 1 / 6],
  [1 / 6, 2 / 3],
];
const HIGH = [-Math.sqrt(0.6), 0, Math.sqrt(0.6)];
/** Where the sums are taken, and how much each place counts: three in the triangle, three along it. */
const PLACES = (() => {
  const counts = [5 / 9, 8 / 9, 5 / 9];
  return HIGH.flatMap((z, k) => FLAT.map(([s, t]) => ({ s, t, z, count: counts[k] / 6 })));
})();

/** The share of every corner at a place, and how it changes along s, t and z. */
function sharesAt(s: number, t: number, z: number) {
  const r = 1 - s - t;
  // The corners of the triangle, then the middles of its sides.
  const flat = [
    [r * (2 * r - 1), 1 - 4 * r, 1 - 4 * r],
    [s * (2 * s - 1), 4 * s - 1, 0],
    [t * (2 * t - 1), 0, 4 * t - 1],
    [4 * r * s, 4 * (r - s), -4 * s],
    [4 * s * t, 4 * t, 4 * s],
    [4 * t * r, -4 * t, 4 * (r - t)],
  ];
  const floors = [
    [(z * (z - 1)) / 2, z - 0.5],
    [1 - z * z, -2 * z],
    [(z * (z + 1)) / 2, z + 0.5],
  ];
  return floors.flatMap(([m, dm]) => flat.map(([n, ds, dt]) => [n * m, ds * m, dt * m, n * dm]));
}

const COUNT = PLACES.length;
const COUNTS = Float64Array.from(PLACES, ({ count }) => count);
/** Share, and its three slopes, for every corner at every place. */
const SHARES = Float64Array.from(PLACES.flatMap(({ s, t, z }) => sharesAt(s, t, z)).flat());

/** The inverse of a 3 × 3 matrix turned over, by rows, and its determinant. */
function turned(m: Float64Array, at: number, into: Float64Array, to: number): number {
  const [a, b, c] = [m[at], m[at + 1], m[at + 2]];
  const [d, e, f] = [m[at + 3], m[at + 4], m[at + 5]];
  const [g, h, i] = [m[at + 6], m[at + 7], m[at + 8]];
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  into[to] = (e * i - f * h) / det;
  into[to + 1] = (f * g - d * i) / det;
  into[to + 2] = (d * h - e * g) / det;
  into[to + 3] = (c * h - b * i) / det;
  into[to + 4] = (a * i - c * g) / det;
  into[to + 5] = (b * g - a * h) / det;
  into[to + 6] = (b * f - c * e) / det;
  into[to + 7] = (c * d - a * f) / det;
  into[to + 8] = (a * e - b * d) / det;
  return det;
}

/** The slopes of every corner at the outermost places, where a piece folds first. */
const OUTERMOST = [-1, 0, 1].flatMap((z) =>
  [
    [0, 0],
    [1, 0],
    [0, 1],
  ].map(([s, t]) => sharesAt(s, t, z)),
);
/** Whether a piece is nowhere turned inside out, up to its edges. The sums do not look so far. */
export const unfolded = (X: Float64Array) =>
  OUTERMOST.every((shares) => {
    A.fill(0);
    shares.forEach(([, ...slopes], a) => {
      for (let i = 0; i < 3; i++)
        slopes.forEach((slope, j) => (A[3 * i + j] += X[3 * a + i] * slope));
    });
    return turned(A, 0, T, 0) > 0;
  });

/** The pressure in a piece is made up of so many parts. */
export const PARTS = 3;

/** What is worked out for a piece before anything is asked of it. */
interface Piece {
  /** Whether it is the right way round everywhere, made and drawn. */
  sound: boolean;
  energy: number;
}

const A = new Float64Array(9);
const B = new Float64Array(9);
const T = new Float64Array(9);
/** At every place: how it is drawn, the same turned and inverted, its weight and its shape. */
const F = new Float64Array(9 * COUNT);
const V = new Float64Array(9 * COUNT);
const made = new Float64Array(COUNT);
const drawn = new Float64Array(COUNT);
const stiff = new Float64Array(COUNT);
const long = new Float64Array(COUNT);
/** The slopes of the shares: over the piece as it was made, as it is now, and the first one drawn. */
const G = new Float64Array(WIDE * COUNT);
const H = new Float64Array(WIDE * COUNT);
const D = new Float64Array(WIDE * COUNT);
/** The parts of the pressure at every place: of each pair, the volume of the product is nought. */
const plane = new Float64Array(PARTS * COUNT);
/** How much of each part there is, for a gel that is as hard to squeeze as one. */
const grown = new Float64Array(PARTS);
/** How each part changes with every corner. */
const swell = new Float64Array(PARTS * WIDE);

/** Makes the parts of the pressure from 1, s and t, for a piece of just this making. */
function level() {
  for (let m = 0; m < PARTS; m++) {
    const at = m * COUNT;
    for (let q = 0; q < COUNT; q++)
      plane[at + q] = m === 0 ? 1 : m === 1 ? PLACES[q].s : PLACES[q].t;
    for (let n = 0; n < m; n++) {
      let same = 0;
      for (let q = 0; q < COUNT; q++) same += made[q] * plane[at + q] * plane[n * COUNT + q];
      for (let q = 0; q < COUNT; q++) plane[at + q] -= same * plane[n * COUNT + q];
    }
    let square = 0;
    for (let q = 0; q < COUNT; q++) square += made[q] * plane[at + q] ** 2;
    for (let q = 0; q < COUNT; q++) plane[at + q] /= Math.sqrt(square);
  }
}
/** What the parts come to at a place. */
const sumAt = (parts: Float64Array, q: number) => {
  let sum = 0;
  for (let m = 0; m < PARTS; m++) sum += parts[m] * plane[m * COUNT + q];
  return sum;
};

/** `X`: the corners as it was made. `x`: where they are. */
function look(X: Float64Array, x: Float64Array, { shear, bulk }: Stuff): Piece {
  let energy = 0;
  let sound = true;
  for (let q = 0; q < COUNT; q++) {
    A.fill(0);
    B.fill(0);
    const from = q * CORNERS * 4;
    for (let a = 0; a < CORNERS; a++)
      for (let j = 0; j < 3; j++) {
        const slope = SHARES[from + 4 * a + 1 + j];
        for (let i = 0; i < 3; i++) {
          A[3 * i + j] += X[3 * a + i] * slope;
          B[3 * i + j] += x[3 * a + i] * slope;
        }
      }
    const before = turned(A, 0, T, 0);
    const at = 9 * q;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        F[at + 3 * i + j] =
          B[3 * i] * T[3 * j] + B[3 * i + 1] * T[3 * j + 1] + B[3 * i + 2] * T[3 * j + 2];
    const more = turned(F, at, V, at);
    if (!(before > 0 && more > 0)) sound = false;
    made[q] = COUNTS[q] * before;
    drawn[q] = made[q] * more;
    let square = 0;
    for (let i = 0; i < 9; i++) square += F[at + i] ** 2;
    long[q] = square;
    stiff[q] = shear * Math.cbrt(more * more) ** -1;
    energy += (made[q] / 2) * (stiff[q] * square - 3 * shear);
    for (let a = 0; a < CORNERS; a++) {
      const g = WIDE * q + 3 * a;
      const s = from + 4 * a + 1;
      for (let i = 0; i < 3; i++)
        G[g + i] =
          T[3 * i] * SHARES[s] + T[3 * i + 1] * SHARES[s + 1] + T[3 * i + 2] * SHARES[s + 2];
      for (let i = 0; i < 3; i++) {
        const row = at + 3 * i;
        H[g + i] = V[row] * G[g] + V[row + 1] * G[g + 1] + V[row + 2] * G[g + 2];
        D[g + i] = F[row] * G[g] + F[row + 1] * G[g + 1] + F[row + 2] * G[g + 2];
      }
    }
  }
  level();
  swell.fill(0);
  for (let m = 0; m < PARTS; m++) {
    grown[m] = 0;
    for (let q = 0; q < COUNT; q++) {
      const part = plane[m * COUNT + q];
      grown[m] += part * (drawn[q] - made[q]);
      for (let i = 0; i < WIDE; i++) swell[m * WIDE + i] += part * drawn[q] * H[WIDE * q + i];
    }
    energy += (bulk / 2) * grown[m] ** 2;
  }
  return { sound, energy };
}

/** What it takes at every corner to hold the piece that was looked at. Gives its energy. */
function holding(
  { energy }: Piece,
  x: Float64Array,
  { bulk, density }: Stuff,
  pull: Pull,
  force: Float64Array,
) {
  let high = 0;
  force.fill(0);
  for (let m = 0; m < PARTS; m++)
    for (let i = 0; i < WIDE; i++) force[i] += bulk * grown[m] * swell[m * WIDE + i];
  for (let q = 0; q < COUNT; q++) {
    const c = made[q] * stiff[q];
    const third = long[q] / 3;
    const weight = made[q] * density;
    for (let a = 0; a < CORNERS; a++) {
      const g = WIDE * q + 3 * a;
      const share = SHARES[q * CORNERS * 4 + 4 * a] * weight;
      for (let i = 0; i < 3; i++) {
        force[3 * a + i] += c * (D[g + i] - third * H[g + i]) - share * pull[i];
        high += share * pull[i] * x[3 * a + i];
      }
    }
  }
  return energy - high;
}

/** The energy in a piece, its own weight included, and into `force` what it takes at every corner to
 * hold it there. Endless if the piece is turned inside out. */
export function forceOf(
  X: Float64Array,
  x: Float64Array,
  stuff: Stuff,
  pull: Pull,
  force: Float64Array,
): number {
  const piece = look(X, x, stuff);
  return piece.sound ? holding(piece, x, stuff, pull, force) : Infinity;
}

/** The pressure in a piece, in its parts, once its corners have moved by `by`, as far as a straight
 * line can tell. It is kept apart from the corners: a step that is a little too large squeezes the
 * piece a little, and a pressure taken from that would be an explosion. */
export function pressureOf(
  X: Float64Array,
  x: Float64Array,
  stuff: Stuff,
  by: Float64Array | null = null,
): Float64Array {
  look(X, x, stuff);
  return grown.map((part, m) => {
    let more = part;
    if (by) for (let i = 0; i < WIDE; i++) more += swell[m * WIDE + i] * by[i];
    return stuff.bulk * more;
  });
}

/** How the forces at the corners of the piece that was looked at change when the corners move, row by
 * row. `thick`: how much it holds against every change of its shape besides, as honey would. */
function yielding(bulk: number, pressure: Float64Array, thick: number, into: Float64Array) {
  into.fill(0);
  for (let m = 0; m < PARTS; m++)
    for (let a = 0; a < CORNERS; a++)
      for (let b = a; b < CORNERS; b++) {
        const at = WIDE * 3 * a + 3 * b;
        const to = m * WIDE + 3 * b;
        for (let i = 0; i < 3; i++) {
          const s = bulk * swell[m * WIDE + 3 * a + i];
          into[at + WIDE * i] += s * swell[to];
          into[at + WIDE * i + 1] += s * swell[to + 1];
          into[at + WIDE * i + 2] += s * swell[to + 2];
        }
      }
  for (let q = 0; q < COUNT; q++) {
    const c = made[q] * stiff[q];
    const press = sumAt(pressure, q) * drawn[q];
    const honey = thick * drawn[q];
    const two = (-2 / 3) * c;
    const four = (2 / 9) * c * long[q] + press;
    const back = (c * long[q]) / 3 - press + honey;
    for (let a = 0; a < CORNERS; a++) {
      const g = WIDE * q + 3 * a;
      const ax = H[g];
      const ay = H[g + 1];
      const az = H[g + 2];
      const gx = c * G[g];
      const gy = c * G[g + 1];
      const gz = c * G[g + 2];
      const ox = two * D[g] + four * ax;
      const oy = two * D[g + 1] + four * ay;
      const oz = two * D[g + 2] + four * az;
      for (let b = a; b < CORNERS; b++) {
        const k = WIDE * q + 3 * b;
        const at = WIDE * 3 * a + 3 * b;
        const bx = H[k];
        const by = H[k + 1];
        const bz = H[k + 2];
        const dx = two * D[k];
        const dy = two * D[k + 1];
        const dz = two * D[k + 2];
        const same =
          gx * G[k] + gy * G[k + 1] + gz * G[k + 2] + honey * (ax * bx + ay * by + az * bz);
        const tx = back * bx;
        const ty = back * by;
        const tz = back * bz;
        into[at] += ox * bx + ax * dx + tx * ax + same;
        into[at + 1] += ox * by + ax * dy + tx * ay;
        into[at + 2] += ox * bz + ax * dz + tx * az;
        into[at + WIDE] += oy * bx + ay * dx + ty * ax;
        into[at + WIDE + 1] += oy * by + ay * dy + ty * ay + same;
        into[at + WIDE + 2] += oy * bz + ay * dz + ty * az;
        into[at + 2 * WIDE] += oz * bx + az * dx + tz * ax;
        into[at + 2 * WIDE + 1] += oz * by + az * dy + tz * ay;
        into[at + 2 * WIDE + 2] += oz * bz + az * dz + tz * az + same;
      }
    }
  }
  for (let i = 0; i < WIDE; i++)
    for (let j = 0; j < i; j++) into[WIDE * i + j] = into[WIDE * j + i];
}

/** How the forces at the corners change when the corners move, with that pressure in the piece:
 * symmetric, row by row. */
export function stiffnessOf(
  X: Float64Array,
  x: Float64Array,
  stuff: Stuff,
  pressure: Float64Array,
  into: Float64Array,
) {
  look(X, x, stuff);
  yielding(stuff.bulk, pressure, 0, into);
}

/** Both at once for a piece in motion, whose corners have the speed `v`. By `thick`, in MPa · s, it
 * holds against every change of its shape, as honey does, however slow the turn that comes with it.
 * `often`: by how much a speed rises when its corner is moved. `squeeze`: for each part of the
 * pressure, how it changes with every corner, and then the parts themselves. */
export function movingOf(
  X: Float64Array,
  x: Float64Array,
  v: Float64Array,
  stuff: Stuff,
  pull: Pull,
  pressure: Float64Array,
  thick: number,
  often: number,
  force: Float64Array,
  into: Float64Array,
  squeeze: Float64Array,
): boolean {
  const piece = look(X, x, stuff);
  if (!piece.sound) return false;
  holding(piece, x, stuff, pull, force);
  for (let q = 0; q < COUNT; q++) {
    // How the speed changes from place to place, and with it the other way round.
    B.fill(0);
    for (let b = 0; b < CORNERS; b++)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) B[3 * i + j] += v[3 * b + i] * H[WIDE * q + 3 * b + j];
    const honey = thick * drawn[q];
    for (let a = 0; a < CORNERS; a++)
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          force[3 * a + i] += honey * (B[3 * i + j] + B[3 * j + i]) * H[WIDE * q + 3 * a + j];
  }
  yielding(stuff.bulk, pressure, thick * often, into);
  for (let i = 0; i < PARTS * WIDE; i++) squeeze[i] = stuff.bulk * swell[i];
  for (let m = 0; m < PARTS; m++) squeeze[PARTS * WIDE + m] = stuff.bulk * grown[m];
  return true;
}

/** How the forces at the corners change when the piece is made otherwise, and stays where it is. */
export function makingOf(
  X: Float64Array,
  x: Float64Array,
  stuff: Stuff,
  pull: Pull,
  into: Float64Array,
) {
  look(X, x, stuff);
  into.fill(0);
  const swelled = new Float64Array(WIDE);
  for (let m = 0; m < PARTS; m++) {
    swelled.fill(0);
    for (let q = 0; q < COUNT; q++) {
      const part = plane[m * COUNT + q] * made[q] * (1 + sumAt(grown, q));
      for (let j = 0; j < WIDE; j++) swelled[j] += part * G[WIDE * q + j];
    }
    for (let i = 0; i < WIDE; i++) {
      const s = -stuff.bulk * swell[m * WIDE + i];
      for (let j = 0; j < WIDE; j++) into[WIDE * i + j] += s * swelled[j];
    }
  }
  for (let q = 0; q < COUNT; q++) {
    const c = made[q] * stiff[q];
    const weight = made[q] * stuff.density;
    const at = 9 * q;
    const [two, four] = [(-2 / 3) * c, (2 / 9) * c * long[q]];
    const third = long[q] / 3;
    for (let a = 0; a < CORNERS; a++) {
      const g = WIDE * q + 3 * a;
      const share = SHARES[q * CORNERS * 4 + 4 * a] * weight;
      for (let b = 0; b < CORNERS; b++) {
        const k = WIDE * q + 3 * b;
        let same = 0;
        for (let i = 0; i < 3; i++) same += c * G[g + i] * G[k + i];
        for (let i = 0; i < 3; i++) {
          // As if the corner had moved by as much as the making moves what is there.
          let [u, v, w] = [0, 0, 0];
          const over = two * D[g + i] + four * H[g + i];
          const along = two * H[g + i];
          const turn = c * third * H[k + i];
          u = over * H[k] + along * D[k] + turn * H[g] + (i === 0 ? same : 0);
          v = over * H[k + 1] + along * D[k + 1] + turn * H[g + 1] + (i === 1 ? same : 0);
          w = over * H[k + 2] + along * D[k + 2] + turn * H[g + 2] + (i === 2 ? same : 0);
          const here = c * (D[g + i] - third * H[g + i]) - share * pull[i];
          const there = c * (D[k + i] - third * H[k + i]);
          const row = WIDE * (3 * a + i) + 3 * b;
          for (let j = 0; j < 3; j++)
            into[row + j] +=
              here * G[k + j] -
              there * G[g + j] -
              (u * F[at + j] + v * F[at + 3 + j] + w * F[at + 6 + j]);
        }
      }
    }
  }
}

/** How hard it is to get every corner going: the mass that two corners share, one number for each pair. */
export function massOf(X: Float64Array, { density }: Stuff, into: Float64Array) {
  look(X, X, { shear: 1, bulk: 1, density });
  into.fill(0);
  for (let q = 0; q < COUNT; q++)
    for (let a = 0; a < CORNERS; a++)
      for (let b = 0; b < CORNERS; b++)
        into[CORNERS * a + b] +=
          density * made[q] * SHARES[q * CORNERS * 4 + 4 * a] * SHARES[q * CORNERS * 4 + 4 * b];
}

/** How much stronger the pull is across than upwards, and twice what pulls askew, each summed
 * through the whole letter: for three places inside of its triangle, each near one corner. */
export function strainsOf(X: Float64Array, x: Float64Array, shear: number, into: Float64Array) {
  look(X, x, { shear, bulk: 0, density: 0 });
  into.fill(0);
  for (let q = 0; q < COUNT; q++) {
    const f = 9 * q;
    const grown = drawn[q] / made[q];
    let deep = 0;
    for (let a = 0; a < CORNERS; a++) deep += x[3 * a + 2] * SHARES[q * CORNERS * 4 + 4 * a + 3];
    const much = 2 * (6 * COUNTS[q]) * deep * (stiff[q] / grown);
    const [xx, xy, yx, yy] = [F[f], F[f + 1], F[f + 3], F[f + 4]];
    const [xz, yz] = [F[f + 2], F[f + 5]];
    const at = 2 * (q % 3);
    into[at] += much * (xx * xx + xy * xy + xz * xz - yx * yx - yy * yy - yz * yz);
    into[at + 1] += much * 2 * (xx * yx + xy * yy + xz * yz);
  }
}
