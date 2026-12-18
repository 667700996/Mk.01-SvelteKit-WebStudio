import { describe, expect, it } from "vitest";
import { hashString, mulberry32, weighted } from "./random";

describe("seeded randomness", () => {
  it("is deterministic per seed and differs across seeds", () => {
    const a = Array.from({ length: 5 }, mulberry32(1));
    expect(Array.from({ length: 5 }, mulberry32(1))).toEqual(a);
    expect(Array.from({ length: 5 }, mulberry32(2))).not.toEqual(a);
  });

  it("is uniform enough: χ² over 20 buckets stays under the 99.9% critical value", () => {
    const random = mulberry32(123);
    const buckets = new Array(20).fill(0);
    const n = 100_000;
    for (let i = 0; i < n; i++) buckets[Math.floor(random() * 20)]++;
    const expected = n / 20;
    const chi = buckets.reduce((sum, observed) => sum + (observed - expected) ** 2 / expected, 0);
    expect(chi).toBeLessThan(43.82); // df = 19
  });

  it("picks weighted indices in proportion", () => {
    const random = mulberry32(9);
    const counts = [0, 0, 0];
    for (let i = 0; i < 30_000; i++) counts[weighted(random, [1, 2, 0])]++;
    expect(counts[2]).toBe(0);
    expect(counts[1] / counts[0]).toBeCloseTo(2, 1);
  });

  it("hashes strings stably (FNV-1a)", () => {
    expect(hashString("")).toBe(0x811c9dc5);
    expect(hashString("a")).toBe(0xe40c292c);
  });
});
