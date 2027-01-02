import { describe, expect, it } from "vitest";
import { canvasOf, point } from "../../../unit";
import { createEye } from "./eye";
import { createGlass, HAND } from "./glass";
import { createHands } from "./hands";
import { legible } from "./judge";
import { createPace, LEVELS } from "./pace";
import type { Rail } from "./rail";
import { LENS } from "./room";

const canvas = canvasOf(900, 600, 2);
const eye = createEye(canvas);
const [mx, my, radius] = eye.lens();
/** A place on the magnifier in pixels of the page, from its middle in parts of its radius. */
const onLens = (right: number, up: number) => [
  (mx + right * radius) / 2,
  (canvas.height - my - up * radius) / 2,
];

describe("the eye", () => {
  it("finds the card where it sees it, all along the rail", () => {
    for (let away = 61_000; away < 400_000; away += 20_000)
      expect(Math.abs(eye.cardUnder(eye.cardX(away)) - away)).toBeLessThan(2);
  });

  it("looks through the magnifier at the glass behind it", () => {
    const [x, y] = onLens(0.4, 0.9);
    const { glass, inside } = eye.onLens([x, y]);
    expect(inside).toBe(true);
    expect(glass[0]).toBeCloseTo(0.5 + 0.4 * LENS);
    expect(glass[1]).toBeCloseTo(0.5 + 0.9 * LENS);
    const [u, v] = onLens(0.75, 0.75);
    expect(eye.onLens([u, v]).inside).toBe(false);
  });
});

describe("the glass", () => {
  const MANY = 128;
  const fresh = () => {
    const glass = createGlass(0);
    glass.begin(MANY);
    return glass;
  };
  const there = (glass: ReturnType<typeof fresh>) =>
    glass.news()!.texels.filter((_, i) => i % 4 === 0);

  it("is painted black all along the way of a quick hand, and nowhere else", () => {
    const glass = fresh();
    glass.paint([0.1, 0.2], [0.1, 0.2]);
    glass.paint([0.1, 0.2], [0.9, 0.7]);
    const [long, high] = [0.8 * MANY, 0.5 * MANY];
    there(glass).forEach((red, i) => {
      const [x, y] = [(i % MANY) - 0.1 * MANY, Math.floor(i / MANY) - 0.2 * MANY];
      const along = Math.min(1, Math.max(0, (x * long + y * high) / (long ** 2 + high ** 2)));
      const off = Math.hypot(x - along * long, y - along * high);
      if (off < 0.9 * HAND * MANY) expect(red).toBe(0);
      if (off >= HAND * MANY) expect(red).toBe(255);
    });
  });

  it("breaks into a half, and that into a quarter", () => {
    const glass = fresh();
    glass.take("half");
    const half = there(glass);
    glass.take("quarter");
    const quarter = glass.news()!;
    expect(quarter.share).toBeGreaterThan(0.15);
    expect(quarter.share).toBeLessThan(0.35);
    quarter.texels.forEach((red, i) => i % 4 || expect(red).toBeLessThanOrEqual(half[i / 4]));
  });

  it("is news once, until something has changed", () => {
    const glass = fresh();
    expect(glass.news()!.share).toBe(1);
    expect(glass.news()).toBeNull();
    glass.paint([0.5, 0.5], [0.5, 0.5]);
    expect(glass.news()!.share).toBeCloseTo(1 - Math.PI * HAND ** 2, 2);
  });
});

describe("the pace of the search", () => {
  const batches = (many: number, each: number, pace = createPace()) => {
    const smaller = Array.from({ length: many }, () => pace.took(each * pace.batch));
    return { pace, smaller };
  };

  it("sends as many attempts together as fit into two or three frames", () => {
    for (const each of [3, 7, 20, 45]) {
      const { pace } = batches(60, each);
      expect(pace.many).toBe(LEVELS[0]);
      expect(pace.batch * each).toBeGreaterThanOrEqual(30);
      expect(pace.batch * each).toBeLessThanOrEqual(50);
    }
  });

  it("takes a smaller pane on a slow machine, and the smallest on a very slow one", () => {
    const slow = batches(4, 300);
    expect(slow.smaller).toEqual([false, false, false, true]);
    expect(slow.pace.many).toBe(LEVELS[1]);
    const crawling = batches(4, 2000);
    expect(crawling.pace.many).toBe(LEVELS[2]);
    expect(batches(20, 2000, crawling.pace).smaller).not.toContain(true);
  });

  it("does not take the first batch for it, which waits for the shaders", () => {
    const { pace } = batches(1, 3000);
    expect(batches(20, 10, pace).smaller).not.toContain(true);
    expect(pace.many).toBe(LEVELS[0]);
  });
});

describe("what can be read", () => {
  it("has half of the contrast that it has at its own place, and is plain to see", () => {
    const seen = (lamp: number, contrast: number) => ({
      ...{ lamp, contrast, place: 1 },
      ...{ word: String(lamp), share: 1 },
    });
    const best = [{ ...seen(0, 99), place: 0 }, seen(0, 8), seen(1, 8), seen(2, 2)];
    const words = legible([seen(0, 4.1), seen(1, 3.9), seen(2, 1.7)], best);
    expect(words.map(({ word }) => word)).toEqual(["0"]);
  });
});

describe("a hand on the stage", () => {
  const taken = () => {
    const [glass, stage] = [createGlass(1), canvasOf(900, 600, 2)];
    glass.begin(128);
    const puts: number[] = [];
    const rail = { takeOver() {}, put: (away: number) => puts.push(away) } as unknown as Rail;
    const on = { painted() {}, moved() {} };
    createHands(stage, { eye, rail, glass }, { away: 180 }, on);
    return { glass, puts, hand: (type: string, at: number[]) => point(stage, type, at) };
  };

  it("pulls the card from where it took hold of it", () => {
    const { hand, puts } = taken();
    const card = eye.cardX(180_000);
    hand("pointerdown", [card + 20, 300]);
    hand("pointermove", [card + 20, 300]);
    hand("pointermove", [card + 50, 300]);
    hand("pointerup", [card + 50, 300]);
    hand("pointermove", [card + 90, 300]);
    expect(puts).toHaveLength(2);
    expect(puts[0]).toBeCloseTo(180, 2);
    expect(eye.cardX(1000 * puts[1])).toBeCloseTo(card + 30, 1);
  });

  it("calls the card from far away", () => {
    const { hand, puts } = taken();
    const x = eye.cardX(180_000) - 250;
    hand("pointerdown", [x, 300]);
    hand("pointermove", [x, 300]);
    expect(puts).toEqual([eye.cardUnder(x) / 1000]);
  });

  it("goes on painting outside the magnifier, and leaves the card alone", () => {
    const { hand, puts, glass } = taken();
    hand("pointerdown", onLens(0, 0));
    const dot = glass.news()!.share;
    hand("pointermove", onLens(-1.2, 0));
    expect(glass.news()!.share).toBeLessThan(dot - 0.02);
    expect(puts).toEqual([]);
  });
});
