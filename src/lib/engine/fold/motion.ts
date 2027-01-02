/**
 * From the flat sheet to the folded one. Stiff panels with hinges lock at once, but paper bends and
 * gives a little. So every panel wants to stay as it is, every hinge wants its share of the half
 * turn, and between them they settle, over and over (as rigid as possible: Sorkine and Alexa,
 * 2007).
 *
 * The end is known, so it begins there, and unfolds. A fold that clasps most of the stack opens
 * first, as with a parcel, so paper gets less into the way of paper. That it never does is not
 * looked at. How far the paper gave is measured.
 */
import {
  type Envelope,
  envelopeOf,
  type Factor,
  factorise,
  numbered,
  solve,
} from "../ground/envelope";
import type { Creased } from "./creases";
import { type Flat, moved } from "./flat";

/** Which way each edge folds, seen from the side that is up: 1 away, −1 towards the eye, 0 not at all. */
export function waysOf({ edges }: Creased, { facetOf, facets }: Flat, heights: ArrayLike<number>) {
  return Int8Array.from(edges, ({ left, right }) => {
    const [f, g] = [facetOf[left], facetOf[right]];
    if (f < 0 || g < 0 || f === g) return 0;
    return heights[g] > heights[f] === facets[f].upright ? -1 : 1;
  });
}

export interface Stretch {
  /** The root of the mean square over all lines, at the moment when it is largest. */
  whole: number;
  /** The one line at the one moment that gives most. */
  most: number;
}
export interface Motion {
  /** Corners in space for one moment after the other, the flat sheet first and the folded one last. */
  frames: Float32Array;
  count: number;
  /** Corners in each. */
  points: number;
  /** How much longer or shorter the lines on the paper are than they should be, as a share of their length. */
  stretch: Stretch;
}

const FRAMES = 48;
/** Turns of settling for each moment. */
const SETTLING = 40;
/** Moments in which the sheet comes to lie quite flat. */
const LAST = 14;
/** How much a hinge weighs against the paper. */
const HINGE = 0.04;
/** How far the folds are spread out in time: at 0 all open at once, at 1 the last begins when the first is half done. */
const SPREAD = 1;

/** One panel: its corners, and what a corner's place says about how the panel has turned. */
interface Panel {
  corners: number[];
  /** Two numbers for each corner. */
  pulls: Float64Array;
}

/** The stiffness of the faces, by the cotangents of their angles (Pinkall and Polthier, 1993). Each face
 * is a fan around its middle, and the middle goes where the corners go. */
function stiffness({ points, faces }: Creased, { facets }: Flat) {
  const entries: [number, number, number][] = [];
  const panels = facets.map(({ faces: own }): Panel => {
    const corners = [...new Set(own.flatMap((face) => faces[face]))];
    const pulls = new Float64Array(2 * corners.length);
    for (const face of own) {
      const ring = faces[face];
      const n = ring.length;
      const middle = [0, 1].map((k) => ring.reduce((sum, one) => sum + points[one][k], 0) / n);
      // Between a corner and the middle, and between a corner and the next.
      const spokes = new Float64Array(n);
      const rims = new Float64Array(n);
      for (let i = 0; i < n; i++) {
        const next = (i + 1) % n;
        const [ax, ay] = [points[ring[i]][0] - middle[0], points[ring[i]][1] - middle[1]];
        const [bx, by] = [points[ring[next]][0] - middle[0], points[ring[next]][1] - middle[1]];
        const area = ax * by - ay * bx;
        // Three corners on one line have no area, and no say.
        if (area < 1e-9) continue;
        rims[i] += (ax * bx + ay * by) / area / 2;
        spokes[i] += (bx * (bx - ax) + by * (by - ay)) / area / 2;
        spokes[next] += (ax * (ax - bx) + ay * (ay - by)) / area / 2;
      }
      const all = spokes.reduce((sum, one) => sum + one, 0);
      const weight = new Float64Array(n * n);
      for (let i = 0; i < n; i++) {
        const next = (i + 1) % n;
        weight[i * n + i] += spokes[i] + rims[i];
        weight[next * n + next] += rims[i];
        weight[i * n + next] -= rims[i];
        weight[next * n + i] -= rims[i];
        for (let j = 0; j < n; j++) weight[i * n + j] += all / n / n - (spokes[i] + spokes[j]) / n;
      }
      for (let i = 0; i < n; i++) {
        const at = 2 * corners.indexOf(ring[i]);
        for (let j = 0; j < n; j++) {
          const value = weight[i * n + j];
          pulls[at] += value * points[ring[j]][0];
          pulls[at + 1] += value * points[ring[j]][1];
          if (ring[j] <= ring[i]) entries.push([ring[i], ring[j], value]);
        }
      }
    }
    return { corners, pulls };
  });
  return { panels, entries };
}

