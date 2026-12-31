/**
 * Bone between letters: the lightest plate that holds a word, and a weight, in place.
 *
 * Every cell is given some bone, then the plate is loaded and solved. Cells that work hard for what
 * they weigh gain, idle ones lose, and all of them are pushed towards all or nothing. The amount of
 * bone follows the question: more while the weight sags too far, less while it need not.
 *
 * M. P. Bendsøe, "Optimal shape design as a material distribution problem," 1989. The sharpening is
 * from F. Wang, B. S. Lazarov and O. Sigmund, "On projection methods, convergence and robust
 * formulations in topology optimization," 2011.
 */
import { createPlate, type Spring } from "./plate";
import { clamp, HIGH, peek, WIDE, type Site, type Spot } from "./sheet";

/** The pads that the weight and the feet rest on, in millimetres. */
const PAD = { wide: 10, high: 6 };
/** How hard a foot is held, against the stiffness of the plate itself. */
const HOLD = 100;
/** What an empty cell keeps of its stiffness, so that the sums have one answer. */
const VOID = 1e-4;
/** Share of the weight that also knocks on the letters, so that none hangs loose. */
const KNOCK = 0.3;
/** Nothing thinner than about this many millimetres survives. */
const THIN = 4.2;
/** Stiffness is counted on bone worn down by this much, so a strut has some to spare. */
const WEAR = 0.1;
/** How far the knock may move the letters, on the scale of a push of 1 on a stiffness of 1. */
const LOOSE = 40;

/** The same picture on a grid `n` times coarser (or finer, for n < 1). */
export function regrid(from: Float32Array | Float64Array, nx: number, to: number) {
  const ny = (nx * HIGH) / WIDE;
  const high = (to * HIGH) / WIDE;
  const out = new Float64Array(to * high);
  if (to <= nx) {
    const n = nx / to;
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++)
        out[Math.floor(y / n) * to + Math.floor(x / n)] += from[y * nx + x] / n ** 2;
    return out;
  }
  for (let y = 0; y < high; y++)
    for (let x = 0; x < to; x++)
      out[y * to + x] = peek(from, nx, ny, ((x + 0.5) * nx) / to, ((y + 0.5) * nx) / to);
  return out;
}

/** Averages every cell with those around it, nearest most. */
export function createBlur(nx: number, ny: number, reach: number) {
  const n = Math.ceil(reach) - 1;
  const taps: [number, number, number][] = [];
  for (let y = -n; y <= n; y++)
    for (let x = -n; x <= n; x++) {
      const w = reach - Math.hypot(x, y);
      if (w > 0) taps.push([x, y, w]);
    }
  const total = new Float64Array(nx * ny);
  const run = (from: ArrayLike<number>, to: Float64Array, over?: Float64Array) => {
    to.fill(0);
    for (const [dx, dy, w] of taps) {
      const [x0, x1] = [Math.max(0, -dx), Math.min(nx, nx - dx)];
      for (let y = Math.max(0, -dy); y < Math.min(ny, ny - dy); y++) {
        let i = y * nx + x0;
        let j = (y + dy) * nx + x0 + dx;
        if (over) for (let x = x0; x < x1; x++, i++, j++) to[i] += (w * from[j]) / over[j];
        else for (let x = x0; x < x1; x++, i++, j++) to[i] += w * from[j];
      }
    }
  };
  run(new Float64Array(nx * ny).fill(1), total);
  return {
    blur(from: ArrayLike<number>, to: Float64Array) {
      run(from, to);
      for (let i = 0; i < to.length; i++) to[i] /= total[i];
    },
    /** The same average the other way: what a change of the blurred field asks of the sharp one. */
    back: (from: ArrayLike<number>, to: Float64Array) => run(from, to, total),
  };
}

