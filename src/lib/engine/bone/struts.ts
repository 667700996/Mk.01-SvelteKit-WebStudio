/**
 * Bone drawn as struts: a line down the middle of each, and how thick it is along the way.
 *
 * What has grown is a field of cells, with ripples, necks and loose ends. Here it is thinned to the
 * lines it runs along, ends that lead nowhere are cut off, and the lines and their thickness are
 * smoothed. Painted again as thick as is asked, every strut is whole and none is a hair.
 */
import { distances } from "../glyph/distance";
import type { Bench } from "./grow";
import { clamp } from "./sheet";

/** Half the width of the thinnest strut, in millimetres. */
export const SLIM = 2.1;
/** Rounds that pull the lines straight. */
const STRAIGHT = 300;
/** Cells over which the edge of what is painted falls from one to nought, either way. */
const SOFT = 2;
/** Corners are rounded this much, in millimetres. */
const ROUND = 4;
/** Holes smaller than this many square millimetres are filled. */
const SMALLEST = 40;

/** The eight cells around a cell, in a ring. */
const around = (nx: number) => [nx, nx + 1, 1, 1 - nx, -nx, -nx - 1, -1, nx - 1];

/**
 * Wears a shape down to lines one cell wide, in one piece wherever it was in one piece. What must
 * stay is left as it is, so the lines lead right up to it.
 */
export function thin(shape: Uint8Array, stays: (i: number) => boolean, nx: number, ny: number) {
  const ring = around(nx);
  const p = new Uint8Array(8);
  let list: number[] = [];
  for (let y = 1; y < ny - 1; y++)
    for (let x = 1; x < nx - 1; x++) {
      const i = y * nx + x;
      if (shape[i] && !stays(i)) list.push(i);
    }
  // T. Y. Zhang and C. Y. Suen, "A fast parallel algorithm for thinning digital patterns," 1984.
  for (let idle = 0, side = 0; idle < 2; side = 1 - side) {
    const gone = list.filter((i) => {
      let near = 0;
      for (let k = 0; k < 8; k++) near += p[k] = shape[i + ring[k]];
      if (near < 2 || near > 6) return false;
      let turns = 0;
      for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) & 7]) turns += 1;
      if (turns !== 1) return false;
      const [n, , e, , s, , w] = p;
      return side ? !(n && e && w) && !(n && s && w) : !(n && e && s) && !(e && s && w);
    });
    for (const i of gone) shape[i] = 0;
    list = list.filter((i) => shape[i]);
    idle = gone.length ? 0 : idle + 1;
  }
  return list;
}

/** Everything in one piece: loose crumbs fall, and a loose letter gets the shortest strut there is. */
export function join({ nx, ny, given, springs }: Bench, shape: Uint8Array) {
  const ring = around(nx);
  const inside = (i: number, step: number) => {
    const j = i + step;
    return j >= 0 && j < nx * ny && Math.abs((j % nx) - (i % nx)) < 2;
  };
  const met = new Uint8Array(nx * ny);
  const spread = (from: number[]) => {
    for (let i = from.pop(); i !== undefined; i = from.pop()) {
      if (met[i] || !shape[i]) continue;
      met[i] = 1;
      for (const step of ring) if (inside(i, step)) from.push(i + step);
    }
  };
  spread(springs.map(({ x, y }) => Math.min(ny - 1, y) * nx + Math.min(nx - 1, x)));
  let bridges = 0;
  for (;;) {
    // Out from all that is held, step by step, to the nearest thing that is not.
    const from = new Int32Array(nx * ny).fill(-1);
    let front: number[] = [];
    met.forEach((m, i) => {
      if (!m) return;
      from[i] = i;
      front.push(i);
    });
    let found = -1;
    while (front.length && found < 0) {
      const next: number[] = [];
      for (const i of front)
        for (const step of ring) {
          const j = i + step;
          if (!inside(i, step) || from[j] >= 0) continue;
          from[j] = from[i];
          next.push(j);
          if (given[j] > 0.5 && found < 0) found = j;
        }
      front = next;
    }
    if (found < 0) break;
    bridges += 1;
    const [x0, y0] = [from[found] % nx, Math.floor(from[found] / nx)];
    const [x1, y1] = [found % nx, Math.floor(found / nx)];
    const steps = Math.ceil(2 * Math.hypot(x1 - x0, y1 - y0)) + 1;
    const wide = Math.ceil(SLIM);
    for (let k = 0; k <= steps; k++)
      for (let b = -wide; b <= wide; b++)
        for (let a = -wide; a <= wide; a++) {
          const x = Math.round(x0 + ((x1 - x0) * k) / steps) + a;
          const y = Math.round(y0 + ((y1 - y0) * k) / steps) + b;
          if (Math.hypot(a, b) <= SLIM && x >= 0 && x < nx && y >= 0 && y < ny)
            shape[y * nx + x] = 1;
        }
    spread([found]);
  }
  for (let i = 0; i < shape.length; i++) if (!met[i]) shape[i] = 0;
  return bridges;
}

