import { describe, expect, it } from "vitest";
import { createCrowd, TRIP } from "./crowd";

const STAGE = { width: 400, height: 300 };
const spots = (...all: number[]) => new Float64Array(all);
const crowd = () => {
  const made = createCrowd(STAGE);
  made.replace(spots(100, 100, 200, 100), 9);
  return made;
};
const swap = new Int32Array([1, 0]);

describe("a crowd", () => {
  it("stands until it is sent, and then all arrive together where they were sent", () => {
    const all = crowd();
    expect([...all.ends()]).toEqual([100, 100, 100, 100, 200, 100, 200, 100]);
    all.send(spots(10, 20, 30, 40), swap, 25, false);
    expect(all.along).toBe(0);
    expect(all.room).toBe(9);
    expect([...all.ends()]).toEqual([100, 100, 30, 40, 200, 100, 10, 20]);
    all.step(TRIP / 2);
    expect(all.along).toBeCloseTo(0.5, 9);
    expect(all.room).toBeCloseTo(17, 9);
    all.step(TRIP / 2);
    expect(all.along).toBe(1);
  });

  it("leaves and arrives slowly", () => {
    const all = crowd();
    all.send(spots(0, 0, 0, 0), swap, 9, false);
    const at = Array.from({ length: 11 }, () => {
      const { along } = all;
      all.step(TRIP / 10);
      return along;
    });
    const paces = at.slice(1).map((v, n) => v - at[n]);
    expect(Math.max(paces[0], paces[9])).toBeLessThan(0.05 * paces[4]);
    expect([...paces].sort((a, b) => a - b)[0]).toBeGreaterThan(0);
  });

  it("is halted in the middle of its way, and goes on from there", () => {
    const all = crowd();
    all.send(spots(0, 0, 300, 200), swap, 25, false);
    all.step(TRIP / 2);
    all.halt();
    expect([...all.from]).toEqual([200, 150, 100, 50]);
    expect(all.room).toBeCloseTo(17, 9);
    all.step(1);
    expect([...all.ends()].slice(0, 4)).toEqual([200, 150, 200, 150]);
  });

  it("is there at once where nothing may move", () => {
    const all = crowd();
    all.send(spots(0, 0, 300, 200), swap, 25, true);
    expect(all.along).toBe(1);
  });

  it("is pushed by a hand that goes through it, and only near that hand", () => {
    const all = crowd();
    all.push([60, 100], [140, 100]);
    const [x, y, far] = all.from;
    expect(x).toBeGreaterThan(130);
    expect(y).toBe(100);
    expect(far).toBeLessThan(215);
    const other = crowd();
    other.push([100, 250], [200, 250]);
    expect([...other.from]).toEqual([100, 100, 200, 100]);
  });

  it("goes as far by one long push as by many short ones along the same way", () => {
    const [once, often] = [crowd(), crowd()];
    once.push([40, 90], [190, 120]);
    for (let n = 0; n < 5; n++) often.push([40 + 30 * n, 90 + 6 * n], [70 + 30 * n, 96 + 6 * n]);
    for (const n of [0, 1, 2, 3]) expect(Math.abs(once.from[n] - often.from[n])).toBeLessThan(3);
  });

  it("is never pushed off the stage", () => {
    const all = crowd();
    for (let n = 0; n < 20; n++) all.push([200 + 20 * n, 100], [220 + 20 * n, 100 - 20 * n]);
    all.push([90, 100], [900, 100]);
    expect(all.from[0]).toBe(STAGE.width);
    for (let n = 0; n < 4; n += 2) {
      expect(all.from[n]).toBeLessThanOrEqual(STAGE.width);
      expect(all.from[n + 1]).toBeGreaterThanOrEqual(0);
    }
  });
});
