import { describe, expect, it } from "vitest";
import type { Point } from "../ground/mesh";
import type { Piece } from "./letters";
import { type Metal, rigged } from "./rig";

/** A bar that is held all along its top, and a piece with any corners. Sides are as dense as a real letter's. */
const bar = (left: number, right: number, low: number, top: number) =>
  piece(
    [
      [left, low],
      [right, low],
      [right, top],
      [left, top],
    ],
    [left, right],
  );
const piece = (corners: Point[], held: [number, number]): Piece => {
  const side = ([ax, ay]: Point, [bx, by]: Point): Point[] => {
    const n = Math.ceil(2 * Math.hypot(bx - ax, by - ay));
    return Array.from({ length: n }, (_, i) => [
      ax + ((bx - ax) * i) / n,
      ay + ((by - ay) * i) / n,
    ]);
  };
  const top = Math.max(...corners.map(([, y]) => y));
  return {
    outline: [corners.flatMap((corner, i) => side(corner, corners[(i + 1) % corners.length]))],
    top,
    ends: held.map((x): Point => [x, top]),
    letter: 0,
  };
};
const meets = (a: Metal, b: { left: number; right: number; low: number; top: number }) =>
  Math.min(a.x + a.wide / 2, b.right) > Math.max(a.x - a.wide / 2, b.left) &&
  Math.min(a.y + a.high / 2, b.top) > Math.max(a.y - a.high / 2, b.low);
const boxOf = ({ x, y, wide, high }: Metal) => ({
  left: x - wide / 2,
  right: x + wide / 2,
  low: y - high / 2,
  top: y + high / 2,
});

describe("the bench", () => {
  it("has a clamp of the usual size and a rod in the middle where there is room", () => {
    const { rail, rods, clamps } = rigged([bar(0, 40, 0, 150), bar(60, 100, 0, 150)]);
    expect(rail).toBe(196);
    expect(clamps.map(({ x, y, wide, high }) => [x, y, wide, high])).toEqual([
      [20, 155.5, 50, 11],
      [80, 155.5, 50, 11],
    ]);
    expect(rods.map(({ x }) => x)).toEqual([20, 80]);
    for (const rod of rods) expect(boxOf(rod).top).toBe(rail);
  });

  it("is over everything that is written, however high", () => {
    const { rail, clamps } = rigged([bar(0, 80, 0, 150), bar(20, 60, 170, 230)]);
    for (const clamp of clamps) expect(boxOf(clamp).top).toBeLessThan(rail - 10);
  });

  it("makes a clamp as low as what is written over it leaves it room", () => {
    const pieces = [bar(0, 80, 0, 150), bar(20, 60, 158, 200)];
    const low = rigged(pieces).clamps.find(({ y }) => y < 158)!;
    expect(boxOf(low).top).toBeCloseTo(157, 6);
    expect(boxOf(low).low).toBeCloseTo(150, 6);
  });

  it("keeps a clamp off the letter beside it", () => {
    const neighbour = { left: 82, right: 100, low: 60, top: 200 };
    const { clamps } = rigged([bar(0, 80, 0, 100), bar(82, 100, 60, 200)]);
    const low = clamps.find(({ y }) => y < 120)!;
    expect(meets(low, neighbour)).toBe(false);
    // On the free side it still reaches as far as ever, and it holds all of the top.
    expect(boxOf(low).left).toBe(-5);
    expect(boxOf(low).right).toBeGreaterThanOrEqual(80);

    const mirrored = rigged([bar(20, 100, 0, 100), bar(0, 18, 60, 200)]).clamps;
    const other = mirrored.find(({ y }) => y < 120)!;
    expect(boxOf(other).left).toBeCloseTo(100 - boxOf(low).right, 6);
    expect(boxOf(other).right).toBe(105);
  });

  it("leads a rod up between two letters", () => {
    // Like the syllable 령: what hangs below is right under both, and there is a gap to one side.
    const [left, right] = [bar(0, 60, 70, 150), bar(80, 110, 70, 150)];
    const { rods, clamps } = rigged([left, right, bar(10, 90, 0, 60)]);
    const rod = rods.reduce((a, b) => (b.high > a.high ? b : a));
    expect(rod.x).toBeGreaterThan(61);
    expect(rod.x).toBeLessThan(79);
    for (const clamp of clamps.filter(({ y }) => y > 100))
      expect(meets(rod, boxOf(clamp))).toBe(false);
  });

  it("leads it past gel that no clamp is over, and past a clamp that no gel is under", () => {
    const held = piece(
      [
        [0, 70],
        [60, 70],
        [60, 145],
        [10, 145],
        [10, 150],
        [0, 150],
      ],
      [0, 10],
    );
    const past = (upper: Piece, right: number) =>
      rigged([upper, bar(10, right, 0, 60)]).rods.reduce((a, b) => (b.high > a.high ? b : a)).x;
    expect(past(held, 100)).toBeGreaterThan(61.5);
    expect(past(bar(0, 60, 70, 150), 116)).toBeGreaterThan(66.5);
  });

  it("does not leave the middle to have a little less gel before it", () => {
    const roof = piece(
      [
        [20, 170],
        [60, 170],
        [60, 200],
        [40, 210],
        [20, 200],
      ],
      [20, 60],
    );
    const { rods } = rigged([roof, bar(22, 58, 0, 150)]);
    expect(rods.map(({ x }) => x)).toEqual([40, 40]);
  });

  it("leads it up the middle where it cannot get past", () => {
    const { rods } = rigged([bar(20, 60, 170, 210), bar(22, 58, 0, 150)]);
    expect(rods.map(({ x }) => x)).toEqual([40, 40]);
  });
});
