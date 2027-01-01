import { describe, expect, it } from "vitest";
import type { Point } from "../ground/planar";
import { finish } from "../../../unit";
import { choices, survey } from "./corridors";
import { creased, isFold, linesOf, printed } from "./creases";
import { cutThrough, piecesOf, prove } from "./cut";
import { type Facet, flat, moved } from "./flat";
import { clashes, layers, meeting } from "./layers";
import { glyphs, sheetOf } from "./letters";
import { fallsOut } from "./mesh";
import { waysOf } from "./motion";
import { pattern } from "./pattern";
import { fold, type Folded } from "./search";
import { areaOf, isInside, seenFrom, type Shape, sidesOf, tight, unbent } from "./shape";
import { skeleton } from "./skeleton";
import { levelsOf } from "./stack";
import { strips } from "./strips";
import { folder, type Sheet } from "./work";

const star: Shape = {
  loops: [
    Array.from({ length: 10 }, (_, i): Point => {
      const [r, a] = [i % 2 ? 3.7 : 9, (i * Math.PI) / 5 + 0.13];
      return [12 + r * Math.cos(a), 12 + r * Math.sin(a)];
    }),
  ],
  width: 24,
  height: 24,
};
const bolt: Shape = {
  loops: [
    [
      [8, 2.5],
      [17.5, 13],
      [13, 13],
      [17, 21.5],
      [6.5, 11],
      [11, 11],
    ],
  ],
  width: 24,
  height: 24,
};
const wordOf = (word: string, gap = 3) => sheetOf(glyphs(word, ""), [gap], 2);
const folded = (shape: Shape) => finish(fold(survey(linesOf(shape))));
/** What the page is told about a shape. */
function sheetFor(shape: Shape): Sheet {
  for (const news of folder(shape)) if (news.type === "folded") return news.sheet;
  throw new Error("No folds");
}

describe("an outline", () => {
  it("is too tight where an edge crosses another, or a corner comes near to one that it is not on", () => {
    /** The edges at fault, by their numbers. */
    const wrong = (...loop: Point[]) => {
      const shape = { loops: [loop], width: 24, height: 24 };
      return tight(shape, 0.8).map(({ from }) => loop.indexOf(from));
    };
    expect(tight(star, 0.8)).toEqual([]);
    expect(wrong([3, 3], [20, 20], [20, 3], [3, 20])).toEqual([0, 2]);
    // No two of its edges are apart from each other, but it is as thin as a needle.
    expect(wrong([3, 3], [20, 3], [12, 3.5])).toEqual([0, 1, 2]);
    expect(wrong([3, 3], [20, 3], [12, 4])).toEqual([]);
    // Nor may it reach the rim. The edge that does not is in order.
    expect(wrong([0.5, 3], [20, 3], [12, 9])).toEqual([0, 2]);
    // Two corners in one place have no edge between them.
    expect(wrong([3, 3], [20, 3], [20, 3], [12, 9])).toContain(1);
  });

  it("is drawn as it is even if it crosses itself, with the edges at fault marked", () => {
    const loop: Point[] = [
      [3, 3],
      [20, 20],
      [20, 3],
      [3, 20],
    ];
    const bow = { loops: [loop], width: 24, height: 24 };
    const sheet = printed(bow, tight(bow, 0.8));
    const long = (kind: string) =>
      sheet.edges
        .filter((edge) => edge.kind === kind)
        .reduce((sum, { from, to }) => {
          const [[x, y], [u, v]] = [sheet.points[from], sheet.points[to]];
          return sum + Math.hypot(u - x, v - y);
        }, 0);
    expect(long("tight")).toBeCloseTo(2 * 17 * Math.SQRT2, 6);
    expect(long("cut")).toBeCloseTo(2 * 17, 6);
    // Two triangles, tip to tip.
    const falls = fallsOut(sheet);
    const area = sheet.faces.reduce(
      (sum, corners, face) =>
        falls[face] ? sum + areaOf(corners.map((i) => sheet.points[i])) : sum,
      0,
    );
    expect(area).toBeCloseTo((17 * 17) / 2, 6);
  });

  it("loses corners at which nothing turns, and no others", () => {
    const corners: Point[] = [
      [4, 4],
      [20, 4],
      [20, 14],
      [12, 21],
      [4, 14],
    ];
    const house = { loops: [corners], width: 24, height: 24 };
    const [bottom, ...rest] = corners;
    const more = { ...house, loops: [[bottom, [9, 4] as Point, [13, 4] as Point, ...rest]] };
    expect(unbent(more)).toEqual(house);
    expect(unbent(house)).toEqual(house);
    // Whether the corner is there or not, the cut is found to be all of the outline.
    for (const shape of [house, more]) {
      const { facts } = sheetFor(shape);
      expect(facts.strays + facts.missing).toBeLessThan(1e-6);
      expect(facts.strips).toBeGreaterThan(20);
    }
  });

  it("counts a fold once, whatever crosses it", () => {
    const { facts, creased: sheet, facetOf, ways } = sheetFor(wordOf("T"));
    const pairs = sheet.edges.flatMap(({ left, right }, i) =>
      ways[i] ? [[facetOf[left], facetOf[right]].sort((a, b) => a - b).join()] : [],
    );
    expect(facts.mountains + facts.valleys).toBe(new Set(pairs).size);
    expect(facts.mountains + facts.valleys).toBeLessThan(pairs.length);
  });
});

