import { describe, expect, it } from "vitest";
import { createCrank, ROUND } from "./crank";

const turning = (at = 0) => {
  const params = { crank: at };
  const heard: boolean[] = [];
  const crank = createCrank(params, { moved() {}, turning: (is) => heard.push(is) });
  /** Seconds until something is so, and no more than a minute. */
  const until = (so: () => boolean) => {
    let seconds = 0;
    for (; !so() && seconds < 60; seconds += 0.01) crank.pass(0.01);
    return seconds;
  };
  return { params, heard, crank, until };
};

describe("the crank", () => {
  it("waits for the parts to come down, writes, and lets the word be looked at", () => {
    const { params, crank, until } = turning();
    crank.begin();
    // The last part falls for 0.35 s, in which the crank turns already.
    expect(until(() => params.crank > 0)).toBeCloseTo(0.65, 1);
    expect(until(() => params.crank >= ROUND)).toBeCloseTo(4.2, 1);
    expect(crank.first).toBe(false);
    expect(until(() => params.crank < ROUND)).toBeCloseTo(4, 1);
    expect(until(() => params.crank >= ROUND)).toBeCloseTo(0.65 + 15, 1);
  });

  it("stops under a hand, and goes on from there", () => {
    const { params, crank, heard } = turning();
    crank.begin();
    crank.pass(1);
    params.crank = 200;
    crank.pass(0.01);
    expect(params.crank).toBe(200);
    expect(heard).toEqual([true, false]);
    crank.play();
    crank.pass(0.01);
    expect(params.crank).toBeGreaterThan(200);
    expect(params.crank).toBeLessThan(202);
  });

  it("never turns too far, whoever turns it", () => {
    const { params, crank } = turning();
    crank.show(500);
    expect(params.crank).toBe(ROUND);
    crank.show(-20);
    expect(params.crank).toBe(0);
  });

  it("leaves a new machine where somebody had stopped the last one", () => {
    const { params, crank } = turning(90);
    crank.begin();
    crank.pass(1);
    expect(params.crank).toBe(90);
    expect(crank.turning).toBe(false);
  });
});
