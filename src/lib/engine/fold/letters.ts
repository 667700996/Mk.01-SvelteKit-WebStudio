/**
 * A word as an outline to cut. Capitals, figures and Hangul are drawn with this lab's own pen. For any
 * other sign the page's typeface is the model: its contour is traced again with few straight edges, from
 * one point of a grid to another. Edges of the same few directions, all on one grid, share their folds. A
 * free drawing of the same sign would need many times more.
 *
 * Which edges, is a matter of the shortest way: each edge costs what it strays from the contour, and
 * something for being there at all. The cheapest closed way around is found, not guessed.
 */
import { loops } from "../ground/outline";
import type { Point } from "../ground/planar";
import { partsOf } from "../word";
import { strokesOf } from "./alphabet";
import { type Hand, HANDS, heightOf } from "./hangul";
import { outlined, PEN } from "./pen";
import { areaOf, type Shape } from "./shape";

/** One sign, with its left edge at 0. The line that capitals stand on is at 0 too. */
export interface Glyph {
  loops: Point[][];
  width: number;
  /** A space comes before it. */
  apart: boolean;
}

/** How many cells of the grid a traced capital is high. */
const TALL = 16;
/** How high one is in the end: as high as the pen makes it. */
const HIGH = 10 + 2 * PEN;
/** Pixels to a cell. */
const FINE = 16;
/** What an edge costs, in cells² of paper cut wrongly. */
const BEND = 2.2;
/** How much worse it is to stray far than to stray often, and how far is too far. */
const SHARP = 0.5;
const MOST = 2;
/** A contour's own corners may be so far from those of the drawing. */
const NEAR = 0.8;
/** Directions that an edge may have, and what the rarer ones cost on top. */
const WAYS: readonly [x: number, y: number, more: number][] = [
  [1, 0, 0],
  [1, 1, 0.3],
  [1, 2, 1],
  [2, 1, 1],
  [1, 3, 1],
].flatMap(([x, y, more]) =>
  [
    [x, y],
    [-y, x],
    [-x, -y],
    [y, -x],
    ...(x && y && x !== y
      ? [
          [-x, y],
          [-y, -x],
          [x, -y],
          [y, x],
        ]
      : []),
  ].map(([a, b]): [number, number, number] => [a, b, more]),
);