/** Fills holes too small to be worth a cut, but for those in a letter or beside one. */
function fill({ nx, ny, letters }: Bench, shape: Uint8Array) {
  const seen = shape.slice();
  for (let start = 0; start < seen.length; start++) {
    if (seen[start]) continue;
    const hole = [start];
    seen[start] = 1;
    let keep = false;
    for (let k = 0; k < hole.length; k++) {
      const i = hole[k];
      const x = i % nx;
      const next = [x ? i - 1 : -1, x < nx - 1 ? i + 1 : -1, i - nx, i + nx];
      for (const j of next) {
        if (j < 0 || j >= nx * ny) keep = true;
        else if (letters[j] > 0) keep = true;
        else if (!seen[j]) {
          seen[j] = 1;
          hole.push(j);
        }
      }
    }
    if (!keep && hole.length < SMALLEST) for (const i of hole) shape[i] = 1;
  }
}

export interface Struts {
  /** Points along the lines, in cells, and half the thickness there. */
  x: Float64Array;
  y: Float64Array;
  r: Float64Array;
  /** The points next to each. */
  near: number[][];
  /** Points inside a letter or a pad, where there is nothing to draw. */
  inside: Uint8Array;
  /** How deep each cell lies in the letters, were their own nooks filled. */
  nooks: Float32Array;
  /** Letters that no strut had reached by itself. */
  bridges: number;
}

/** Evens out what the points of the lines say. */
function smooth(from: Float64Array, near: number[][], rounds: number) {
  let now = Float64Array.from(from);
  let next = now.slice();
  for (let round = 0; round < rounds; round++) {
    for (let k = 0; k < now.length; k++) {
      if (!near[k].length) continue;
      let sum = 0;
      for (const n of near[k]) sum += now[n];
      next[k] = (now[k] + sum / near[k].length) / 2;
    }
    [now, next] = [next, now];
  }
  return now;
}

/** Finds the struts in a field of bone whose edge runs at a half. One cell to a millimetre. */
export function toStruts(bench: Bench, bone: Float64Array): Struts {
  const { nx, ny, given } = bench;
  const shape = Uint8Array.from(bone, (b, i) => (b > 0.5 || given[i] > 0.5 ? 1 : 0));
  const bridges = join(bench, shape);
  fill(bench, shape);
  const deep = distances(
    shape.map((s) => 255 * s),
    nx,
    ny,
  );
  // Lines keep a cell away from the rim, so that every one of their cells has eight neighbours.
  for (let i = 0; i < shape.length; i++)
    if (i < nx || i >= nx * (ny - 1) || i % nx === 0 || i % nx === nx - 1) shape[i] = 0;
  const held = (i: number) => given[i] > 0.5;
  const lines = thin(shape, held, nx, ny);

  const ring = around(nx);
  /** How many ways lead on from a cell of a line. */
  const ways = (i: number) => {
    let turns = 0;
    for (let k = 0; k < 8; k++) if (!shape[i + ring[k]] && shape[i + ring[(k + 1) & 7]]) turns += 1;
    return turns;
  };
  // Cut off every end that is not in a letter or a pad, again and again, until none is left.
  const isEnd = (i: number) => {
    if (!shape[i] || held(i) || ways(i) > 1) return false;
    const near = ring.filter((step) => shape[i + step]);
    return near.length < 3 || near.every((step) => held(i + step));
  };
  const ends = lines.filter(isEnd);
  for (let i = ends.pop(); i !== undefined; i = ends.pop()) {
    if (!isEnd(i)) continue;
    shape[i] = 0;
    for (const step of ring) if (isEnd(i + step)) ends.push(i + step);
  }

  const drawn = lines.filter((i) => shape[i]);
  const place = new Map(drawn.map((i, k) => [i, k]));
  for (const i of drawn)
    for (const step of ring)
      if (shape[i + step] && !place.has(i + step)) place.set(i + step, place.size);
  const kept = [...place.keys()];
  const near = kept.map((i) => ring.flatMap((step) => place.get(i + step) ?? []));
  const inside = Uint8Array.from(kept, (i) => (held(i) ? 1 : 0));
  // Between two joints nothing pushes sideways, so a strut has no reason to bend.
  const fast = Uint8Array.from(kept, (i) => (held(i) || ways(i) > 2 ? 1 : 0));
  const straighten = (line: Float64Array) => {
    for (let round = 0; round < STRAIGHT; round++)
      for (let k = 0; k < line.length; k++) {
        if (fast[k] || !near[k].length) continue;
        let sum = 0;
        for (const n of near[k]) sum += line[n];
        // Further than half way to its neighbours' middle: long struts would take for ever otherwise.
        line[k] += 1.9 * (sum / near[k].length - line[k]);
      }
    return line;
  };
  return {
    x: straighten(Float64Array.from(kept, (i) => (i % nx) + 0.5)),
    y: straighten(Float64Array.from(kept, (i) => Math.floor(i / nx) + 0.5)),
    r: Float64Array.from(kept, (i) => deep[i]),
    near,
    inside,
    nooks: close(given, nx, ny, ROUND),
    bridges,
  };
}

