import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { hilbertIndex, hilbertOrder, hilbertPoint } from "./hilbert";

describe("Hilbert curve", () => {
  for (const n of [2, 4, 16, 64]) {
    it(`is a bijection on a ${n}×${n} grid, with every step one cell long`, () => {
      const seen = new Set<number>();
      for (let x = 0; x < n; x++) {
        for (let y = 0; y < n; y++) {
          const d = hilbertIndex(n, x, y);
          expect(d).toBeGreaterThanOrEqual(0);
          expect(d).toBeLessThan(n * n);
          expect(hilbertPoint(n, d)).toEqual([x, y]);
          seen.add(d);
        }
      }
      expect(seen.size).toBe(n * n);
      for (let d = 1; d < n * n; d++) {
        const [ax, ay] = hilbertPoint(n, d - 1);
        const [bx, by] = hilbertPoint(n, d);
        expect(Math.abs(ax - bx) + Math.abs(ay - by)).toBe(1);
      }
    });
  }

  it("orders a point cloud so that neighbours in rank are neighbours in space", () => {
    const random = mulberry32(1);
    const count = 4_000;
    const points = new Float32Array(count * 2).map(() => random() * 1_000);
    const order = hilbertOrder(points, 1_000, 1_000);
    expect(new Set(order).size).toBe(count);

    const walk = (indices: ArrayLike<number>) => {
      let length = 0;
      for (let i = 1; i < indices.length; i++) {
        const a = indices[i - 1] * 2;
        const b = indices[i] * 2;
        length += Math.hypot(points[a] - points[b], points[a + 1] - points[b + 1]);
      }
      return length;
    };
    const identity = Array.from({ length: count }, (_, i) => i);
    // A random tour of 4,000 points is ~20× longer than the Hilbert tour.
    expect(walk(order)).toBeLessThan(walk(identity) / 10);
  });
});
