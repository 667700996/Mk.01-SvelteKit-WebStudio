import { describe, expect, it } from "vitest";
import type { Point } from "../ground/planar";
import { mulberry32 } from "../random";
import { judged } from "./judge";
import { lengthOf, type Line } from "./lines";
import { matched } from "./matching";
import { route } from "./route";
import { fromAny, H, inked, O, T } from "./sketch";
import { write } from "./strokes";
import { spine, trace } from "./web";

const solid = (ink: Uint8Array) => ink.map((opaque) => (opaque > 127 ? 1 : 0));

describe("the strokes of a word", () => {
  it("are one pixel wide and in one piece where the word is", () => {
    const shape = solid(inked(100, 100, T));
    const thinned = spine(shape, 100, 100);
    const count = (all: Uint8Array) => all.reduce((sum, on) => sum + on, 0);
    expect(count(thinned)).toBeLessThan(150);
    // No block of four is left, and nothing was added.
    for (let i = 0; i < 99 * 100; i++)
      if (i % 100 < 99)
        expect(thinned[i] + thinned[i + 1] + thinned[i + 100] + thinned[i + 101]).toBeLessThan(4);
    thinned.forEach((on, i) => on && expect(shape[i]).toBe(1));
  });

  it("leave a point of every dot, round or square, odd or even", () => {
    for (const size of [1, 2, 3, 7, 8, 20]) {
      const dots = Uint8Array.from({ length: 100 * 40 }, (_, i) => {
        const [x, y] = [(i % 100) - 25, Math.floor(i / 100) - 20];
        const round = Math.hypot(x + 0.5, y + 0.5) < size / 2 + 0.3;
        const square = x >= 40 && x < 40 + size && y >= 0 && y < size && y < 20;
        return round || square ? 1 : 0;
      });
      const left = spine(dots, 100, 40);
      const on = [...left.keys()].filter((i) => left[i]);
      expect(on.some((i) => i % 100 < 50)).toBe(true);
      expect(on.some((i) => i % 100 >= 50)).toBe(true);
    }
  });

  it("have the ends and crossings of the letter", () => {
    const web = (lines: Line[]) =>
      trace(spine(solid(inked(100, 100, lines)), 100, 100), 100, 100, 8);
    const shapeOf = ({ nodes, edges }: ReturnType<typeof web>) => {
      const ends = nodes.map(
        (_, n) =>
          edges.filter(({ from }) => from === n).length + edges.filter(({ to }) => to === n).length,
      );
      return ends.filter(Boolean).sort().join("");
    };
    expect(shapeOf(web(T))).toBe("1113");
    expect(shapeOf(web(H))).toBe("111133");
    expect(web(O).edges).toHaveLength(1);
    // A ring comes back to where it began.
    expect(web(O).edges[0].from).toBe(web(O).edges[0].to);
    expect(web(O).edges[0].length).toBeGreaterThan(180);
  });

  it("are gone over in one go, with as little as possible twice", () => {
    const square: Point[] = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    const edge = (from: number, to: number) => ({
      from,
      to,
      line: [square[from], square[to]],
      length: lengthOf([square[from], square[to]]),
    });
    // All four corners of a square with both diagonals have three lines: one side goes twice.
    const crossed = {
      nodes: square,
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [0, 2],
        [1, 3],
      ].map(([a, b]) => edge(a, b)),
    };
    const [best] = route(crossed);
    expect(best.twice).toBeCloseTo(10);
    expect(lengthOf(best.line)).toBeCloseTo(40 + 2 * Math.hypot(10, 10) + 10);
    // With one diagonal there are two such corners, and the pen begins at one and ends at the other.
    const [once] = route({ nodes: square, edges: crossed.edges.slice(0, 5) });
    expect(once.twice).toBe(0);
    expect(lengthOf(once.line)).toBeCloseTo(40 + Math.hypot(10, 10));
  });

  it("cover the whole letter, and nothing else", () => {
    const { lines, twice } = write(inked(100, 100, H), 100, 100);
    expect(lines).toHaveLength(1);
    // From one foot to the other foot, half of each upright is gone over twice.
    expect(twice).toBeGreaterThan(25);
    expect(twice).toBeLessThan(80);
    const near = (p: Point, line: Line) =>
      Math.min(...line.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])));
    for (const line of H)
      for (let k = 1; k < 10; k++) {
        const [a, b] = line;
        const p: Point = [a[0] + (k / 10) * (b[0] - a[0]), a[1] + (k / 10) * (b[1] - a[1])];
        expect(near(p, lines[0])).toBeLessThan(2);
      }
  });

  it("are one for each loose piece, from left to right", () => {
    const apart: Line[] = [
      [
        [70, 20],
        [70, 80],
      ],
      [
        [20, 20],
        [20, 80],
      ],
    ];
    const { lines } = write(inked(100, 100, apart), 100, 100);
    expect(lines).toHaveLength(2);
    expect(lines[0][0][0]).toBeLessThan(lines[1][0][0]);
  });
});