/** The cheapest closed way along a contour, in points of the grid. Null if nothing is left of it. */
export function traced(contour: readonly Point[]): Point[] | null {
  // Even steps along the contour, so that every part of it counts alike.
  const steps: Point[] = [];
  contour.forEach(([x, y], i) => {
    const [u, v] = contour[(i + 1) % contour.length];
    const n = Math.max(1, Math.round(Math.hypot(u - x, v - y) * 12));
    for (let k = 0; k < n; k++) steps.push([x + ((u - x) * k) / n, y + ((v - y) * k) / n]);
  });
  const n = steps.length;
  const lengths = new Float64Array(2 * n + 1);
  const at = (i: number) => steps[i % n];
  for (let i = 0; i < 2 * n; i++)
    lengths[i + 1] = lengths[i] + Math.hypot(at(i + 1)[0] - at(i)[0], at(i + 1)[1] - at(i)[1]);

  // Points of the grid near the contour, each at the step that is nearest to it. One that lies
  // between two strokes is there twice.
  const stops: { x: number; y: number; step: number }[] = [];
  const known = new Map<string, number[]>();
  const away = (i: number, x: number, y: number) => Math.hypot(at(i)[0] - x, at(i)[1] - y);
  for (let i = 0; i < n; i++)
    for (let x = Math.floor(at(i)[0]); x <= at(i)[0] + 1; x++)
      for (let y = Math.floor(at(i)[1]); y <= at(i)[1] + 1; y++) {
        const far = away(i, x, y);
        if (far > NEAR || far > away(i + n - 1, x, y) || far >= away(i + 1, x, y)) continue;
        const key = `${x},${y}`;
        const others = known.get(key) ?? [];
        if (others.some((step) => Math.min(Math.abs(step - i), n - Math.abs(step - i)) < 3))
          continue;
        known.set(key, [...others, i]);
        stops.push({ x, y, step: i });
      }
  stops.sort((a, b) => a.step - b.step);
  const m = stops.length;

  /** The paper between an edge and its part of the contour. */
  const strays = (a: (typeof stops)[number], b: (typeof stops)[number]) => {
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const length = Math.hypot(dx, dy);
    const last = b.step > a.step ? b.step : b.step + n;
    let sum = 0;
    for (let i = a.step; i < last; i++) {
      const [x, y] = at(i);
      const along = ((x - a.x) * dx + (y - a.y) * dy) / length;
      const over = Math.max(0, -along, along - length);
      const beside = Math.abs((x - a.x) * dy - (y - a.y) * dx) / length;
      if (beside > MOST || over > MOST) return Infinity;
      const d = Math.hypot(beside, over);
      sum += d * (1 + SHARP * d) * (lengths[i + 1] - lengths[i]);
    }
    return sum;
  };
  // Every edge there may be, by where it begins.
  const edges = stops.map((a) => {
    const from: { to: number; cost: number; way: number }[] = [];
    stops.forEach((b, to) => {
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const way = WAYS.findIndex(([x, y]) => x * dy === y * dx && x * dx + y * dy > 0);
      if (way < 0) return;
      const ahead = lengths[b.step > a.step ? b.step : b.step + n] - lengths[a.step];
      if (ahead > 2 * Math.hypot(dx, dy) + 1) return;
      const cost = strays(a, b) + BEND * (1 + 2 / Math.hypot(dx, dy)) + WAYS[way][2];
      if (cost < Infinity) from.push({ to, cost, way });
    });
    return from;
  });

  // Once around, from each stop on the first stretch in turn: one of them is on the best way.
  let best: { cost: number; way: number[] } | null = null;
  const stretch = stops.filter(({ step }) => lengths[step] <= 2.5).length;
  for (let first = 0; first < stretch; first++) {
    const cost = new Float64Array(m + 1).fill(Infinity);
    const before = new Int32Array(m + 1).fill(-1);
    cost[0] = 0;
    for (let k = 0; k < m; k++) {
      if (cost[k] === Infinity) continue;
      for (const edge of edges[(first + k) % m]) {
        // Where it goes, counted from the first stop. That one is also the last.
        const to = (edge.to - first + m) % m || m;
        if (to <= k) continue;
        if (cost[k] + edge.cost >= cost[to]) continue;
        cost[to] = cost[k] + edge.cost;
        before[to] = k;
      }
    }
    if (cost[m] === Infinity || (best && cost[m] >= best.cost)) continue;
    const way: number[] = [];
    for (let k = before[m]; k >= 0; k = before[k]) way.unshift((first + k) % m);
    best = { cost: cost[m], way };
  }
  if (!best) return null;
  const loop = best.way.map((k): Point => [stops[k].x, stops[k].y]);
  const straight = loop.filter(([x, y], i) => {
    const [a, b] = [loop.at(i - 1)!, loop[(i + 1) % loop.length]];
    return (x - a[0]) * (b[1] - y) !== (y - a[1]) * (b[0] - x);
  });
  return straight.length > 2 && Math.abs(areaOf(straight)) >= 1 ? straight : null;
}

/** The signs of a word, as this lab draws them. */
export function glyphs(word: string, family: string, hand: Hand = HANDS[0]): Glyph[] {
  const parts = partsOf(word);
  const height = Math.max(10, ...parts.map((part) => heightOf(part, hand)));
  const found: Glyph[] = [];
  let apart = false;
  for (const part of parts) {
    if (!part.trim()) {
      apart = true;
      continue;
    }
    const strokes = strokesOf(part, height, hand);
    const loops = strokes ? outlined(strokes) : tracedAs(part, family);
    if (!loops?.length) continue;
    const xs = loops.flat().map(([x]) => x);
    const left = Math.min(...xs);
    found.push({
      loops: loops.map((loop) => loop.map(([x, y]): Point => [x - left, y])),
      width: Math.max(...xs) - left,
      apart: apart && found.length > 0,
    });
    apart = false;
  }
  return found;
}

