import { describe, expect, it } from "vitest";
import type { Point } from "../ground/planar";
import { mulberry32 } from "../random";
import { finish } from "../../../unit";
import { prove } from "./cut";
import { type Disk, pack, touching } from "./disks";
import { clashes } from "./layers";
import { packed } from "./molecules";
import { motion } from "./motion";
import { areaOf, type Shape, tight } from "./shape";
import { folder } from "./work";

const apart = (a: Disk, b: Disk) => Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) - a.r - b.r;
/** Disks in a ring, each touching the next, some larger and some smaller. */
const ringOf = (radii: number[]): Disk[] => {
  // The ring closes where all the turns add up to one round.
  const turns = (far: number) =>
    radii.map((r, i) => {
      const [a, b, c] = [
        far + r,
        far + radii[(i + 1) % radii.length],
        r + radii[(i + 1) % radii.length],
      ];
      return Math.acos(Math.max(-1, (a * a + b * b - c * c) / (2 * a * b)));
    });
  let [low, high] = [0, 1000];
  for (let k = 0; k < 200; k++) {
    const far = (low + high) / 2;
    if (turns(far).reduce((a, b) => a + b) > 2 * Math.PI) low = far;
    else high = far;
  }
  let angle = 0;
  return turns(low).map((turn, i) => {
    const at: Point = [(low + radii[i]) * Math.cos(angle), (low + radii[i]) * Math.sin(angle)];
    angle += turn;
    return { at, r: radii[i] };
  });
};

describe("disks", () => {
  it("finds the one in the middle of three, and the one between a row of three and nothing", () => {
    const three = ringOf([1, 2, 3]);
    const [inner] = touching(three);
    // Descartes: with k for one over the radius, k = a + b + c + 2 √(ab + bc + ca).
    expect(1 / inner.r).toBeCloseTo(1 + 1 / 2 + 1 / 3 + 2 * Math.sqrt(1 / 2 + 1 / 6 + 1 / 3), 9);
    for (const disk of three) expect(apart(inner, disk)).toBeCloseTo(0, 9);
    // In a row, with a small one between two large ones.
    const row: Disk[] = [
      { at: [0, 0], r: 3 },
      { at: [4, 0], r: 1 },
      { at: [8, 0], r: 3 },
    ];
    const both = touching(row);
    expect(both).toHaveLength(2);
    for (const disk of both) for (const other of row) expect(apart(disk, other)).toBeCloseTo(0, 9);
  });

  it("fills a ring until each gap has three sides or four, and nothing overlaps", () => {
    const random = mulberry32(21);
    for (const count of [5, 9, 24, 61]) {
      const ring = ringOf(Array.from({ length: count }, () => 0.4 + 2 * random()));
      const { disks, gaps } = pack([ring]);
      expect(disks.length).toBeLessThan(2.2 * count);
      disks.forEach((disk, i) => {
        for (const other of disks.slice(0, i)) expect(apart(disk, other)).toBeGreaterThan(-1e-6);
      });
      for (const gap of gaps) {
        expect([3, 4]).toContain(gap.length);
        gap.forEach((id, k) =>
          expect(apart(disks[id], disks[gap[(k + 1) % gap.length]])).toBeCloseTo(0, 6),
        );
      }
      // Euler: every disk inside adds two triangles, or one with four sides counts for two.
      const triangles = gaps.reduce((sum, gap) => sum + gap.length - 2, 0);
      expect(triangles).toBe(count - 2 + 2 * (disks.length - count));
    }
  });

  it("fills the room between two rings as well", () => {
    const outer = ringOf(Array.from({ length: 12 }, () => 3));
    const inner = ringOf(Array.from({ length: 8 }, (_, i) => 1 + (i % 2))).toReversed();
    const { disks, gaps } = pack([outer, inner]);
    const triangles = gaps.reduce((sum, gap) => sum + gap.length - 2, 0);
    // A hole costs two more.
    expect(triangles).toBe(20 + 2 * (disks.length - 20));
  });
});

/** Outlines that nobody chose: some around a middle, and some just as they come. */
function outlines(count: number) {
  const random = mulberry32(2027);
  const found: Shape[] = [];
  while (found.length < count) {
    const corners = 3 + Math.floor(12 * random());
    const turn = 7 * random();
    const around = random() < 0.7;
    const loop = Array.from({ length: corners }, (_, i): Point => {
      const angle = turn + (2 * Math.PI * (i + 0.8 * random())) / corners;
      const [r, x, y] = [2 + 8 * random(), 2 + 20 * random(), 2 + 20 * random()];
      const at = around ? [12 + r * Math.cos(angle), 12 + r * Math.sin(angle)] : [x, y];
      return at.map((v) => Math.round(2 * v) / 2) as unknown as Point;
    });
    if (areaOf(loop) < 0) loop.reverse();
    const shape = { loops: [loop], width: 24, height: 24 };
    if (areaOf(loop) && !tight(shape, 0.8).length) found.push(shape);
  }
  return found;
}

describe("folds around disks", () => {
  it("put any outline onto one line, with no paper through paper", () => {
    let layers = 0;
    for (const shape of outlines(30)) {
      const { creased, flat, heights } = packed(shape);
      const name = JSON.stringify(shape.loops[0]);
      expect(flat.gap, name).toBeLessThan(1e-6);
      expect(clashes(flat, heights), name).toBe(0);
      const proof = prove(creased, flat);
      expect(proof.strays, name).toBeLessThan(1e-6);
      expect(proof.missing, name).toBeLessThan(1e-6);
      layers = Math.max(layers, proof.layers);
    }
    expect(layers).toBeGreaterThan(40);
  });

  // One corner of the star is a little off, and the plumb lines go round it without an end.
  const star: Shape = {
    loops: [
      [
        ...([
          [12, 21.5],
          [9.5, 14.5],
          [3, 14.5],
          [8, 10],
          [6, 3],
        ] as Point[]),
        ...([
          [12, 7],
          [18, 3],
          [16, 10],
          [21.5, 14.5],
          [14.5, 14.5],
        ] as Point[]),
      ],
    ],
    width: 24,
    height: 24,
  };
  it("come in where the skeleton leads to nothing, and not before", () => {
    const howOf = (shape: Shape) => {
      for (const news of folder(shape)) if (news.type === "folded") return news.sheet.facts.how;
      return null;
    };
    expect(howOf(star)).toBe("packed");
    const bar: Point[] = [
      [3, 3],
      [20, 3],
      [20, 8],
      [3, 8],
    ];
    expect(howOf({ ...star, loops: [bar] })).toBe("read");
  });

  it("can be shown on the way", () => {
    const { creased, flat, heights } = packed(star);
    // Around disks many folds meet in one point. Opened all at once they cannot agree.
    const [apart, together] = [undefined, 0].map(
      (spread) => finish(motion(creased, flat, heights, spread)).stretch.whole,
    );
    expect(apart).toBeLessThan(0.6 * together);
    expect(apart).toBeLessThan(0.1);
  });
});