/** The turn that fits best: the axis that grows fastest under this matrix (Davenport, 1968). */
function settled(m: Float64Array, q: Float64Array, at: number, steps: number) {
  let shift = 0;
  for (let i = 0; i < 16; i += 4)
    shift = Math.max(
      shift,
      Math.abs(m[i]) + Math.abs(m[i + 1]) + Math.abs(m[i + 2]) + Math.abs(m[i + 3]),
    );
  let w = q[at];
  let x = q[at + 1];
  let y = q[at + 2];
  let z = q[at + 3];
  for (let k = 0; k < steps; k++) {
    const a = (m[0] + shift) * w + m[1] * x + m[2] * y + m[3] * z;
    const b = m[4] * w + (m[5] + shift) * x + m[6] * y + m[7] * z;
    const c = m[8] * w + m[9] * x + (m[10] + shift) * y + m[11] * z;
    const d = m[12] * w + m[13] * x + m[14] * y + (m[15] + shift) * z;
    const size = Math.sqrt(a * a + b * b + c * c + d * d) || 1;
    w = a / size;
    x = b / size;
    y = c / size;
    z = d / size;
  }
  q[at] = w;
  q[at + 1] = x;
  q[at + 2] = y;
  q[at + 3] = z;
}

/** The matrix whose longest axis is the turn that lays p on q best, from Σ p qᵀ, row by row. */
function davenport(s: ArrayLike<number>, m: Float64Array) {
  const xx = s[0];
  const xy = s[1];
  const xz = s[2];
  const yx = s[3];
  const yy = s[4];
  const yz = s[5];
  const zx = s[6];
  const zy = s[7];
  const zz = s[8];
  m[0] = xx + yy + zz;
  m[1] = m[4] = yz - zy;
  m[2] = m[8] = zx - xz;
  m[3] = m[12] = xy - yx;
  m[5] = xx - yy - zz;
  m[6] = m[9] = xy + yx;
  m[7] = m[13] = zx + xz;
  m[10] = yy - xx - zz;
  m[11] = m[14] = yz + zy;
  m[15] = zz - xx - yy;
}

function rotated(q: ArrayLike<number>, at: number, x: number, y: number, z: number) {
  const [w, a, b, c] = [q[at], q[at + 1], q[at + 2], q[at + 3]];
  const [s, t, u] = [2 * (b * z - c * y), 2 * (c * x - a * z), 2 * (a * y - b * x)];
  return [x + w * s + b * u - c * t, y + w * t + c * s - a * u, z + w * u + a * t - b * s];
}

