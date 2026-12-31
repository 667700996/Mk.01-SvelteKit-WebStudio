import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { BOX, copyOf, createMover, energyOf, RADIUS, spreadOf, turnRound, type Gas } from "./gas";
import { placesIn } from "./places";
import { keeper, misplaced, REACH, type Frame, type GasJob, type GasNews } from "./work";

/** Letters like bars: H and I. */
const word = placesIn(
  (x, y) =>
    y > 45 &&
    y < 105 &&
    ((x > 60 && x < 74) ||
      (x > 100 && x < 114) ||
      (x > 60 && x < 114 && y > 68 && y < 82) ||
      (x > 150 && x < 164)),
);
const warm = (places: Int32Array, seed = 1): Gas => {
  const random = mulberry32(seed);
  return {
    now: places.slice(),
    before: places.map((at) => at + Math.round(0.08 * RADIUS * (random() - 0.5))),
  };
};
const same = (a: Gas, b: Gas) =>
  a.now.every((v, k) => v === b.now[k]) && a.before.every((v, k) => v === b.before[k]);

describe("the law", () => {
  it("leads back to where it came from, to the last bit", () => {
    const start = warm(word);
    const gas = copyOf(start);
    const move = createMover(word.length / 2);
    move(gas, 1500);
    expect(same(gas, start)).toBe(false);
    expect(spreadOf(gas.now)).toBeGreaterThan(1.5 * spreadOf(start.now));
    turnRound(gas);
    move(gas, 1500);
    turnRound(gas);
    expect(same(gas, start)).toBe(true);
  });

  it("makes no momentum, and next to no energy", () => {
    const gas = warm(word, 7);
    const speed = ({ now, before }: Gas) =>
      now.reduce((sum, v, k) => sum + (k % 2 ? 0 : v - before[k]), 0);
    const [before, energy] = [speed(gas), energyOf(gas)];
    // So early that none has reached a wall.
    createMover(word.length / 2)(gas, 150);
    expect(speed(gas)).toBe(before);
    createMover(word.length / 2)(gas, 1500);
    expect(Math.abs(energyOf(gas) / energy - 1)).toBeLessThan(0.05);
  });

  it("keeps every marble in the box, and none inside another", () => {
    const gas = warm(word, 3);
    const move = createMover(word.length / 2);
    let [least, out] = [Infinity, 0];
    for (let round = 0; round < 20; round++) {
      move(gas, 100);
      for (let i = 0; i < gas.now.length; i += 2) {
        const [x, y] = [gas.now[i], gas.now[i + 1]];
        if (x < 0 || y < 0 || x > BOX.width || y > BOX.height) out += 1;
        for (let j = 0; j < i; j += 2)
          least = Math.min(least, Math.hypot(x - gas.now[j], y - gas.now[j + 1]));
      }
    }
    expect(out).toBe(0);
    expect(least / RADIUS).toBeGreaterThan(1.3);
  });

  it("bounces two marbles off each other as it should", () => {
    // Head on, one after the other: they swap their speeds.
    const speed = Math.round(0.03 * RADIUS);
    const now = Int32Array.from([50 * RADIUS, 50 * RADIUS, 55 * RADIUS, 50 * RADIUS]);
    const gas = { now, before: Int32Array.from([now[0] - speed, now[1], now[2], now[3]]) };
    createMover(2)(gas, 400);
    const after = gas.now.map((v, k) => v - gas.before[k]);
    expect(after[0] / speed).toBeCloseTo(0, 2);
    expect(after[2] / speed).toBeCloseTo(1, 2);
    expect([after[1], after[3]]).toEqual([0, 0]);
  });
});

describe("the spread", () => {
  it("is all of the box, or one square of it", () => {
    const even = Int32Array.from({ length: 2 * 1600 }, (_, k) =>
      k % 2
        ? ((Math.floor((k >> 1) / 50) + 0.5) * BOX.height) / 32
        : ((((k >> 1) % 50) + 0.5) * BOX.width) / 50,
    );
    expect(spreadOf(even)).toBeGreaterThan(0.97);
    expect(spreadOf(new Int32Array(200).fill(RADIUS))).toBeCloseTo(1 / 160, 6);
  });
});

describe("the places", () => {
  it("are in the ink, side by side and not on top of each other", () => {
    expect(word.length / 2).toBeGreaterThan(500);
    let least = Infinity;
    for (let i = 0; i < word.length; i += 2)
      for (let j = 0; j < i; j += 2)
        least = Math.min(least, Math.hypot(word[i] - word[j], word[i + 1] - word[j + 1]));
    expect(least / RADIUS).toBeGreaterThan(1.999);
    expect(placesIn(() => false)).toHaveLength(0);
    // Ink that covers less than a marble is no place for one.
    expect(placesIn((_, y) => y > 74.9 && y < 75.1)).toHaveLength(0);
  });
});

