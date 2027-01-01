/**
 * How a word is written: the middle of every stroke, thinned out of the drawn word, and one way to
 * go along all of it with as little as possible gone over twice.
 */
import { loops } from "../ground/outline";
import type { Point } from "../ground/planar";

export type Line = Point[];

const RING = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
] as const;

/** Peels a shape from its edges until lines of one pixel are left (Zhang and Suen, 1984). */
export function thin(shape: Uint8Array, width: number, height: number): Uint8Array {
  const on = shape.slice();
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? 0 : on[y * width + x];
  for (let changed = true; changed; ) {
    changed = false;
    for (const turn of [0, 1]) {
      const gone: number[] = [];
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          if (!on[y * width + x]) continue;
          const ring = RING.map(([dx, dy]) => at(x + dx, y + dy));
          const count = ring.reduce<number>((sum, one) => sum + one, 0);
          if (count < 2 || count > 6) continue;
          if (ring.filter((one, i) => !one && ring[(i + 1) % 8]).length !== 1) continue;
          const [n, , e, , s, , w] = ring;
          if (turn ? n * e * w || n * s * w : n * e * s || e * s * w) continue;
          gone.push(y * width + x);
        }
      for (const i of gone) on[i] = 0;
      changed ||= gone.length > 0;
    }
  }
  // A dot that is as wide as it is high goes from all sides at once, and nothing would be left of it.
  const seen = new Uint8Array(shape.length);
  shape.forEach((inside, start) => {
    if (!inside || seen[start]) return;
    const own = [start];
    seen[start] = 1;
    for (const i of own)
      for (const [dx, dy] of RING) {
        const [x, y] = [(i % width) + dx, Math.floor(i / width) + dy];
        const next = y * width + x;
        if (x < 0 || y < 0 || x >= width || y >= height || !shape[next] || seen[next]) continue;
        seen[next] = 1;
        own.push(next);
      }
    if (own.some((i) => on[i])) return;
    const middle = [0, 0];
    for (const i of own) {
      middle[0] += (i % width) / own.length;
      middle[1] += Math.floor(i / width) / own.length;
    }
    const off = (i: number) =>
      Math.hypot((i % width) - middle[0], Math.floor(i / width) - middle[1]);
    on[own.reduce((best, i) => (off(i) < off(best) ? i : best))] = 1;
  });
  return on;
}

/** Lines between ends and crossings. Two lines that meet do so in the same point. */
export interface Web {
  nodes: Point[];
  edges: { from: number; to: number; line: Line; length: number }[];
}

const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lengthOf = (line: Line) =>
  line.reduce((sum, point, i) => (i ? sum + far(line[i - 1], point) : 0), 0);

/** Reads the lines out of a thinned shape. Side shoots shorter than `stub` are left out. */
export function trace(on: Uint8Array, width: number, height: number, stub: number): Web {
  const at = (i: number) => {
    const [x, y] = [i % width, Math.floor(i / width)];
    return RING.flatMap(([dx, dy]) => {
      const [u, v] = [x + dx, y + dy];
      if (u < 0 || v < 0 || u >= width || v >= height || !on[v * width + u]) return [];
      // Round a corner the way along the sides is enough.
      if (dx && dy && (on[y * width + u] || on[v * width + x])) return [];
      return [v * width + u];
    });
  };
  const pixels = Array.from(on.keys()).filter((i) => on[i]);
  const degree = new Map(pixels.map((i) => [i, at(i).length]));
  const point = (i: number): Point => [(i % width) + 0.5, Math.floor(i / width) + 0.5];
  const nodes: Point[] = [];
  const nodeOf = new Map<number, number>();
  const edges: Web["edges"] = [];
  const claim = (i: number) => {
    if (!nodeOf.has(i)) nodeOf.set(i, nodes.push(point(i)) - 1);
    return nodeOf.get(i)!;
  };
  const walked = new Set<string>();
  const key = (a: number, b: number) => (a < b ? `${a} ${b}` : `${b} ${a}`);
  const walk = (from: number, first: number) => {
    const way = [from, first];
    walked.add(key(from, first));
    while (degree.get(way[way.length - 1]) === 2 && way[way.length - 1] !== from) {
      const [before, here] = way.slice(-2);
      const next = at(here).find((i) => i !== before);
      if (next === undefined) break;
      walked.add(key(here, next));
      way.push(next);
    }
    const line = way.map(point);
    edges.push({
      from: claim(from),
      to: claim(way[way.length - 1]),
      line,
      length: lengthOf(line),
    });
  };
  for (const i of pixels) {
    if (degree.get(i) === 2) continue;
    if (!degree.get(i)) {
      // A dot: the pen goes down and comes up again, with a stroke too short to see.
      const node = claim(i);
      const [x, y] = nodes[node];
      const to = nodes.push([x + 0.5, y]) - 1;
      edges.push({ from: node, to, line: [nodes[node], nodes[to]], length: 0.5 });
      continue;
    }
    for (const next of at(i)) if (!walked.has(key(i, next))) walk(i, next);
  }
  // What is left has neither end nor crossing: rings.
  for (const i of pixels)
    if (degree.get(i) === 2 && at(i).some((next) => !walked.has(key(i, next))))
      walk(i, at(i).find((next) => !walked.has(key(i, next)))!);
  return tidy({ nodes, edges }, stub);
}

