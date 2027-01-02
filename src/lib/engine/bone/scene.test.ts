import { describe, expect, it } from "vitest";
import { createFollow, ROWS } from "./follow";
import { coarsened, FINER } from "./letters";
import { frameOf } from "./picture";
import { BEND, HIGH, WIDE } from "./sheet";

describe("the plate as it is seen", () => {
  const found = (shape: number, down: number) => {
    const bend = new Float32Array(2 * BEND * ROWS);
    // Everything sinks, the more the farther to the right.
    for (let i = 0; i < BEND * ROWS; i++) bend[2 * i + 1] = (-down * (i % BEND)) / (BEND - 1);
    const all = (v: number) => new Uint8Array(WIDE * HIGH).fill(v);
    return { nx: WIDE, shape: all(shape), force: all(128), bend };
  };

  it("flows to what was found, in the same time however often it is drawn", () => {
    const [often, seldom] = [createFollow(), createFollow()];
    for (const follow of [often, seldom]) follow.to(found(200, 0.1));
    for (let i = 0; i < 12; i++) often.pass(0.01, false);
    for (let i = 0; i < 3; i++) seldom.pass(0.04, false);
    // One lag of 0.12 s: all but 1/e of the way.
    expect(often.shape[777]).toBeCloseTo(200 * (1 - Math.exp(-1)), 2);
    expect(seldom.shape[777]).toBeCloseTo(often.shape[777], 2);
    expect(often.settled).toBe(false);
    for (let i = 0; i < 200; i++) often.pass(0.01, false);
    expect(often.settled).toBe(true);
    expect(often.shape[777]).toBe(200);
  });

  it("is there at once where no motion is wanted", () => {
    const follow = createFollow();
    follow.to(found(90, 0.1));
    follow.pass(1 / 60, true);
    expect(follow.settled).toBe(true);
    expect(follow.shape[5]).toBe(90);
  });

  it("bends by a round number of times, so that it shows and stays in the picture", () => {
    for (const [down, times] of [
      [0.1, 50],
      [0.9, 5],
      [6.9, 1],
      [100, 0],
    ]) {
      const follow = createFollow();
      expect(follow.to(found(0, down))).toBe(times);
      follow.pass(0, true);
      expect(follow.dropAt({ x: WIDE, y: HIGH / 2 })).toBeCloseTo(times * down, 3);
      expect(follow.dropAt({ x: WIDE / 2, y: 0 })).toBeCloseTo((times * down) / 2, 3);
    }
  });
});

describe("the letters", () => {
  it("weigh the same on the coarse grid as on the fine one, and stand in the same place", () => {
    const across = WIDE * FINER;
    const fine = new Float32Array(across * HIGH * FINER);
    for (let y = 8; y < 14; y++) fine.fill(1, y * across + 40, y * across + 43);
    const coarse = coarsened(fine);
    expect(coarse.reduce((a, b) => a + b)).toBeCloseTo(18 / FINER ** 2);
    expect(coarse[2 * WIDE + 10]).toBe(0.75);
    expect(coarse[3 * WIDE + 10]).toBe(0.375);
  });
});

describe("the picture", () => {
  it("has the sheet in its middle, with room above it and more below", () => {
    for (const [width, height] of [
      [1200, 400],
      [320, 700],
    ]) {
      const frame = frameOf({ width, height });
      const right = frame.x + frame.width - WIDE;
      const above = frame.y + frame.height - HIGH;
      expect(right).toBeCloseTo(-frame.x);
      expect(right).toBeGreaterThan(11.9);
      expect(above).toBeGreaterThan(14.9);
      expect(-frame.y - above).toBeCloseTo(12);
    }
  });
});
