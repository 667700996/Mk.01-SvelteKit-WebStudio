import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { degreeToMidi, euclid, mtof, nextDegree } from "./theory";

const show = (pattern: boolean[]) => pattern.map((on) => (on ? "x" : ".")).join("");

describe("Euclidean rhythms", () => {
  it.each([
    [3, 8, "x..x..x."], // tresillo
    [4, 16, "x...x...x...x..."], // four on the floor
    [0, 4, "...."],
    [4, 4, "xxxx"],
  ])("E(%i, %i) = %s", (k, n, expected) => {
    expect(show(euclid(k, n))).toBe(expected);
  });

  // Toussaint's canonical strings: ours may start elsewhere on the same necklace.
  it.each([
    [2, 5, "x.x.."],
    [5, 8, "x.xx.xx."], // cinquillo
    [7, 12, "x.xx.x.xx.x."], // West African bell
    [5, 16, "x..x..x...x..x.."], // bossa nova
  ])("E(%i, %i) is a rotation of %s", (k, n, canonical) => {
    const ours = show(euclid(k, n));
    expect((canonical + canonical).includes(ours)).toBe(true);
  });

  it("for every k ≤ n ≤ 32: k onsets, starting on the downbeat, gaps within one step", () => {
    for (let n = 1; n <= 32; n++) {
      for (let k = 1; k <= n; k++) {
        const pattern = euclid(k, n);
        const onsets = pattern.flatMap((on, i) => (on ? [i] : []));
        expect(onsets.length).toBe(k);
        expect(pattern[0]).toBe(true);
        const gaps = onsets.map((at, i) => (onsets[(i + 1) % k] - at + n) % n || n);
        expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
      }
    }
  });

  it("rotation is a cyclic shift", () => {
    const base = show(euclid(5, 16));
    const rotated = show(euclid(5, 16, 3));
    expect(rotated).toBe(base.slice(3) + base.slice(0, 3));
  });
});

describe("pitch", () => {
  it("maps MIDI to equal temperament around A440", () => {
    expect(mtof(69)).toBe(440);
    expect(mtof(81)).toBeCloseTo(880);
    expect(mtof(60)).toBeCloseTo(261.626, 3);
  });

  it("maps scale degrees across octaves, including negative ones", () => {
    const major = [0, 2, 4, 5, 7, 9, 11];
    expect(degreeToMidi(0, major, 60)).toBe(60);
    expect(degreeToMidi(7, major, 60)).toBe(72);
    expect(degreeToMidi(-1, major, 60)).toBe(59);
    expect(degreeToMidi(9, major, 60)).toBe(76);
  });

  it("composes melodies that stay in register and prefer steps to leaps", () => {
    const random = mulberry32(5);
    let current = 0;
    let previous = 0;
    const moves: number[] = [];
    for (let i = 0; i < 5_000; i++) {
      const next = nextDegree(random, current, previous, 0);
      moves.push(next - current);
      [previous, current] = [current, next];
      expect(Math.abs(current)).toBeLessThan(20);
    }
    const steps = moves.filter((m) => Math.abs(m) === 1).length;
    const leaps = moves.filter((m) => Math.abs(m) >= 3).length;
    expect(steps).toBeGreaterThan(leaps * 2);
  });
});