/** Takes out side shoots, and joins what they leave: crossings that no longer are. */
function tidy({ nodes, edges }: Web, stub: number): Web {
  let left = edges;
  for (;;) {
    const ends = nodes.map(() => 0);
    for (const { from, to } of left) {
      ends[from] += 1;
      ends[to] += 1;
    }
    // Crossings a stub apart are one: thinning draws them out where thick strokes meet.
    const near = left.find(
      ({ from, to, length }) => from !== to && length < stub && ends[from] > 2 && ends[to] > 2,
    );
    if (near) {
      const middle: Point = [
        (nodes[near.from][0] + nodes[near.to][0]) / 2,
        (nodes[near.from][1] + nodes[near.to][1]) / 2,
      ];
      const one = nodes.push(middle) - 1;
      const is = (node: number) => node === near.from || node === near.to;
      left = left
        .filter((edge) => edge !== near)
        .map((edge) => {
          const line = edge.line.slice();
          if (is(edge.from)) line[0] = middle;
          if (is(edge.to)) line[line.length - 1] = middle;
          return {
            from: is(edge.from) ? one : edge.from,
            to: is(edge.to) ? one : edge.to,
            line,
            length: lengthOf(line),
          };
        });
      continue;
    }
    const shoot = left
      .filter(
        ({ from, to, length }) =>
          length < stub &&
          Math.min(ends[from], ends[to]) === 1 &&
          Math.max(ends[from], ends[to]) > 2,
      )
      .sort((a, b) => a.length - b.length)[0];
    if (shoot) {
      left = left.filter((edge) => edge !== shoot);
      continue;
    }
    const middle = ends.findIndex((n, node) => {
      const here = left.filter(({ from, to }) => from === node || to === node);
      return n === 2 && here.length === 2;
    });
    if (middle < 0) return { nodes, edges: left };
    const [a, b] = left.filter(({ from, to }) => from === middle || to === middle);
    const first = a.to === middle ? a.line : a.line.slice().reverse();
    const second = b.from === middle ? b.line : b.line.slice().reverse();
    left = left.filter((edge) => edge !== a && edge !== b);
    left.push({
      from: a.to === middle ? a.from : a.to,
      to: b.from === middle ? b.to : b.from,
      line: [...first, ...second.slice(1)],
      length: a.length + b.length,
    });
  }
}

/** Evens out the steps of the pixels. Ends stay where they are. */
export function smooth(line: Line, rounds: number): Line {
  let now = line;
  for (let round = 0; round < rounds; round++)
    now = now.map((point, i) =>
      i === 0 || i === now.length - 1
        ? point
        : [
            (now[i - 1][0] + 2 * point[0] + now[i + 1][0]) / 4,
            (now[i - 1][1] + 2 * point[1] + now[i + 1][1]) / 4,
          ],
    );
  return now;
}

/**
 * One way through every edge of a connected web, from one end to another, with the least gone over
 * twice (the route inspection problem, Kwan 1960). Where more than two crossings have an odd number of lines,
 * the pen has to go back along some, and all ways to pair them are compared.
 */
