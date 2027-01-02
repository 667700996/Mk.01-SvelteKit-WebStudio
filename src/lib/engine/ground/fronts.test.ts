import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { factorised, HELD, planned } from "./fronts";

/** A net of `n` by `n` places, in patches of four, with some of them held. */
function net(n: number, held: (x: number, y: number) => boolean) {
  const number = new Int32Array(n * n).fill(HELD);
  let size = 0;
  for (let i = 0; i < n * n; i++) if (!held(i % n, Math.floor(i / n))) number[i] = size++;
  const patches: Int32Array[] = [];
  for (let y = 0; y + 1 < n; y++)
    for (let x = 0; x + 1 < n; x++)
      patches.push(
        Int32Array.from(
          [y * n + x, y * n + x + 1, (y + 1) * n + x, (y + 1) * n + x + 1],
          (i) => number[i],
        ),
      );
  return { size, patches };
}
/** The numbers of every patch by lot, and the whole that they come to. */
function byLot(patches: Int32Array[], size: number, symmetric: boolean, heavy: number) {
  const random = mulberry32(7);
  const whole = Array.from({ length: size }, () => new Float64Array(size));
  const parts = patches.map((patch) => {
    const m = patch.length;
    const part = Float64Array.from({ length: m * m }, () => random() - 0.5);
    if (symmetric)
      for (let i = 0; i < m; i++) for (let j = 0; j < i; j++) part[i * m + j] = part[j * m + i];
    for (let i = 0; i < m; i++) part[i * m + i] += heavy;
    patch.forEach((row, i) =>
      patch.forEach((column, j) => {
        if (row !== HELD && column !== HELD) whole[row][column] += part[i * m + j];
      }),
    );
    return part;
  });
  return { parts, whole };
}

describe("equations that come in patches", () => {
  it.each([
    ["symmetric", true],
    ["askew", false],
  ])("solves a net of patches that are %s, held at one side", (_, symmetric) => {
    const { size, patches } = net(14, (x) => x === 0);
    const { parts, whole } = byLot(patches, size, symmetric, 3);
    const factors = factorised(planned(size, patches), (k, into) => into.set(parts[k]), symmetric)!;
    const wanted = Float64Array.from({ length: size }, (_, i) => Math.sin(i));
    const x = Float64Array.from(whole, (row) => row.reduce((sum, v, j) => sum + v * wanted[j], 0));
    factors.solve(x);
    expect(Math.max(...x.map((v, i) => Math.abs(v - wanted[i])))).toBeLessThan(1e-11);
  });

  it("divides by the largest number that it may, where the first is nought", () => {
    const patches = [Int32Array.from([0, 1])];
    const factors = factorised(planned(2, patches), (_, into) => into.set([0, 2, 4, 1]), false)!;
    const x = Float64Array.from([2, 9]);
    factors.solve(x);
    expect([...x]).toEqual([2, 1]);
  });

  it("counts the ways in which a symmetric system is turned over", () => {
    // A chain of springs, with a push at every place that is as strong as three of its tones.
    const n = 40;
    const patches = Array.from({ length: n + 1 }, (_, k) =>
      Int32Array.from([k ? k - 1 : HELD, k < n ? k : HELD]),
    );
    const tone = (k: number) => 2 - 2 * Math.cos((k * Math.PI) / (n + 1));
    const push = (tone(3) + tone(4)) / 2;
    const spring = [1 - push / 2, -1, -1, 1 - push / 2];
    const plan = planned(n, patches);
    expect(factorised(plan, (_, into) => into.set(spring), true)!.below).toBe(3);
    expect(factorised(plan, (_, into) => into.set([1, -1, -1, 1]), true)!.below).toBe(0);
  });

  it("gives no answer where there is none", () => {
    const patches = [Int32Array.from([0, 1])];
    for (const symmetric of [true, false])
      expect(factorised(planned(2, patches), (_, into) => into.fill(1), symmetric)).toBeNull();
  });

  it("never has the whole at hand", () => {
    const { size, patches } = net(40, (x) => x === 0);
    const plan = planned(size, patches);
    expect(plan.widest).toBeLessThan(90);
    expect(plan.fill).toBeLessThan((size * size) / 20);
  });
});