describe("the skeleton", () => {
  it("meets in the middle of a square, and runs along the middle of a bar", () => {
    const inside = (loop: Point[]) => skeleton(sidesOf([loop]), 100);
    const square = inside([
      [0, 0],
      [6, 0],
      [6, 6],
      [0, 6],
    ]);
    expect(square).toHaveLength(4);
    for (const { to } of square) expect(Math.hypot(to[0] - 3, to[1] - 3)).toBeLessThan(1e-9);
    const bar = inside([
      [0, 0],
      [9, 0],
      [9, 4],
      [0, 4],
    ]);
    expect(bar).toHaveLength(5);
    const spine = bar.find(({ since }) => since > 1)!;
    expect(Math.hypot(spine.to[0] - spine.from[0], spine.to[1] - spine.from[1])).toBeCloseTo(5, 9);
  });

  it("is as far from the one side of the outline as from the other, everywhere", () => {
    for (const shape of [star, bolt, wordOf("R")]) {
      const sides = sidesOf(shape.loops);
      const ridges = skeleton(sides, 100);
      expect(ridges.length).toBeGreaterThan(sides.length - 1);
      for (const { from, to, sides: both } of ridges)
        for (const point of [from, to]) {
          const [a, b] = both.map((side) => seenFrom(sides[side], point)[1]);
          expect(a).toBeCloseTo(b, 6);
          expect(a).toBeGreaterThan(-1e-6);
        }
    }
  });
});

const sheets: [string, Shape][] = [
  ["a star", star],
  ["a bolt", bolt],
  ["T", wordOf("T")],
  ["a letter with a hole", wordOf("O")],
  ["two letters", wordOf("LI")],
  ["a word", wordOf("FOLD")],
  ["a longer word", wordOf("LIGHT")],
  ["Hangul", wordOf("빛")],
  ["more Hangul", wordOf("나무")],
];