export function* motion(
  sheet: Creased,
  lying: Flat,
  heights: ArrayLike<number>,
  spread = SPREAD,
): Generator<number, Motion> {
  const { points, edges } = sheet;
  const { facets, facetOf } = lying;
  const n = points.length;
  const { panels, entries } = stiffness(sheet, lying);

  // Corners are numbered so that neighbours are near each other. One is held, or all could drift away.
  const beside: Set<number>[] = points.map(() => new Set());
  for (const [i, j] of entries)
    if (i !== j) {
      beside[i].add(j);
      beside[j].add(i);
    }
  const place = numbered(beside.map((all) => [...all]));
  const matrix: Envelope = envelopeOf(n, [
    ...entries.map(([i, j, v]): [number, number, number] => [place[i], place[j], v]),
    [n - 1, n - 1, 1],
  ]);
  const factor: Factor = factorise(matrix);
  for (const { corners } of panels) corners.forEach((corner, i) => (corners[i] = place[corner]));

  const ways = waysOf(sheet, lying, heights);
  interface Hinge {
    other: number;
    /** Along the fold, on the paper, for the panel on its left. The one on the right has it the other way. */
    x: number;
    y: number;
    weight: number;
    /** How much of the stack it clasps, up to 1. */
    clasps: number;
  }
  const hinges: Hinge[][] = panels.map(() => []);
  edges.forEach(({ from, to, left, right }, edge) => {
    if (!ways[edge]) return;
    const [dx, dy] = [points[to][0] - points[from][0], points[to][1] - points[from][1]];
    const weight = 4 * HINGE * Math.hypot(dx, dy);
    const turn = ways[edge] / Math.hypot(dx, dy);
    const [f, g] = [facetOf[left], facetOf[right]];
    const [low, high] = [heights[f], heights[g]].sort((a, b) => a - b);
    const clasps = Math.min(high, facets.length - low) / facets.length;
    hinges[f].push({ other: g, x: dx * turn, y: dy * turn, weight, clasps });
    hinges[g].push({ other: f, x: -dx * turn, y: -dy * turn, weight, clasps });
  });

  // Folded: everything lies flat already, some of it turned over.
  const turns = new Float64Array(4 * panels.length);
  facets.forEach(({ move: [a, , c], upright }, f) => {
    const half = Math.atan2(c, a) / 2;
    turns.set(
      upright ? [Math.cos(half), 0, 0, Math.sin(half)] : [0, Math.cos(half), Math.sin(half), 0],
      4 * f,
    );
  });
  const at = [0, 1, 2].map(() => new Float64Array(n));
  const [ax, ay, az] = at;

  const settleCorners = () => {
    for (const axis of at) axis.fill(0);
    for (let f = 0; f < panels.length; f++) {
      const { corners, pulls } = panels[f];
      const [w, x, y, z] = [turns[4 * f], turns[4 * f + 1], turns[4 * f + 2], turns[4 * f + 3]];
      const [r00, r01] = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z)];
      const [r10, r11] = [2 * (x * y + w * z), 1 - 2 * (x * x + z * z)];
      const [r20, r21] = [2 * (x * z - w * y), 2 * (y * z + w * x)];
      for (let i = 0; i < corners.length; i++) {
        const to = corners[i];
        const u = pulls[2 * i];
        const v = pulls[2 * i + 1];
        ax[to] += r00 * u + r01 * v;
        ay[to] += r10 * u + r11 * v;
        az[to] += r20 * u + r21 * v;
      }
    }
    for (const axis of at) solve(matrix, factor, axis);
  };

  const m = new Float64Array(16);
  const sums = new Float64Array(9);
  const settlePanels = (share: number) => {
    for (let f = 0; f < panels.length; f++) {
      const { corners, pulls } = panels[f];
      sums.fill(0);
      for (let i = 0; i < corners.length; i++) {
        const from = corners[i];
        const u = pulls[2 * i];
        const v = pulls[2 * i + 1];
        sums[0] += u * ax[from];
        sums[1] += u * ay[from];
        sums[2] += u * az[from];
        sums[3] += v * ax[from];
        sums[4] += v * ay[from];
        sums[5] += v * az[from];
      }
      davenport(sums, m);
      for (const { other, x, y, weight, clasps } of hinges[f]) {
        const closed = Math.min(1, Math.max(0, share * (1 + spread) - clasps * spread));
        const [cos, sin] = [Math.cos((closed * Math.PI) / 2), Math.sin((closed * Math.PI) / 2)];
        // The neighbour's turn, and then back over the hinge.
        const w = turns[4 * other];
        const a = turns[4 * other + 1];
        const b = turns[4 * other + 2];
        const c = turns[4 * other + 3];
        const p = -sin * x;
        const q = -sin * y;
        const want0 = w * cos - a * p - b * q;
        const want1 = w * p + a * cos - c * q;
        const want2 = w * q + b * cos + c * p;
        const want3 = c * cos + a * q - b * p;
        m[0] += weight * want0 * want0;
        m[5] += weight * want1 * want1;
        m[10] += weight * want2 * want2;
        m[15] += weight * want3 * want3;
        m[1] = m[4] = m[1] + weight * want0 * want1;
        m[2] = m[8] = m[2] + weight * want0 * want2;
        m[3] = m[12] = m[3] + weight * want0 * want3;
        m[6] = m[9] = m[6] + weight * want1 * want2;
        m[7] = m[13] = m[7] + weight * want1 * want3;
        m[11] = m[14] = m[11] + weight * want2 * want3;
      }
      settled(m, turns, 4 * f, 12);
    }
  };

  const frames = new Float32Array(FRAMES * n * 3);
  settleCorners();
  for (let k = FRAMES - 1; k >= 0; k--) {
    for (let i = 0; i < SETTLING; i++) {
      settlePanels(k / (FRAMES - 1));
      settleCorners();
    }
    for (let i = 0; i < n; i++)
      for (let axis = 0; axis < 3; axis++) frames[(k * n + i) * 3 + axis] = at[axis][place[i]];
    yield 1 - k / FRAMES;
  }
  steady(frames, sheet, lying);
  return { frames, count: FRAMES, points: n, stretch: stretchOf(frames, sheet) };
}

/** Longer lines count for more: a hair's breadth is a lot for a short one. */
function stretchOf(frames: Float32Array, { points, edges }: Creased): Stretch {
  const stretch = { whole: 0, most: 0 };
  for (let start = 0; start < frames.length; start += 3 * points.length) {
    let [sum, all] = [0, 0];
    for (const { from, to } of edges) {
      const [[x, y], [u, v]] = [points[from], points[to]];
      const [i, j] = [start + 3 * from, start + 3 * to];
      const length = Math.hypot(u - x, v - y);
      const now = Math.hypot(
        frames[j] - frames[i],
        frames[j + 1] - frames[i + 1],
        frames[j + 2] - frames[i + 2],
      );
      stretch.most = Math.max(stretch.most, Math.abs(now / length - 1));
      sum += (now - length) ** 2 / length;
      all += length;
    }
    stretch.whole = Math.max(stretch.whole, Math.sqrt(sum / all));
  }
  return stretch;
}

