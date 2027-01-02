/**
 * From a word, a weight and a wish to a plate, and to the least bone that any shape would need.
 *
 *   live   bone grows on a coarse grid, then its struts are fitted to their work on a finer one
 *   done   they are as thick as it takes to hold on a grid twice as fine again, and no thicker
 */
import { cut, edged, floor, sagOf } from "./prove";
import { fit, paint, toStruts } from "./struts";
import { createPlate } from "./plate";
import { createBench, createBlur, grow, regrid, type Bench } from "./grow";
import { BEND, clamp, unit, type Site } from "./sheet";

const COARSE = 128;
const FINE = 256;
const FINEST = 512;
export interface BoneJob extends Site {
  kilos: number;
  /** Millimetres the weight may sag. */
  may: number;
  /** Forget the bone there was. Otherwise it grows on from there. */
  fresh: boolean;
}

interface Picture {
  nx: number;
  /** 255 is solid; the edge runs at 128. */
  shape: Uint8Array;
  /** Pulled apart (above 128) or pressed together, against the hardest worked place. */
  force: Uint8Array;
  /** Millimetres sideways and up, for every corner of a grid of BEND in a row. */
  bend: Float32Array;
  sag: number;
  /** Square millimetres of bone. */
  bone: number;
}
export type BoneNews =
  | ({ type: "live"; round: number; rounds: number } & Picture)
  /** `sag` is what the finest grid says, `rough` what the one before it said. */
  | ({ type: "done"; asked: number; field: Float32Array; rough: number } & Picture)
  /** Even a solid sheet would sag this far. */
  | { type: "never"; sag: number };

export interface ProofJob extends Site {
  /** The finished bone, with its edge at a half, on the fine grid: a good place to start from. */
  field: Float32Array;
  kilos: number;
  /** Millimetres. */
  may: number;
}
/** Square millimetres of bone. */
export type ProofNews = { bone: number };

const FIRST = { rounds: 45, from: 1, to: 10 };
const AGAIN = { rounds: 32, from: 1.5, to: 10 };
/** How much of the old plan a new start remembers. */
const MEMORY = 0.4;
/** How often the struts are fitted to their work. */
const TUNING = 7;

/** The pads are bone too, where they lie on no letter. */
const padsOf = ({ given, letters }: Bench) => given.reduce((sum, g, i) => sum + g - letters[i], 0);

function picture(
  bench: Bench,
  shape: Float64Array,
  solid: Float64Array,
  u: Float64Array,
  kilos: number,
): Picture {
  const { nx, ny, plate, given, mm } = bench;
  const cells = nx * ny;
  const signed = new Float64Array(cells);
  let bone = padsOf(bench);
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const i = y * nx + x;
      bone += solid[i] - given[i];
      const [a, b] = [plate.at(x, y), plate.at(x, y + 1)];
      const xx = (u[a + 2] - u[a] + u[b + 2] - u[b]) / 2;
      const yy = (u[b + 1] - u[a + 1] + u[b + 3] - u[a + 3]) / 2;
      // Whether the cell has grown or shrunk: pulled, or pressed.
      signed[i] = xx + yy;
    }
  // Cells that the edge runs through are half empty, and exaggerate: they are asked with the rest.
  const { blur } = createBlur(nx, ny, 2.5 * mm);
  const [sum, much] = [new Float64Array(cells), new Float64Array(cells)];
  blur(
    signed.map((s, i) => s * solid[i] ** 2),
    sum,
  );
  blur(
    solid.map((s) => s ** 2),
    much,
  );
  for (let i = 0; i < cells; i++) signed[i] = sum[i] / Math.max(1e-3, much[i]);
  const order = signed
    .filter((_, i) => solid[i] > 0.5)
    .map(Math.abs)
    .sort();
  const most = order[Math.floor(order.length * 0.95)] || 1;
  const bend = new Float32Array(2 * BEND * (((BEND - 1) * ny) / nx + 1));
  const step = nx / (BEND - 1);
  const scale = unit(kilos);
  for (let k = 0; k < bend.length / 2; k++) {
    const at = plate.at((k % BEND) * step, Math.floor(k / BEND) * step);
    bend[2 * k] = u[at] * scale;
    bend[2 * k + 1] = u[at + 1] * scale;
  }
  return {
    nx,
    shape: Uint8Array.from(shape, (v, i) => 255 * Math.max(v, given[i])),
    force: Uint8Array.from(signed, (v) => 128 + 127 * Math.max(-1, Math.min(1, v / most))),
    bend,
    sag: 0,
    bone: bone / mm ** 2,
  };
}