describe.each(sheets)("%s, folded", (_, shape) => {
  const result = folded(shape)!;
  const { creased: sheet, flat: lying, heights } = result;
  const ways = waysOf(sheet, lying, heights);
  const { points, edges, around } = sheet;
  const [width, height] = [shape.width, shape.height];
  /** Points where folds meet, away from the rim. */
  const inner = around.flatMap((list, point) => {
    const [x, y] = points[point];
    const rim = Math.min(x, y, width - x, height - y) < 1e-6;
    return rim ? [] : [{ point, folds: list.filter((edge) => isFold(edges[edge].kind)) }];
  });

  it("has every edge on one line, with the inside above it and everything else below", () => {
    sheet.faces.forEach((corners, face) => {
      if (!face) return;
      const middle = [0, 1].map(
        (k) => corners.reduce((sum, i) => sum + points[i][k], 0) / corners.length,
      ) as unknown as Point;
      const { move } = lying.facets[lying.facetOf[face]];
      expect(Math.sign(moved(move, middle)[1])).toBe(isInside(shape, middle) ? 1 : -1);
    });
    expect(lying.gap).toBeLessThan(1e-6);
  });

  it("obeys Kawasaki: around every point, every second angle adds up to a half turn", () => {
    expect(inner.length).toBeGreaterThan(0);
    for (const { point, folds } of inner) {
      expect(folds.length % 2).toBe(0);
      if (!folds.length) continue;
      const [x, y] = points[point];
      const angles = folds
        .map((edge) => {
          const other = edges[edge].from === point ? edges[edge].to : edges[edge].from;
          return Math.atan2(points[other][1] - y, points[other][0] - x);
        })
        .sort((a, b) => a - b);
      const turns = angles.map((a, i) =>
        i + 1 < angles.length ? angles[i + 1] - a : angles[0] + 2 * Math.PI - a,
      );
      expect(turns.reduce((sum, turn, i) => sum + (i % 2 ? 0 : turn), 0)).toBeCloseTo(Math.PI, 6);
    }
  });

  it("obeys Maekawa: at every point, there are two mountains more than valleys, or two fewer", () => {
    for (const { folds } of inner)
      if (folds.length) expect(Math.abs(folds.reduce((sum, edge) => sum + ways[edge], 0))).toBe(2);
  });

  it("is free by one cut: unfolded, the cut is the outline, and all of it", () => {
    const proof = prove(sheet, lying);
    expect(proof.strays).toBeLessThan(1e-6);
    expect(proof.missing).toBeLessThan(1e-6);
    expect(proof.cut).toBeLessThan(proof.way / 2);
    expect(cutThrough(lying).length).toBeGreaterThanOrEqual(sidesOf(shape.loops).length);
  });

  it("is not free by a cut that runs beside the line", () => {
    const beside = {
      ...lying,
      facets: lying.facets.map((facet) => ({
        ...facet,
        corners: facet.corners.map(([x, y]): Point => [x, y - 0.4]),
        move: facet.move.with(5, facet.move[5] - 0.4) as unknown as Facet["move"],
      })),
    };
    const proof = prove(sheet, beside);
    expect(proof.strays).toBeGreaterThan(0.3);
    expect(proof.missing).toBeCloseTo(
      sidesOf(shape.loops).reduce((sum, { length }) => sum + length, 0),
      6,
    );
    // The pieces come from the knife and not from the wish, so there is only the one sheet.
    expect(piecesOf(sheet, beside).wanted.length).toBe(1);
  });

  it("falls into the pieces that the outline makes", () => {
    const pieces = piecesOf(sheet, lying);
    const { of, wanted } = pieces;
    // The page asks the pieces, and only if there are none yet, the outline.
    expect(fallsOut(sheet, pieces)).toEqual(fallsOut(sheet));
    const other = fallsOut(sheet, { of, wanted: wanted.map((one) => !one) });
    expect(other.slice(1)).toEqual(
      fallsOut(sheet)
        .slice(1)
        .map((one) => !one),
    );
    // Each outer edge frees one piece, and so does each hole.
    expect(wanted).toHaveLength(shape.loops.length + 1);
    sheet.faces.forEach((corners, face) => {
      if (!face) return;
      const middle = [0, 1].map(
        (k) => corners.reduce((sum, i) => sum + points[i][k], 0) / corners.length,
      ) as unknown as Point;
      expect(wanted[of[face]]).toBe(isInside(shape, middle));
    });
  });

  it("has layers with no paper through paper, and would not in another order", () => {
    expect(clashes(lying, heights)).toBe(0);
    const found = strips(lying, heights);
    expect(found.torn).toBe(0);
    expect(found.looked).toBeGreaterThan(20);
    // What lies on the top put at the bottom, and all of it well shuffled.
    const last = Math.max(...heights);
    const top = heights.indexOf(last);
    /** Heights from 0 up, in the order of these numbers. */
    const ranked = (place: (h: number, i: number) => number) => {
      const order = [...heights.keys()].sort((a, b) => place(heights[a], a) - place(heights[b], b));
      const ranks = new Int32Array(heights.length);
      order.forEach((facet, rank) => (ranks[facet] = rank));
      return ranks;
    };
    const others = [
      ranked((h, i) => (i === top ? -1 : h)),
      ranked((h) => (h * 7) % (last + 1)),
      ranked((h) => (h % 2 ? h : last + 1 - h)),
    ];
    const wrong = others.filter((other) => clashes(lying, other));
    expect(others.filter((other) => strips(lying, other).torn)).toEqual(wrong);
    expect(wrong.length).toBeGreaterThan(0);
  });

  it("is a stack with room for every layer, and the thinner the smaller they are", () => {
    const levels = levelsOf(lying, heights);
    meeting(lying.facets).forEach((others, one) => {
      for (const other of others)
        if (heights[other] < heights[one]) expect(levels[one]).toBeGreaterThan(levels[other]);
    });
    expect(Math.min(...levels)).toBeGreaterThan(-1e-3);
    expect(Math.max(...levels) + 1).toBeLessThanOrEqual(lying.facets.length);
    // No facet is as wide as half a unit on a sheet a hundred times smaller.
    const small = {
      ...lying,
      facets: lying.facets.map((facet) => ({
        ...facet,
        corners: facet.corners.map(([x, y]): Point => [x / 100, y / 100]),
      })),
    };
    expect(Math.max(...levelsOf(small, heights))).toBeLessThan(0.2 * Math.max(...levels));
  });
});

