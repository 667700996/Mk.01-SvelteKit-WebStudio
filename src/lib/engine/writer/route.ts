/**
 * One way for the pen along all lines that hang together, with as little as possible gone over
 * twice: a postman who has to walk every street (Kwan 1960). Where an odd number of lines meet, the
 * pen gets stuck, except where it begins and ends. So such places go in pairs, and the pen goes
 * once more along the shortest way between the two. Which pairs are cheapest is a matching.
 */
import type { Point } from "../ground/planar";
import { towards, type Line } from "./lines";
import { matched } from "./matching";
import type { Web } from "./web";

/** A matching wants whole numbers: lengths are counted in so many parts of a pixel. */
const FINE = 256;
/** Nobody can pair these two. Dearer than any way through a word, in pixels. */
const NEVER = 1e5;
/** Ways whose doubled length differs by less than this, in pixels, are equally good. */
const EQUAL = 1e-3;
/** The direction of a line at its end is taken over so many of its points. */
const AIM = 4;

/** The shortest ways between all nodes, and the first edge of each (Floyd and Warshall). */
function shortest({ nodes, edges }: Web) {
  const cost = nodes.map((_, i) => nodes.map((_, j) => (i === j ? 0 : Infinity)));
  const via = nodes.map(() => nodes.map(() => -1));
  edges.forEach(({ from, to, length }, e) => {
    if (length >= cost[from][to]) return;
    cost[from][to] = cost[to][from] = length;
    via[from][to] = via[to][from] = e;
  });
  for (let k = 0; k < nodes.length; k++)
    for (let i = 0; i < nodes.length; i++)
      for (let j = 0; j < nodes.length; j++)
        if (cost[i][k] + cost[k][j] < cost[i][j] - 1e-9) {
          cost[i][j] = cost[i][k] + cost[k][j];
          via[i][j] = via[i][k];
        }
  return { cost, via };
}

interface Plan {
  from: number;
  /** What is gone over twice, and between which nodes. */
  twice: number;
  pairs: [number, number][];
}

/** The best plan for each place where the pen may begin. */
function plans({ nodes, edges }: Web, cost: number[][]): Plan[] {
  const ends = nodes.map(() => 0);
  for (const { from, to } of edges) {
    ends[from] += 1;
    ends[to] += 1;
  }
  const odd = nodes.flatMap((_, i) => (ends[i] % 2 ? [i] : []));
  // Without such places the pen comes back to where it began, and that may be anywhere.
  if (!odd.length)
    return [...new Set(edges.map(({ from }) => from))].map((from) => ({
      from,
      twice: 0,
      pairs: [],
    }));
  return odd.map((from) => {
    const rest = odd.filter((node) => node !== from);
    // The last one is nobody: whoever gets it is where the pen ends, and that costs nothing.
    const table = [...rest, null].map((a) =>
      [...rest, null].map((b) =>
        a === null || b === null ? 0 : Math.round(FINE * Math.min(NEVER, cost[a][b])),
      ),
    );
    const pairs = matched(table).flatMap((other, i): [number, number][] =>
      other > i && other < rest.length ? [[rest[i], rest[other]]] : [],
    );
    return { from, pairs, twice: pairs.reduce((sum, [a, b]) => sum + cost[a][b], 0) };
  });
}

/** The direction of a line at its start, or of one that arrives, at its end. */
function heading(line: Line, forwards: boolean, arrives: boolean): Point {
  const way = forwards ? line : line.slice().reverse();
  const near = Math.min(way.length - 1, AIM);
  return arrives
    ? towards(way[way.length - 1 - near], way[way.length - 1])
    : towards(way[0], way[near]);
}

/** Every edge once, and those between a pair once more, as one line (Hierholzer 1873). */
function walked({ nodes, edges }: Web, via: number[][], { from, pairs }: Plan): Line {
  const uses = edges.map(() => 1);
  for (const [a, b] of pairs)
    for (let i = a; i !== b; ) {
      const e = via[i][b];
      uses[e] += 1;
      i = edges[e].from === i ? edges[e].to : edges[e].from;
    }
  interface Step {
    node: number;
    by: number;
    back: boolean;
  }
  const stack: Step[] = [{ node: from, by: -1, back: false }];
  const way: Step[] = [];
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
  const line: Line = [nodes[from]];
  for (const { by, back } of way.reverse()) {
    if (by < 0) continue;
    const own = back ? edges[by].line.slice().reverse() : edges[by].line;
    line.push(...own.slice(1));
  }
  return line;
}

/** The best ways through a connected web. All go over equally little twice, from other ends. */
export function route(web: Web): { line: Line; twice: number }[] {
  const { cost, via } = shortest(web);
  const all = plans(web, cost);
  const least = Math.min(...all.map(({ twice }) => twice));
  return all
    .filter(({ twice }) => twice <= least + EQUAL)
    .map((plan) => ({ line: walked(web, via, plan), twice: plan.twice }));
}