describe("the middle of the strokes", () => {
  it("is where the pen that drew them went, at ends, at joints and at corners", () => {
    const drawings: Record<string, Line[]> = {
      T,
      H,
      O,
      N: [[[20, 80], [20, 20], [70, 80], [70, 20]]], // prettier-ignore
      X: [[[20, 20], [75, 80]], [[75, 20], [20, 80]]], // prettier-ignore
      // A bowl that leaves its stem little by little, as in an n.
      n: [
        [[25, 20], [25, 85]], // prettier-ignore
        Array.from({ length: 31 }, (_, i): Point => {
          const a = Math.PI + (i * Math.PI) / 30;
          return [47 + 22 * Math.cos(a), 48 + 22 * Math.sin(a)];
        }).concat([[69, 85]]),
      ],
    };
    for (const [name, lines] of Object.entries(drawings)) {
      const { lines: found, stroke } = write(inked(100, 100, lines), 100, 100);
      expect(Math.abs(stroke - 8), name).toBeLessThan(0.3);
      const off = found.flat().map((point) => fromAny(point, lines));
      const left = lines.flat().map((point) => fromAny(point, found));
      // Where a bowl leaves its stem the two are one blot for a while, and have no middle of their own.
      const blot = name === "n";
      expect(Math.max(...off), name).toBeLessThan(blot ? 2.7 : 0.6);
      // The point of a sharp corner is cut off a little: the pen is round, the corner of the ink is not.
      expect(Math.max(...left), name).toBeLessThan(blot ? 2.7 : 0.9);
      expect(off.sort((a, b) => a - b)[off.length >> 1], name).toBeLessThan(0.05);
    }
  });

  it("is gone round in a dot that is wider than the pen", () => {
    const lines: Line[] = [
      [[20, 20], [20, 80]], // prettier-ignore
    ];
    const ink = inked(100, 100, lines);
    inked(100, 100, [[[60, 40]]], 7).forEach((opaque, i) => (ink[i] = Math.max(ink[i], opaque)));
    const { lines: found } = write(ink, 100, 100);
    expect(found).toHaveLength(2);
    for (const [x, y] of found[1]) expect(Math.hypot(x - 60, y - 40)).toBeCloseTo(3, 0);
  });
});

describe("the judge, who knows only the drawing", () => {
  const ink = inked(100, 100, T);
  const drawn = { ink, width: 100, height: 100, stroke: 8 };

  it("finds nothing wrong with the lines that the word was drawn with", () => {
    const { bare, over, off } = judged(T, drawn);
    expect(bare).toBeLessThan(0.01);
    expect(over).toBeLessThan(0.01);
    expect(off).toBeLessThan(0.15);
  });

  it("sees how far a line is beside the middle, and what that leaves bare", () => {
    const aside = (by: number) =>
      judged(
        T.map((line) => line.map(([x, y]): Point => [x + by, y + by])),
        drawn,
      );
    expect(aside(1).usual).toBeCloseTo(1, 1);
    expect(aside(2).usual).toBeCloseTo(2, 1);
    expect(aside(2).bare).toBeGreaterThan(1.8 * aside(1).bare);
    expect(aside(2).over).toBeGreaterThan(0.2);
  });

  it("sees a bend that nobody asked for, a stroke left out, and one too many", () => {
    const bent: Line[] = [T[0], [T[1][0], [52, 55], T[1][1]]];
    expect(judged(bent, drawn).off).toBeCloseTo(2, 0);
    expect(judged([T[0]], drawn).bare).toBeGreaterThan(0.4);
    const more: Line = [[10, 70], [40, 70]]; // prettier-ignore
    expect(judged([...T, more], drawn).over).toBeGreaterThan(0.15);
  });
});

