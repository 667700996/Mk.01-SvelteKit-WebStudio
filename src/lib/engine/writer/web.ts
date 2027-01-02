/** The lines of a drawn word, as thinning finds them. middle.ts says where exactly they run. */
import type { Point } from "../ground/planar";
import { thin } from "../ground/thin";
import { lengthOf, type Line } from "./lines";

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

/** The lines along the middle of a shape, and a dot for every piece of it that is none. */
export function spine(shape: Uint8Array, width: number, height: number): Uint8Array {
  const on = shape.slice();
  thin(on, width, height);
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