/** A sign as the page's typeface has it, on the grid. */
function tracedAs(sign: string, family: string): Point[][] {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  let px = 100;
  const font = () => (g.font = `700 ${px}px ${family}`);
  font();
  px *= (TALL * FINE) / g.measureText("H").actualBoundingBoxAscent;
  font();
  const edge = 4 * FINE;
  canvas.width = Math.ceil(g.measureText(sign).width) + 2 * edge;
  canvas.height = 3 * TALL * FINE;
  font();
  g.fillText(sign, edge, 2 * TALL * FINE);
  const { data, width, height } = g.getImageData(0, 0, canvas.width, canvas.height);
  const alpha = Uint8Array.from({ length: width * height }, (_, i) => data[4 * i + 3]);
  return onGrid(
    loops(alpha, width, height).map((loop) =>
      loop.map(([x, y]): Point => [x / FINE, 2 * TALL - y / FINE]),
    ),
  ).map((loop) => loop.map(([x, y]): Point => [(x * HIGH) / TALL, (y * HIGH) / TALL - PEN]));
}

/** Contours as drawn, traced from line to line of the grid. The outer edges of a sign lie on lines. */
export function onGrid(contours: readonly Point[][]): Point[][] {
  const all = contours.flat();
  if (!all.length) return [];
  const range = (axis: 0 | 1) => {
    const values = all.map((point) => point[axis]);
    const least = values.reduce((a, b) => Math.min(a, b));
    const most = values.reduce((a, b) => Math.max(a, b));
    return { least, scale: Math.max(1, Math.round(most - least)) / (most - least) };
  };
  const [x, y] = [range(0), range(1)];
  return contours.flatMap((loop) => {
    const found = traced(
      loop.map(
        ([u, v]): Point => [(u - x.least) * x.scale, Math.round(y.least) + (v - y.least) * y.scale],
      ),
    );
    return found ? [found] : [];
  });
}

/** Letters may stand nearer or further. Hangul has other hands to try, so there are fewer gaps for each. */
const GAPS = [3, 3.5, 4, 5, 2.5, 6, 4.5, 7];
const GAPS_BY_HAND = [3, 4, 5];
/** How often a word is set with another gap after each letter, if no even one will do. */
const UNEVEN = 12;
const MARGIN = 2;

/** Sheets for a word, one to try after the other. None if there is nothing to cut out. */
export function sheetsFor(word: string, family: string): Shape[] {
  const several = /[가-힣]/.test(word.normalize("NFC"));
  const drawn = (several ? HANDS : HANDS.slice(0, 2)).map((hand) => glyphs(word, family, hand));
  const signs = drawn[0].length;
  if (!signs) return [];
  const even = several
    ? GAPS_BY_HAND.flatMap((gap) => drawn.map((glyphs) => ({ glyphs, gaps: [gap] })))
    : GAPS.map((gap) => ({ glyphs: drawn[0], gaps: [gap] }));
  const uneven = Array.from({ length: UNEVEN }, (_, k) => ({
    glyphs: drawn[(k + 1) % drawn.length],
    // Steps of three, five and seven through eight gaps come by all of them, each in another order.
    gaps: GAPS.map((_, i) => GAPS[(k + (3 + 2 * (k % 3)) * i) % GAPS.length]),
  }));
  const alone = (several ? drawn : drawn.slice(0, 1)).map((glyphs) => ({ glyphs, gaps: [0] }));
  // What fails with one even gap often fails with all of them. So the two take turns.
  const both = [even, uneven].map((list) => list.map((one, i) => ({ ...one, turn: i })));
  const all = signs > 1 ? both.flat().sort((a, b) => a.turn - b.turn) : alone;
  return all.map(({ glyphs, gaps }) => sheetOf(glyphs, gaps, MARGIN));
}

/** What a space is wide, besides the gaps around it. */
const SPACE = 3;

/** A sheet with the signs side by side, and these gaps between them, over and over. */
export function sheetOf(signs: readonly Glyph[], gaps: readonly number[], margin: number): Shape {
  const ys = signs.flatMap((sign) => sign.loops.flat().map(([, y]) => y));
  const [low, high] = [Math.min(...ys), Math.max(...ys)];
  let x = margin;
  const all = signs.flatMap((sign, i) => {
    if (i) x += gaps[(i - 1) % gaps.length] + (sign.apart ? SPACE : 0);
    const left = x;
    x += sign.width;
    return sign.loops.map((loop) => loop.map(([u, v]): Point => [u + left, v - low + margin]));
  });
  return { loops: all, width: x + margin, height: high - low + 2 * margin };
}