describe("pairs", () => {
  /** All ways to pair, one after the other. */
  const least = (cost: number[][], rest = [...cost.keys()]): number => {
    if (!rest.length) return 0;
    const [first, ...others] = rest;
    return Math.min(
      ...others.map(
        (one) =>
          cost[first][one] +
          least(
            cost,
            others.filter((other) => other !== one),
          ),
      ),
    );
  };
  const costs = (people: number, cost: (a: number, b: number) => number) => {
    const all = Array.from({ length: people }, () => new Array<number>(people).fill(0));
    for (let a = 0; a < people; a++) for (let b = 0; b < a; b++) all[a][b] = all[b][a] = cost(a, b);
    return all;
  };
  const sumOf = (cost: number[][], partners: number[]) =>
    partners.reduce((sum, b, a) => sum + cost[a][b], 0) / 2;

  it("cost as little as the best of all pairings", () => {
    const random = mulberry32(5);
    for (let round = 0; round < 400; round++) {
      const people = 2 + 2 * Math.floor(4.99 * random());
      // Few different costs make many blossoms, many make few ties.
      const many = [4, 60, 1e6][round % 3];
      const cost = costs(people, () => Math.floor(many * random()));
      const partners = matched(cost);
      partners.forEach((b, a) => expect([partners[b], a === b]).toEqual([a, false]));
      expect(sumOf(cost, partners)).toBe(least(cost));
    }
  });

  it("cannot be made better by any two of them, where there are too many to try all", () => {
    const random = mulberry32(8);
    const spots = Array.from({ length: 48 }, () => [random(), random()]);
    const cost = costs(48, (a, b) =>
      Math.round(1e5 * Math.hypot(spots[a][0] - spots[b][0], spots[a][1] - spots[b][1])),
    );
    const partners = matched(cost);
    for (let a = 0; a < 48; a++)
      for (let b = 0; b < 48; b++) {
        const [c, d] = [partners[a], partners[b]];
        if (b === a || b === c) continue;
        expect(cost[a][c] + cost[b][d]).toBeLessThanOrEqual(cost[a][b] + cost[c][d]);
      }
  });

  it("make the way through a word with many crossings as short as it can be", () => {
    // A ladder whose rungs are at uneven distances: every joint but the corners has three lines.
    const xs = [0, 10, 11, 21, 23, 33, 34, 45];
    const nodes = xs.flatMap((x): Point[] => [[x, 0], [x, 30]]); // prettier-ignore
    const pairs = xs.flatMap((_, i) => [
      [2 * i, 2 * i + 1],
      ...(i ? [[2 * i - 2, 2 * i], [2 * i - 1, 2 * i + 1]] : []), // prettier-ignore
    ]);
    const edges = pairs.map(([from, to]) => {
      const line: Line = [nodes[from], nodes[to]];
      return { from, to, line, length: lengthOf(line) };
    });
    const ways = route({ nodes, edges });
    const odd = nodes.slice(2, -2);
    const between = costs(12, (a, b) => {
      const [dx, dy] = [Math.abs(odd[a][0] - odd[b][0]), Math.abs(odd[a][1] - odd[b][1])];
      return dx + dy;
    });
    let best = Infinity;
    for (let a = 0; a < 12; a++)
      for (let b = 0; b < a; b++)
        best = Math.min(
          best,
          least(
            between,
            [...odd.keys()].filter((k) => k !== a && k !== b),
          ),
        );
    for (const { line, twice } of ways) {
      expect(twice).toBeCloseTo(best, 6);
      expect(lengthOf(line)).toBeCloseTo(
        edges.reduce((sum, { length }) => sum + length, best),
        6,
      );
    }
  });
});

describe("a sign without strokes", () => {
  it("is drawn round its edge, holes and all, and strokes beside it stay strokes", () => {
    const shape = inked(160, 100, [
      [
        [140, 20],
        [140, 80],
      ],
    ]);
    // A disc with a hole.
    for (let y = 0; y < 100; y++)
      for (let x = 0; x < 100; x++) {
        const far = Math.hypot(x - 50, y - 50);
        if (far < 40 && far > 14) shape[y * 160 + x] = 255;
      }
    const { lines } = write(shape, 160, 100, 8);
    expect(lines).toHaveLength(3);
    const far = (line: Line) => line.map(([x, y]) => Math.hypot(x - 50, y - 50));
    const rings = lines.filter((line) => line[0][0] < 100);
    expect(rings).toHaveLength(2);
    for (const ring of rings) {
      const [least, most] = [Math.min(...far(ring)), Math.max(...far(ring))];
      expect(most - least).toBeLessThan(2.5);
      // Half a pen inside the edge, so that the pen just touches it.
      expect(Math.min(Math.abs(least - 18), Math.abs(most - 36))).toBeLessThan(1.5);
      expect(ring[0]).toEqual(ring[ring.length - 1]);
    }
    expect(lines.find((line) => line[0][0] > 100)!.length).toBeGreaterThan(20);
  });
});