export function route({ nodes, edges }: Web): { line: Line; twice: number }[] {
  const count = nodes.length;
  const ends = nodes.map(() => 0);
  for (const { from, to } of edges) {
    ends[from] += 1;
    ends[to] += 1;
  }
  // The shortest ways between all nodes, and the first edge of each.
  const cost = Array.from({ length: count }, (_, i) =>
    Array.from({ length: count }, (_, j) => (i === j ? 0 : Infinity)),
  );
  const via: number[][] = cost.map((row) => row.map(() => -1));
  edges.forEach(({ from, to, length }, e) => {
    if (length < cost[from][to]) {
      cost[from][to] = cost[to][from] = length;
      via[from][to] = via[to][from] = e;
    }
  });
  for (let k = 0; k < count; k++)
    for (let i = 0; i < count; i++)
      for (let j = 0; j < count; j++)
        if (cost[i][k] + cost[k][j] < cost[i][j] - 1e-9) {
          cost[i][j] = cost[i][k] + cost[k][j];
          via[i][j] = via[i][k];
        }

  const odd = nodes.flatMap((_, i) => (ends[i] % 2 ? [i] : []));
  /** The cheapest way to pair all of these, but for the two where the pen comes and goes. */
  const pair = (rest: number[]): { cost: number; pairs: [number, number][] } => {
    if (!rest.length) return { cost: 0, pairs: [] };
    const [first, ...others] = rest;
    let best = { cost: Infinity, pairs: [] as [number, number][] };
    for (const other of others) {
      const more = pair(others.filter((node) => node !== other));
      const all = more.cost + cost[first][other];
      if (all < best.cost) best = { cost: all, pairs: [[first, other], ...more.pairs] };
    }
    return best;
  };
  const options: { from: number; to: number; cost: number; pairs: [number, number][] }[] = [];
  if (!odd.length) {
    const from = edges[0].from;
    options.push({ from, to: from, cost: 0, pairs: [] });
  } else if (odd.length > 10) {
    // Too many to go through: the nearest ones first.
    const rest = odd.slice(1, -1);
    const pairs: [number, number][] = [];
    while (rest.length) {
      const first = rest.shift()!;
      const other = rest.reduce((a, b) => (cost[first][b] < cost[first][a] ? b : a));
      rest.splice(rest.indexOf(other), 1);
      pairs.push([first, other]);
    }
    options.push({
      from: odd[0],
      to: odd[odd.length - 1],
      cost: pairs.reduce((sum, [a, b]) => sum + cost[a][b], 0),
      pairs,
    });
  } else
    for (const from of odd)
      for (const to of odd)
        if (from < to)
          options.push({ from, to, ...pair(odd.filter((node) => node !== from && node !== to)) });
  options.sort((a, b) => a.cost - b.cost);

  return options.slice(0, 6).map(({ from, pairs, cost: twice }) => {
    // Every edge once, and those between a pair once more. Then all of it is one line (Hierholzer).
    const uses = edges.map(() => 1);
    for (const [a, b] of pairs)
      for (let i = a; i !== b; ) {
        const e = via[i][b];
        uses[e] += 1;
        i = edges[e].from === i ? edges[e].to : edges[e].from;
      }
    const stack: { node: number; by: number; back: boolean }[] = [
      { node: from, by: -1, back: false },
    ];
    const way: typeof stack = [];
    while (stack.length) {
      const top = stack[stack.length - 1];
      // Straight on where that can be: a hand does not turn at a crossing without need.
      const came = top.by < 0 ? null : heading(edges[top.by].line, !top.back, true);
      let best = -1;
      let straight = -Infinity;
      edges.forEach((edge, e) => {
        if (!uses[e] || (edge.from !== top.node && edge.to !== top.node)) return;
        const goes = heading(edge.line, edge.from === top.node, false);
        const score = came ? came[0] * goes[0] + came[1] * goes[1] : 0;
        if (score > straight) [best, straight] = [e, score];
      });
      if (best < 0) way.push(stack.pop()!);
      else {
        uses[best] -= 1;
        const back = edges[best].from !== top.node;
        stack.push({ node: back ? edges[best].from : edges[best].to, by: best, back });
      }
    }
    way.reverse();
    const line: Line = [nodes[from]];
    for (const { by, back } of way) {
      if (by < 0) continue;
      const own = back ? edges[by].line.slice().reverse() : edges[by].line;
      line.push(...own.slice(1));
    }
    return { line, twice };
  });
}