describe("the layers", () => {
  const read = folded(wordOf("FOLD"))!;

  it("are read off the sheet where they can be, and found by the solver where a wall closes", () => {
    expect(read.how).toBe("read");
    expect(folded(wordOf("빛"))!.how).toBe("solved");
    // The solver knows nothing of walls, and agrees that there is an order.
    const solved = finish(layers(read.flat));
    expect(solved.answer).toBe("yes");
    if (solved.answer === "yes") expect(clashes(read.flat, solved.heights)).toBe(0);
  });

  it("proves that there is no order if there is none", () => {
    // Three squares on each other, each lying across the fold between the other two. So none of them can
    // be the one in the middle, but one of three always is.
    const square: Point[] = [
      [0, 0],
      [4, 0],
      [4, 4],
      [0, 4],
    ];
    const facets = [0, 1, 2].map((face) => ({
      faces: [face],
      move: [1, 0, 0, 1, 0, 0] as const,
      upright: true,
      corners: square,
    }));
    const across = (f: number, g: number, x: number) => ({
      between: [f, g] as [number, number],
      from: [x, 0] as Point,
      to: [x, 4] as Point,
      edge: 0,
    });
    const folds = [across(0, 1, 1), across(1, 2, 2), across(2, 0, 3)];
    const ring = { facets, facetOf: new Int32Array(3), gap: 0 };
    expect(finish(layers({ ...ring, folds })).answer).toBe("no");
    // With any one of the folds undone, it lies flat.
    for (const undone of folds) {
      const verdict = finish(layers({ ...ring, folds: folds.filter((one) => one !== undone) }));
      expect(verdict.answer).toBe("yes");
    }
    for (const heights of [
      [0, 1, 2],
      [1, 0, 2],
      [2, 0, 1],
    ]) {
      expect(clashes({ ...ring, folds }, heights)).toBe(1);
      expect(strips({ ...ring, folds }, heights).torn).toBeGreaterThan(0);
    }
  });

  it("gives up when it is told to", () => {
    const hard = survey(linesOf(wordOf("HEART", 3.5)));
    const { folded: lines } = choices(hard)[0];
    const verdict = finish(layers(flat(creased(hard.lines, lines)), 400));
    expect(verdict.answer).toBe("open");
    expect(verdict.riddle.conflicts).toBeLessThan(1500);
    // Nor does it begin with a heap of paper in which everything lies on everything.
    const heap = Array.from({ length: 720 }, () => ({
      corners: [
        [0, 0],
        [1, 0],
        [0, 1],
      ] as Point[],
      faces: [],
      move: [1, 0, 0, 1, 0, 0] as Facet["move"],
      upright: true,
    }));
    const none = finish(layers({ facets: heap, facetOf: new Int32Array(0), folds: [], gap: 0 }));
    expect(none.answer).toBe("open");
    expect(none.riddle.conflicts).toBe(0);
  });
});