// Thousands of steps each, on whatever machine this is.
describe("the keeper", { timeout: 60_000 }, () => {
  const work = keeper();
  const last = (job: GasJob) =>
    [...work(job)].filter((one): one is Frame => one.type === "frame").pop()!;
  const fate = (job: GasJob) =>
    [...work(job)].flatMap((one) => (one.type === "fate" ? [one.lost] : []))[0];
  const news: GasNews[] = [...work({ type: "make", places: word, seed: 5 })];

  it("finds a gas, and sees every marble come back to the word", () => {
    const checked = news.find((one) => one.type === "checked");
    expect(checked).toMatchObject({ wrong: 0 });
    const { drift } = checked as Extract<GasNews, { type: "checked" }>;
    expect(drift).toBeGreaterThan(1e-6);
    expect(drift).toBeLessThan(0.02);
    const start = news[news.length - 1] as Frame;
    expect(start.time).toBe(-REACH);
    expect(start.spread).toBeGreaterThan(0.85);
    const there = last({ type: "to", time: 0 });
    expect([...there.places]).toEqual([...word].map((at) => Math.fround(at / RADIUS)));
    expect(there.spread).toBeLessThan(0.4);
  });

  it("goes to any time and back by the law alone", () => {
    const once = last({ type: "to", time: 777 });
    last({ type: "to", time: -1234 });
    expect(last({ type: "to", time: 777 }).places).toEqual(once.places);
  });

  it("shows what one unit does to one marble", () => {
    const foreseen = fate({ type: "again", time: -REACH });
    const start = last({ type: "to", time: -REACH });
    expect(start.nudges).toBe(1);
    expect(start.lost).toBe(0);
    expect(start.strayed!.filter(Boolean)).toHaveLength(1);
    const there = last({ type: "to", time: 0 });
    // No word: nearly all are somewhere else, and take twice the room.
    expect(there.lost).toBeGreaterThan(0.9 * (word.length / 2));
    expect(foreseen).toBe(there.lost);
    expect(there.spread).toBeGreaterThan(2 * there.still);
    // Even this can be undone: back at the nudge, one marble is one unit off.
    const again = last({ type: "to", time: -REACH });
    expect(again.strayed!.filter(Boolean)).toHaveLength(1);
    const back = last({ type: "undo" });
    expect(back.strayed).toBeNull();
    expect(last({ type: "to", time: 0 }).spread).toBeCloseTo(there.still, 12);
  });

  it("does less harm the later the nudge comes", () => {
    last({ type: "to", time: -400 });
    const foreseen = fate({ type: "nudge", marble: 10 });
    const late = last({ type: "to", time: 0 });
    expect(foreseen).toBe(late.lost);
    expect(late.lost).toBeLessThan(0.05 * (word.length / 2));
    // Once the word has been, there is nothing to foresee.
    last({ type: "to", time: 200 });
    expect(fate({ type: "nudge", marble: 11 })).toBeUndefined();
    expect(last({ type: "undo" })).toMatchObject({ nudges: 0, strayed: null });
  });

  it("tells how fast the largest difference grows", () => {
    last({ type: "again", time: -REACH });
    const { doubling } = last({ type: "to", time: -2000 });
    last({ type: "undo" });
    // The same by hand: two gases, one unit apart, from 2^4 units to 2^17.
    last({ type: "to", time: -REACH });
    const times = [4, 17].map((power) => {
      last({ type: "again", time: -REACH });
      for (let time = -REACH; time < 0; time += 20) {
        const { strayed } = last({ type: "to", time });
        if (strayed!.some((far) => far * RADIUS >= 2 ** power)) return time;
      }
      return NaN;
    });
    expect(doubling! / ((times[1] - times[0]) / 13)).toBeGreaterThan(0.75);
    expect(doubling! / ((times[1] - times[0]) / 13)).toBeLessThan(1.33);
    last({ type: "undo" });
  });
});

describe("the check", () => {
  it("counts a marble that is one unit off, or moves by one unit more", () => {
    const gas = warm(word);
    const other = copyOf(gas);
    expect(misplaced(gas, other)).toBe(0);
    other.now[7] += 1;
    other.before[20] -= 1;
    expect(misplaced(gas, other)).toBe(2);
  });
});