/** Of a stretch from `from` to `to`: how much falls to either end of each cell of a row. */
function shareOut(from: number, to: number, cells: number) {
  const ends = new Float64Array(cells + 1);
  const cover = new Float64Array(cells);
  for (let i = Math.floor(from); i < Math.min(cells, Math.ceil(to)); i++) {
    const [a, b] = [Math.max(0, from - i), Math.min(1, to - i)];
    const far = (b * b - a * a) / 2;
    cover[i] = b - a;
    ends[i] += b - a - far;
    ends[i + 1] += far;
  }
  return { ends, cover };
}

/**
 * What stands still on a grid: letters, pads, held corners and loads. All of it is laid out in
 * millimetres and then shared out over the cells, so that every grid is asked the same question.
 */
export function createBench(site: Site, nx: number, plate = createPlate(nx, (nx * HIGH) / WIDE)) {
  const ny = (nx * HIGH) / WIDE;
  const mm = nx / WIDE;
  const letters = regrid(site.letters, WIDE, nx);
  const given = letters.slice();
  const pad = ({ x, y }: Spot, each: (x: number, y: number, part: number) => void) => {
    const left = clamp(x - PAD.wide / 2, 0, WIDE - PAD.wide) * mm;
    const low = clamp(y - PAD.high / 2, 0, HIGH - PAD.high) * mm;
    const across = shareOut(left, left + PAD.wide * mm, nx);
    const up = shareOut(low, low + PAD.high * mm, ny);
    const area = PAD.wide * PAD.high * mm ** 2;
    across.cover.forEach((a, i) =>
      up.cover.forEach((b, j) => {
        if (a * b) given[j * nx + i] = Math.max(given[j * nx + i], a * b);
      }),
    );
    across.ends.forEach((a, i) =>
      up.ends.forEach((b, j) => {
        if (a * b) each(i, j, (a * b) / area);
      }),
    );
  };
  const springs: Spring[] = [];
  for (const foot of site.feet)
    pad(foot, (x, y, part) => springs.push({ x, y, hold: HOLD * part }));
  const weight = plate.field();
  const knock = plate.field();
  pad(site.weight, (x, y, part) => {
    weight[plate.at(x, y) + 1] -= part;
    knock[plate.at(x, y)] += KNOCK * part;
  });
  const ink = letters.reduce((a, b) => a + b, 0) || 1;
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const push = (KNOCK * letters[y * nx + x]) / ink / 4;
      if (!push) continue;
      for (const at of [plate.at(x, y), plate.at(x, y + 1)])
        for (const i of [at, at + 2]) {
          knock[i] += push;
          knock[i + 1] -= push;
        }
    }
  return { nx, ny, mm, plate, given, letters, springs, weight, knock };
}
export type Bench = ReturnType<typeof createBench>;

export const work = (load: Float64Array, u: Float64Array) => {
  let sum = 0;
  for (let i = 0; i < load.length; i++) sum += load[i] * u[i];
  return sum;
};

export interface Growth {
  nx: number;
  /** Bone and letters, 0…1 per cell. */
  shape: Float64Array;
  /** How far the weight sags, for a push of 1 on a stiffness of 1. */
  sag: number;
  /** Bone as a share of the room between the letters. */
  share: number;
  /** The plan: blurred and sharpened it gives the bone. */
  plan: Float64Array;
  soft: Float64Array;
  /** The level of `soft` that has as much above it as there is bone. */
  level: number;
  /** How the corners move under the weight. */
  bend: Float64Array;
}

export interface Pace {
  rounds: number;
  /** How sharply cells are told to choose between all and nothing, from first to last. */
  from: number;
  to: number;
}

/** A soft step from 0 to 1 at `mid`, and how steep it is. */
function createStep(beta: number, mid: number) {
  const low = Math.tanh(beta * mid);
  const whole = low + Math.tanh(beta * (1 - mid));
  return {
    at: (v: number) => (low + Math.tanh(beta * (v - mid))) / whole,
    slope: (v: number) => (beta * (1 - Math.tanh(beta * (v - mid)) ** 2)) / whole,
  };
}