describe("a choice of folds", () => {
  it("starts with the least folding, and offers every corridor once", () => {
    const found = survey(linesOf(wordOf("T")));
    const all = choices(found);
    expect(all.length).toBeGreaterThan(3);
    expect(new Set(all.map(({ root }) => root)).size).toBe(all.length);
    all.forEach(({ length }, i) =>
      expect(length).toBeGreaterThanOrEqual(all[Math.max(0, i - 1)].length),
    );
    // Each of them folds flat, whatever comes of its layers.
    for (const { folded: lines } of all)
      expect(flat(creased(found.lines, lines)).gap).toBeLessThan(1e-6);
  });

  it("says so if the folds never end", () => {
    expect(() => linesOf(wordOf("종이접기"))).toThrow("no end");
  });
});

describe("the drawing", () => {
  const drawn = ({ creased: sheet, flat: lying, heights }: Folded, title: string) => {
    const ways = waysOf(sheet, lying, heights);
    return { sheet, ways, svg: pattern(sheet, ways, title) };
  };

  it.each(["T", "LIGHT"])("has every fold of %s once, and says which way it goes", (word) => {
    const { sheet, ways, svg } = drawn(folded(wordOf(word))!, word);
    const lengthOf = (stroke: string) => {
      const [, d] = svg.match(new RegExp(`<path d="([^"]+)" stroke="${stroke}" stroke-dash`))!;
      return [...d.matchAll(/M(\S+) (\S+)L(\S+) (\S+?)(?=M|$)/g)].reduce((sum, [, ...four]) => {
        const [x, y, u, v] = four.map(Number);
        return sum + Math.hypot(u - x, v - y);
      }, 0);
    };
    const { width, height } = sheet.shape;
    const scale = width > height ? Math.min(277 / width, 176 / height) : 190 / width;
    const wish = (way: number) =>
      sheet.edges.reduce((sum, { from, to }, edge) => {
        const [[x, y], [u, v]] = [sheet.points[from], sheet.points[to]];
        return sum + (ways[edge] === way ? scale * Math.hypot(u - x, v - y) : 0);
      }, 0);
    expect(lengthOf("#b3261e")).toBeCloseTo(wish(1), -1);
    expect(lengthOf("#1c4fa3")).toBeCloseTo(wish(-1), -1);
  });

  it("draws a line that runs on in one go, or its dashes would start again", () => {
    const { svg } = drawn(folded(wordOf("T"))!, "T");
    for (const stroke of ["#b3261e", "#1c4fa3"]) {
      const [, d] = svg.match(new RegExp(`<path d="([^"]+)" stroke="${stroke}" stroke-dash`))!;
      const parts = [...d.matchAll(/M(\S+ \S+)L(\S+ \S+?)(?=M|$)/g)].map(([, a, b]) => [a, b]);
      const way = ([a, b]: string[]) => {
        const [[x, y], [u, v]] = [a, b].map((point) => point.split(" ").map(Number));
        return Math.atan2(v - y, u - x);
      };
      const apart = (a: string[], b: string[]) => Math.abs(Math.sin(way(a) - way(b)));
      parts.forEach((one, i) => {
        for (const other of parts.slice(i + 1))
          if (one.some((point) => other.includes(point)))
            expect(apart(one, other)).toBeGreaterThan(0.02);
      });
    }
  });

  it("fits on a page, and keeps a name from becoming code", () => {
    const { svg } = drawn(folded(wordOf("T"))!, "T & <T>");
    const [, w, h] = svg.match(/width="([\d.]+)mm" height="([\d.]+)mm"/)!;
    expect(Number(w)).toBeLessThanOrEqual(190);
    expect(Number(h)).toBeLessThanOrEqual(277.1);
    expect(svg).toContain("<title>T &#38; &#60;T&#62;</title>");
  });
});