/** Nothing said where the sheet floats, or how it is turned. Each moment is laid onto the next, and
 * what turn is left is shared out: the flat sheet lies with its letters upright, the folded one
 * with its cutting line from left to right. */
function steady(frames: Float32Array, { points, faces, shape }: Creased, lying: Flat) {
  const n = points.length;
  const middleOf = (from: ArrayLike<number>, start: number) => {
    const sum = [0, 0, 0];
    for (let i = 0; i < 3 * n; i++) sum[i % 3] += from[start + i] / n;
    return sum;
  };
  const m = new Float64Array(16);
  /** The best turn from one set of corners to another, both around their middles. */
  const bestTurn = (a: ArrayLike<number>, i: number, b: ArrayLike<number>, j: number) => {
    const [p, q] = [middleOf(a, i), middleOf(b, j)];
    const sums = new Float64Array(9);
    for (let k = 0; k < n; k++)
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++)
          sums[3 * r + c] += (a[i + 3 * k + r] - p[r]) * (b[j + 3 * k + c] - q[c]);
    davenport(sums, m);
    const turn = Float64Array.of(1, 0.01, 0.02, 0.03);
    settled(m, turn, 0, 200);
    return turn;
  };
  const place = (k: number, turn: ArrayLike<number>, to: readonly number[]) => {
    const start = 3 * n * k;
    const from = middleOf(frames, start);
    for (let i = start; i < start + 3 * n; i += 3) {
      const [x, y, z] = rotated(
        turn,
        0,
        frames[i] - from[0],
        frames[i + 1] - from[1],
        frames[i + 2] - from[2],
      );
      frames.set([x + to[0], y + to[1], z + to[2]], i);
    }
  };
  for (let k = FRAMES - 2; k >= 0; k--)
    place(k, bestTurn(frames, 3 * n * k, frames, 3 * n * (k + 1)), [0, 0, 0]);
  const paper = Float64Array.from(points.flatMap(([x, y]) => [x, y, 0]));
  const back = bestTurn(frames, 0, paper, 0);
  if (back[0] < 0) back.forEach((v, i) => (back[i] = -v));
  const whole = 2 * Math.acos(Math.min(1, back[0]));
  const size = Math.hypot(back[1], back[2], back[3]) || 1;

  // Where the middle of the corners belongs, with the sheet around it in the middle of the table.
  const [first, last] = [middleOf(paper, 0), foldedMiddle(points, faces, lying)];
  first[0] -= shape.width / 2;
  first[1] -= shape.height / 2;
  const left: number[] = [];
  for (let k = 0; k < FRAMES; k++) {
    const share = 1 - k / (FRAMES - 1);
    const part = share * share * (3 - 2 * share);
    const [c, s] = [Math.cos((whole * part) / 2), Math.sin((whole * part) / 2) / size];
    place(
      k,
      [c, back[1] * s, back[2] * s, back[3] * s],
      [0, 1, 2].map((axis) => part * first[axis] + (1 - part) * last[axis]),
    );
    const start = 3 * n * k;
    // A large sheet is not quite settled when it is flat again. What is left goes in the last moments.
    if (!k)
      for (let i = 0; i < n; i++)
        left.push(
          points[i][0] - shape.width / 2 - frames[3 * i],
          points[i][1] - shape.height / 2 - frames[3 * i + 1],
          -frames[3 * i + 2],
        );
    const fade = Math.max(0, 1 - k / LAST) ** 2;
    for (let i = 0; i < 3 * n; i++) frames[start + i] += fade * left[i];
    let low = Infinity;
    for (let i = start + 2; i < start + 3 * n; i += 3) low = Math.min(low, frames[i]);
    for (let i = start + 2; i < start + 3 * n; i += 3) frames[i] -= low;
  }
}

/** The mean of all corners on the folded sheet, seen from the middle of its line. */
function foldedMiddle(
  points: Creased["points"],
  faces: Creased["faces"],
  { facets, facetOf }: Flat,
): number[] {
  const home = new Int32Array(points.length);
  faces.forEach((corners, face) => {
    if (face) for (const corner of corners) home[corner] = facetOf[face];
  });
  const all = points.map((point, i) => moved(facets[home[i]].move, point));
  const xs = all.map(([x]) => x);
  const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
  return [
    xs.reduce((sum, x) => sum + x, 0) / all.length - middle,
    all.reduce((sum, [, y]) => sum + y, 0) / all.length,
    0,
  ];
}