/** Fills every nook too narrow for a disc of that size, and says how deep each cell then lies. */
function close(field: ArrayLike<number>, nx: number, ny: number, disc: number) {
  // A margin all round, or the rim would pass for the other side of a nook.
  const margin = Math.ceil(disc) + 2;
  const [w, h] = [nx + 2 * margin, ny + 2 * margin];
  const alpha = new Uint8Array(w * h);
  const at = (i: number) => (Math.floor(i / nx) + margin) * w + (i % nx) + margin;
  for (let i = 0; i < nx * ny; i++) alpha[at(i)] = 255 * clamp(field[i], 0, 1);
  const grown = distances(alpha, w, h);
  for (let i = 0; i < alpha.length; i++) alpha[i] = 255 * clamp(0.5 + grown[i] + disc, 0, 1);
  const deep = distances(alpha, w, h);
  return Float32Array.from({ length: nx * ny }, (_, i) => deep[at(i)] - disc);
}

/**
 * Paints struts, so many times as thick, as a field whose edge runs at a half. Where one meets
 * another, or a letter, the corner is rounded: that is where a plate would begin to tear.
 */
export function paint(bench: Bench, struts: Struts, times: number) {
  const { nx, ny, given } = bench;
  const { x, y, r, inside, nooks } = struts;
  const field = new Float64Array(nx * ny);
  for (let k = 0; k < x.length; k++) {
    if (inside[k]) continue;
    const reach = Math.max(SLIM, r[k] * times);
    // Within the sheet, however thick.
    const cx = clamp(x[k], reach, nx - reach);
    const cy = clamp(y[k], reach, ny - reach);
    const far = reach + SOFT;
    for (let j = Math.max(0, Math.floor(cy - far)); j < Math.min(ny, cy + far); j++)
      for (let i = Math.max(0, Math.floor(cx - far)); i < Math.min(nx, cx + far); i++) {
        const v = 0.5 + (reach - Math.hypot(i + 0.5 - cx, j + 0.5 - cy)) / (2 * SOFT);
        if (v > field[j * nx + i]) field[j * nx + i] = Math.min(1, v);
      }
  }
  const both = field.map((f, i) => Math.max(0.5 + (f - 0.5) * 2 * SOFT, given[i]));
  const round = close(both, nx, ny, ROUND);
  for (let i = 0; i < field.length; i++) {
    // A nook between two letters is theirs, and stays. A straight edge is no nook: half a cell's grace.
    const v = clamp(0.5 + Math.min(round[i] - 0.5, -nooks[i]) / (2 * SOFT), 0, 1);
    if (v > field[i]) field[i] = v;
  }
  return field;
}

/**
 * Makes every strut as thick as its work asks: where a lot of energy is stored in little bone it
 * grows, where bone idles it shrinks. In the best plate every part works equally hard.
 */
export function fit({ nx, ny }: Bench, struts: Struts, solid: Float64Array, effort: Float64Array) {
  const { x, y, r, near, inside } = struts;
  const hard = Float64Array.from(r, (reach, k) => {
    if (inside[k]) return 0;
    let [sum, bone] = [0, 1e-9];
    const far = Math.max(SLIM, reach);
    for (let j = Math.max(0, Math.floor(y[k] - far)); j < Math.min(ny, y[k] + far); j++)
      for (let i = Math.max(0, Math.floor(x[k] - far)); i < Math.min(nx, x[k] + far); i++) {
        sum += effort[j * nx + i] * solid[j * nx + i];
        bone += solid[j * nx + i];
      }
    return sum / bone;
  });
  // What a letter would say of itself is no guide to the strut that ends in it.
  for (let k = 0; k < r.length; k++) {
    const own = near[k].filter((n) => !inside[n]);
    if (inside[k] && own.length) hard[k] = own.reduce((sum, n) => sum + hard[n], 0) / own.length;
  }
  const even = smooth(hard, near, 30);
  let [sum, bone] = [0, 1e-9];
  for (let k = 0; k < r.length; k++)
    if (!inside[k]) {
      sum += even[k] * r[k];
      bone += r[k];
    }
  const fair = sum / bone;
  const next = r.map((reach, k) =>
    Math.max(SLIM / 2, reach * clamp((even[k] / fair) ** 0.4, 0.6, 1.6)),
  );
  return { ...struts, r: smooth(next, near, 12) };
}