function levelOf(soft: Float64Array, free: Float64Array, mass: number) {
  let [low, high] = [0, 1];
  for (let k = 0; k < 12; k++) {
    const level = (low + high) / 2;
    let above = 0;
    for (let i = 0; i < soft.length; i++) if (soft[i] > level) above += free[i];
    if (above > mass) low = level;
    else high = level;
  }
  return high;
}

/** Grows bone on one grid until its rounds are over. `may` is how far the weight may sag. */
export function* grow(bench: Bench, may: number, plan: Float64Array, share: number, pace: Pace) {
  const { nx, ny, mm, plate, given, springs } = bench;
  const cells = nx * ny;
  const { blur, back } = createBlur(nx, ny, Math.max(1.5, THIN * mm));
  const loads = [bench.weight, bench.knock];
  const moves = loads.map(() => plate.field());
  const free = given.map((g) => Math.max(0, 1 - g));
  const room = free.reduce((a, b) => a + b, 0);
  const [soft, all, stiff, slope, effort] = Array.from(
    { length: 5 },
    () => new Float64Array(cells),
  );
  const [gain, cost, weigh] = Array.from({ length: 3 }, () => new Float64Array(cells));
  const x = plan.slice();
  /** The wish waits until the first rounds have shown where bone belongs at all. */
  const settling = pace.rounds / 5;
  let before = 1;
  for (let round = 0; round < pace.rounds; round++) {
    const t = round / Math.max(1, pace.rounds - 1);
    const beta = pace.from * (pace.to / pace.from) ** t;
    const power = Math.min(3, 1 + round / 6);
    const tight = createStep(beta, 0.5 + WEAR * Math.min(1, beta / 6));
    const fair = createStep(beta, 0.5);
    blur(x, soft);
    let mass = 0;
    for (let i = 0; i < cells; i++) {
      mass += free[i] * fair.at(soft[i]);
      weigh[i] = free[i] * fair.slope(soft[i]);
      slope[i] = free[i] * tight.slope(soft[i]);
      all[i] = Math.min(1, given[i] + free[i] * tight.at(soft[i]));
      stiff[i] = VOID + (1 - VOID) * all[i] ** power;
    }
    plate.make(stiff, springs);
    effort.fill(0);
    moves.forEach((u, i) => {
      plate.solve(u, loads[i], 0.03, 60);
      plate.energy(u, effort);
    });
    const sag = work(loads[0], moves[0]);
    const loose = work(loads[1], moves[1]);
    yield {
      nx,
      shape: all,
      sag,
      share: mass / room,
      plan: x,
      soft,
      level: levelOf(soft, free, mass),
      bend: moves[0],
    } satisfies Growth;
    for (let i = 0; i < cells; i++) effort[i] *= power * all[i] ** (power - 1) * slope[i];
    back(effort, gain);
    back(weigh, cost);
    // How far off the wish, taken with the round before: thin struts answer more than they are asked.
    const off = Math.max(sag / may, loose / LOOSE);
    const much = Math.sqrt(off * before) ** (0.8 - 0.5 * t);
    before = off;
    if (round >= settling) share = clamp((mass / room) * clamp(much, 0.75, 1.3), 0.01, 0.98);
    // Trade: the price of bone at which just the right amount of it is wanted.
    let [low, high] = [-60, 60];
    const old = x.slice();
    for (let k = 0; k < 50; k++) {
      const price = (low + high) / 2;
      const rate = Math.exp(-price / 2);
      let sum = mass;
      for (let i = 0; i < cells; i++) {
        const want = old[i] * Math.sqrt(gain[i] / Math.max(cost[i], 1e-12)) * rate;
        x[i] = clamp(want, Math.max(0, old[i] - 0.2), Math.min(1, old[i] + 0.2));
        sum += cost[i] * (x[i] - old[i]);
      }
      if (sum > share * room) low = price;
      else high = price;
    }
  }
}
