import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { apply, envelopeOf, factorise, numbered, solve } from "./envelope";

/** A grid of springs, each point tied to its neighbours, and one of them to the wall. */
function grid(width: number, height: number, name = (i: number) => i) {
  const entries: [number, number, number][] = [[name(0), name(0), 1]];
  const beside: number[][] = Array.from({ length: width * height }, () => []);
  const tie = (a: number, b: number) => {
    entries.push([name(a), name(a), 2], [name(b), name(b), 2], [name(a), name(b), -2]);
    beside[a].push(b);
    beside[b].push(a);
  };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (x) tie(y * width + x, y * width + x - 1);
      if (y) tie(y * width + x, y * width + x - width);
    }
  return { entries, beside };
}

describe("equations near the diagonal", () => {
  it("solves what it can also multiply", () => {
    const random = mulberry32(3);
    const { entries } = grid(7, 5);
    const matrix = envelopeOf(35, entries);
    const wanted = Float64Array.from({ length: 35 }, () => random() - 0.5);
    const x = apply(matrix, wanted);
    solve(matrix, factorise(matrix), x);
    x.forEach((v, i) => expect(v).toBeCloseTo(wanted[i], 10));
  });

  it("counts the values below a shift, as a chain of springs has them", () => {
    // Fixed at both ends, n masses in a row have the values 2 − 2 cos(kπ / (n + 1)).
    const n = 12;
    const chain = envelopeOf(
      n,
      Array.from({ length: n }, (_, i): [number, number, number][] => [
        [i, i, 2],
        ...(i ? ([[i, i - 1, -1]] as [number, number, number][]) : []),
      ]).flat(),
    );
    const values = Array.from({ length: n }, (_, k) => 2 - 2 * Math.cos(((k + 1) * Math.PI) / 13));
    for (const shift of [0.01, 0.5, 1.3, 3.2, 4.1])
      expect(factorise(chain, shift).below).toBe(values.filter((v) => v < shift).length);
  });

  it("numbers a long sheet across, however it came, and stores a fraction for it", () => {
    const [width, height] = [40, 4];
    // It comes with a number from the middle first.
    const size = width * height;
    const half = (size + width) / 2;
    const [there, back] = [half, size - half].map((by) => (i: number) => (i + by) % size);
    const { beside: plain } = grid(width, height);
    const beside = plain.map((_, i) => plain[there(i)].map(back));
    const place = numbered(beside);
    expect([...place].sort((a, b) => a - b)).toEqual([...place.keys()]);
    const stored = (name: (i: number) => number) =>
      envelopeOf(size, grid(width, height, name).entries).values.length;
    // Row by row, every point is as far from the one above it as the sheet is wide.
    expect(stored((i) => place[back(i)])).toBeLessThan(stored((i) => i) / 5);
  });

  it("numbers pieces that do not hang together too", () => {
    const place = numbered([[1], [0], [], [4], [3]]);
    expect([...place].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(Math.abs(place[0] - place[1])).toBe(1);
    expect(Math.abs(place[3] - place[4])).toBe(1);
  });
});