/** The direction of a line at its start, or of one that arrives, at its end. */
function heading(line: Line, forwards: boolean, arrives: boolean): Point {
  const way = forwards ? line : line.slice().reverse();
  const near = Math.min(way.length - 1, 4);
  const [a, b] = arrives ? [way[way.length - 1 - near], way[way.length - 1]] : [way[0], way[near]];
  const size = far(a, b) || 1;
  return [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
}

/** The parts of a web that hang together, each as a web of its own, from left to right. */
export function parts({ nodes, edges }: Web): Web[] {
  const group = nodes.map((_, i) => i);
  const root = (i: number): number => (group[i] === i ? i : (group[i] = root(group[i])));
  for (const { from, to } of edges) group[root(from)] = root(to);
  const roots = [...new Set(edges.map(({ from }) => root(from)))];
  return roots.map((one) => {
    const own = edges.filter(({ from }) => root(from) === one);
    const used = [...new Set(own.flatMap(({ from, to }) => [from, to]))];
    return {
      nodes: used.map((i) => nodes[i]),
      edges: own.map((edge) => ({
        ...edge,
        from: used.indexOf(edge.from),
        to: used.indexOf(edge.to),
      })),
    };
  });
}
const leftOf = ({ edges }: Web) =>
  edges.reduce((min, { line }) => line.reduce((low, [x]) => Math.min(low, x), min), Infinity);

/** How far every pixel is from the nearest one that is set, near enough: steps of 3 and 4 thirds. */
function awayFrom(set: Uint8Array, width: number): Float32Array {
  const away = Float32Array.from(set, (on) => (on ? 0 : 1e6));
  const pass = (i: number, way: 1 | -1) => {
    for (const [step, far] of [
      [1, 1],
      [width - 1, 4 / 3],
      [width, 1],
      [width + 1, 4 / 3],
    ]) {
      const other = away[i - way * step];
      if (other + far < away[i]) away[i] = other + far;
    }
  };
  for (let i = 0; i < away.length; i++) pass(i, 1);
  for (let i = away.length - 1; i >= 0; i--) pass(i, -1);
  return away;
}

/**
 * Takes the signs out of a shape that are not made of strokes, such as a heart: a line down their
 * middle leaves more than a tenth of them too far from the pen. Gives their edges, to be drawn.
 */
export function solids(shape: Uint8Array, width: number, height: number, stroke: number): Line[] {
  const away = awayFrom(thin(shape, width, height), width);
  const lines: Line[] = [];
  const seen = new Uint8Array(shape.length);
  shape.forEach((on, start) => {
    if (!on || seen[start]) return;
    const own = [start];
    seen[start] = 1;
    for (const i of own)
      for (const by of [-width - 1, -width, 1 - width, -1, 1, width - 1, width, width + 1])
        if (shape[i + by] && !seen[i + by]) {
          seen[i + by] = 1;
          own.push(i + by);
        }
    if (own.filter((i) => away[i] > 0.9 * stroke).length < 0.1 * own.length) return;
    const alone = new Uint8Array(shape.length);
    for (const i of own) [alone[i], shape[i]] = [255, 0];
    for (const loop of loops(alone, width, height))
      if (loop.length > 4 * stroke) lines.push(smooth([...loop, loop[0]], Math.round(stroke / 4)));
  });
  return lines;
}

/** The whole word as lines, one for each part, in the order in which the pen gets least far. */
export function write(ink: Uint8Array, width: number, height: number, stroke: number) {
  const shape = ink.slice();
  const edges = solids(shape, width, height, stroke);
  const web = trace(thin(shape, width, height), width, height, 0.9 * stroke);
  const rounds = Math.round(stroke);
  const smoothed = {
    ...web,
    edges: web.edges.map((edge) => ({ ...edge, line: smooth(edge.line, rounds) })),
  };
  // Every part from left to right. Of the ways to write one, and both directions, the nearest.
  let here: Point | null = null;
  let twice = 0;
  const lines: Line[] = [];
  const all = [
    ...parts(smoothed).map((part) => ({ left: leftOf(part), ways: () => route(part) })),
    ...edges.map((line) => ({
      left: line.reduce((min, [x]) => Math.min(min, x), Infinity),
      ways: () => [{ line, twice: 0 }],
    })),
  ].sort((a, b) => a.left - b.left);
  for (const part of all) {
    const ways = part.ways().flatMap(({ line, twice }) => [
      { line, twice },
      { line: line.slice().reverse(), twice },
    ]);
    const least = Math.min(...ways.map((way) => way.twice));
    const near = ways.filter((way) => way.twice <= least + stroke);
    const from: Point = here ?? [0, 0];
    const best = near.reduce((a, b) => (far(from, b.line[0]) < far(from, a.line[0]) ? b : a));
    lines.push(best.line);
    twice += best.twice;
    here = best.line[best.line.length - 1];
  }
  return { lines, twice };
}
