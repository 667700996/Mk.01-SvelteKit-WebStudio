import { describe, expect, it } from "vitest";
import { breath, canvasOf, point } from "../../../unit";
import type { Target } from "../gl";
import { createHand } from "./hand";
import type { Fit, InverseSolver } from "./inverse";
import { createReading } from "./reading";
import { COAST, createRehearsal, createTake } from "./take";

const STEPS = 40;

describe("a take", () => {
  it("pushes until the word is there, lets its colour drain, and coasts to the end", () => {
    const take = createTake(STEPS);
    take.set(12.25);
    expect(take.now(true)).toEqual({ step: 12, share: 0.25, glow: 1, force: 12 });
    take.set(STEPS - 0.01);
    take.play();
    take.pass(1, 20);
    // Whole: the last step has been gone all the way, and nothing pushes any more.
    expect(take.now(true)).toEqual({ step: STEPS - 1, share: 1, glow: 1, force: null });
    take.pass(0.2, 20);
    const { glow } = take.now(true);
    expect(glow).toBeGreaterThan(0);
    expect(glow).toBeLessThan(0.5);
    take.pass(0.2, 20);
    expect(take.now(true).glow).toBe(0);
    for (let i = 0; i < 60; i++) take.pass(0.1, 20);
    expect(take.at).toBe(STEPS + COAST);
    expect(take.now(true).step).toBe(STEPS + COAST - 1);
  });

  it("is plain ink where somebody has stopped it at the word", () => {
    const take = createTake(STEPS);
    take.set(STEPS);
    expect(take.now(false).glow).toBe(0);
  });
});

describe("a rehearsal", () => {
  it("goes through all steps, rests at the last one, and begins anew", () => {
    const rehearsal = createRehearsal(STEPS);
    const at = (seconds: number) => {
      const { step, share } = rehearsal.pass(seconds);
      return step + share;
    };
    expect(at(0.55)).toBeCloseTo(STEPS / 2);
    expect(at(0.6)).toBe(STEPS);
    expect(at(0.3)).toBe(STEPS);
    expect(at(0.2)).toBeLessThan(STEPS / 4);
    rehearsal.restart();
    expect(at(0)).toBe(0);
  });
});

describe("a hand in the ink", () => {
  const dragging = (pointerType: string) => {
    const canvas = canvasOf(400, 200);
    let drags = 0;
    const hand = createHand(canvas, { able: () => true, drag: () => drags++ });
    const go = (type: string, x: number, y: number) => point(canvas, type, [x, y], { pointerType });
    return { hand, go, drags: () => drags };
  };

  it("says how far it has gone since somebody last asked, in parts of the canvas", () => {
    const { hand, go } = dragging("mouse");
    go("pointerdown", 100, 100);
    go("pointermove", 140, 90);
    go("pointermove", 180, 80);
    const { x, y, dx, dy } = hand.take();
    [x - 0.45, y - 0.6, dx - 0.2, dy - 0.1].forEach((off) => expect(off).toBeCloseTo(0));
    expect(hand.take()).toMatchObject({ dx: 0, dy: 0 });
  });

  it("lets a finger scroll until it has gone 12 pixels to the side, in however many steps", () => {
    const { go, drags } = dragging("touch");
    go("pointerdown", 100, 20);
    for (let i = 1; i <= 11; i++) go("pointermove", 100 + i, 20 + 8 * i);
    expect(drags()).toBe(0);
    go("pointermove", 113, 110);
    expect(drags()).toBe(1);
  });

  it("forgets a finger that only scrolled by", () => {
    const { hand, go } = dragging("touch");
    go("pointerdown", 100, 20);
    go("pointermove", 105, 180);
    go("pointercancel", 105, 180);
    go("pointerdown", 200, 100);
    go("pointermove", 220, 100);
    expect(hand.take().dx).toBeCloseTo(0.05);
    expect(hand.take().dy).toBe(0);
  });
});

describe("what can be read", () => {
  const reading = createReading(() => {});
  const fits = (correlation: number) =>
    ({ fit: () => Promise.resolve<Fit>({ attempt: 9, correlation, ink: 1 }) }) as InverseSolver;
  const seen = {} as Target;

  it("is what the newest plan comes to, and of a take only once it was looked at", async () => {
    reading.measure(fits(0.95), () => true);
    await breath();
    expect(reading.close).toBe(true);
    expect(reading.written).toBeNull();
    expect(reading.due).toBe(true);
    reading.measure(fits(0.9), () => true, seen);
    expect(reading.due).toBe(false);
    await breath();
    expect(reading.written).toBe(false);
    reading.anew();
    expect(reading.written).toBeNull();
    expect(reading.fit!.correlation).toBe(0.9);
  });

  it("forgets an answer to a question that nobody asks any more", async () => {
    reading.clear();
    reading.measure(fits(0.99), () => false, seen);
    await breath();
    expect(reading.fit).toBeNull();
    expect(reading.written).toBeNull();
  });
});