/** Keeps the last bone, so that a weight that moves takes it along. */
export function createGrower() {
  const plates = {
    coarse: createPlate(COARSE, 80),
    fine: createPlate(FINE, 160),
    finest: createPlate(FINEST, 320),
  };
  let plan: Float64Array | null = null;
  let share = 0.3;
  /** The plan has only just been softened, and need not be again. */
  let soft = true;

  return function* (job: BoneJob): Generator<BoneNews> {
    const scale = unit(job.kilos);
    const asked = job.may / scale;
    const coarse = createBench(job, COARSE, plates.coarse);
    const bench = createBench(job, FINE, plates.fine);
    const least = sagOf(bench, new Float64Array(bench.given.length).fill(1));
    // Not even a solid sheet would do. Grow bone for the nearest wish that makes sense.
    if (least * 1.1 > asked) yield { type: "never", sag: least * scale };
    const may = Math.max(asked, least * 1.6);

    const again = plan !== null && !job.fresh;
    const pace = again ? AGAIN : FIRST;
    const rounds = pace.rounds + TUNING;
    if (!again) {
      share = 0.3;
      plan = new Float64Array(coarse.given.length).fill(share);
    } else if (!soft) plan = plan!.map((p) => MEMORY * p + (1 - MEMORY) * share);
    soft = true;
    let round = 0;
    let last = plan!;
    for (const now of grow(coarse, may, plan!, share, pace)) {
      ({ plan, share, soft: last } = now);
      soft = round < 6;
      // The edge where it is, and soft on either side: a sharp one would show the steps of the grid.
      const outline = now.soft.map((s) => clamp(0.5 + s - now.level, 0, 1));
      const seen = picture(coarse, outline, now.shape, now.bend, job.kilos);
      yield { type: "live", round: ++round, rounds, ...seen, sag: now.sag * scale };
    }

    let struts = toStruts(bench, edged(regrid(last, COARSE, FINE), 0.5));
    const u = bench.plate.field();
    const finer = createBench(job, FINEST, plates.finest);
    const uFiner = finer.plate.field();
    const draw = (times: number) => {
      const field = paint(bench, struts, times);
      const solid = cut(field, FINE, bench);
      return { field, solid, sag: sagOf(bench, solid, u) };
    };
    // Bone goes from the struts that idle to those that toil.
    const effort = new Float64Array(bench.given.length);
    for (let k = 0; k < TUNING; k++) {
      const { field, solid, sag } = draw(1);
      const seen = picture(bench, field, solid, u, job.kilos);
      yield { type: "live", round: ++round, rounds, ...seen, sag: sag * scale };
      effort.fill(0);
      bench.plate.energy(u, effort);
      struts = fit(bench, struts, solid, effort);
      const more = Math.min(1.4, Math.max(0.7, (sag / may) ** 0.6));
      struts.r = struts.r.map((r) => r * more);
    }
    // As thick as it takes on the finer grid, and no thicker.
    let aim = may;
    let times = 1;
    let kept = draw(times);
    let sag = 0;
    for (let look = 0; look < 3; look++) {
      // Between a thickness that is not enough and one that is: closer from both sides.
      let [thin, thick] = [
        { times: 0.2, sag: Infinity },
        { times: 5, sag: 0 },
      ];
      for (let k = 0; k < 8 && (kept.sag > aim || kept.sag < 0.985 * aim); k++) {
        if (kept.sag > aim) thin = { times, sag: kept.sag };
        else thick = { times, sag: kept.sag };
        if (thick.times / thin.times < 1.01) break;
        const known = thin.sag < Infinity && thick.sag > 0;
        const share = known
          ? Math.log(thin.sag / (0.993 * aim)) / Math.log(thin.sag / thick.sag)
          : 0.5;
        const next = known
          ? thin.times * (thick.times / thin.times) ** Math.min(0.9, Math.max(0.1, share))
          : times * Math.min(2, Math.max(0.5, kept.sag / (0.993 * aim)));
        if (!known && (next <= 0.2 || next >= 5)) break;
        const { sag: before } = kept;
        kept = draw((times = next));
        // Every strut is as slim as it may be.
        if (next < 1 && kept.sag < 1.001 * before) break;
      }
      sag = sagOf(finer, cut(kept.field, FINE, finer), uFiner);
      if (sag <= may) break;
      aim *= (0.995 * may) / sag;
    }
    const seen = picture(bench, kept.field, kept.solid, u, job.kilos);
    yield {
      type: "done",
      asked: Math.max(may, sag) * scale,
      field: Float32Array.from(kept.field),
      ...seen,
      rough: kept.sag * scale,
      sag: sag * scale,
    };
  };
}

/** The least bone that any shape at all would need to hold the weight as asked, better and better. */
export function* proveShape(job: ProofJob): Generator<ProofNews> {
  const bench = createBench(job, COARSE);
  const start = new Float64Array(bench.given.length);
  createBlur(bench.nx, bench.ny, 6 * bench.mm).blur(cut(job.field, FINE, bench), start);
  for (const bone of floor(bench, start, job.may / unit(job.kilos), 24))
    yield { bone: (bone + padsOf(bench)) / bench.mm ** 2 };
}
