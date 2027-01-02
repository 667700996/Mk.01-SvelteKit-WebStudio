import { describe, expect, it } from "vitest";
import type { Point } from "../ground/planar";
import { besides, createPlaces, type Setting } from "./beside";
import { createFollow } from "./follow";

describe("what is in the picture", () => {
  const sheet = [-120, -80, 120, 80];
  const machine = [-140, -90, 260, 200];
  it("follows what should be in it, and arrives", () => {
    const follow = createFollow(sheet);
    expect(follow.step(0.5)).toBe(false);
    follow.aim(machine);
    expect(follow.step(0.5)).toBe(true);
    expect(follow.room).toEqual([-130, -85, 190, 140]);
    for (let i = 0; i < 20; i++) follow.step(0.5);
    expect(follow.room).toEqual(machine);
    expect(follow.step(0.5)).toBe(false);
  });
  it("stays where it is while somebody has a point in hand", () => {
    const follow = createFollow(machine);
    follow.hold(true);
    // The machine is taken away as soon as the point moves, and the point must not go off under the hand.
    follow.aim(sheet);
    expect(follow.step(1)).toBe(false);
    expect(follow.room).toEqual(machine);
    follow.hold(false);
    expect(follow.step(1)).toBe(true);
    expect(follow.room).toEqual(sheet);
  });
});

describe("the number of a point", () => {
  const point: Point = [0, 0];
  const none: Setting = { away: 10, size: 4, lean: [0, 0], covers: [], path: [] };
  const over = (from: Point, to: Point, look = 0, high = 0) => ({
    ends: [from, to] as const,
    high,
    look,
  });

  it("stands on the side that the other points leave free", () => {
    const [[x, y]] = besides([point, [20, 0], [60, 5]], none);
    expect(x).toBeLessThan(-0.9);
    expect(Math.abs(y)).toBeLessThan(0.4);
  });
  it("goes to another side if a bar would hide it there", () => {
    const covers = [over([-10, -40], [-10, 40])];
    const [[x]] = besides([point, [20, 0]], { ...none, covers });
    expect(10 * x).toBeGreaterThan(-3);
  });
  it("knows that a high bar hides what lies behind it, and not what is under it", () => {
    // Seen from the front, this one hides the paper ten millimetres farther back.
    const covers = [over([-40, 0], [40, 0], 0, 20)];
    const setting = { ...none, lean: [0, -0.5] as Point, covers };
    const [[, back]] = besides([point, [0, -20]], setting);
    expect(back).toBeLessThan(0.5);
    const [[, plain]] = besides([point, [0, -20]], none);
    expect(plain).toBeGreaterThan(0.9);
  });
  it("is where it is hidden for the shortest part of the run", () => {
    // Every side is hidden at some moment: to the left three times, and everywhere else once.
    const left = [0, 1, 2].map((look) => over([-10, -4], [-10, 4], look));
    const all = Array.from({ length: 16 }, (_, k): Point => {
      const angle = (2 * Math.PI * k) / 16;
      return [10 * Math.cos(angle), 10 * Math.sin(angle)];
    }).map((at) => over(at, at, 3));
    const [[x]] = besides([point, [20, 0]], { ...none, covers: [...left, ...all] });
    expect(10 * x).toBeGreaterThan(-5);
  });
  it("does not lie on the path of the pen", () => {
    const path = Array.from({ length: 41 }, (_, i) => [i - 40, 0]).flat();
    const [[x, y]] = besides([point, [20, 0]], { ...none, path });
    expect(Math.abs(10 * y)).toBeGreaterThanOrEqual(3.8);
    expect(x).toBeLessThan(0);
  });
  it("goes over to another side without a jump, and only when there is a reason", () => {
    const places = createPlaces();
    const points: Point[] = [point, [20, 0]];
    let asked = 0;
    const at = (from: unknown[], covers: Setting["covers"]) =>
      places.at(points, 10, 0.5, from, () => {
        asked += 1;
        return { ...none, covers };
      });
    const first = at(["a"], []);
    expect(first.going).toBe(false);
    at(["a"], []);
    expect(asked).toBe(1);
    const then = at(["b"], [over([-10, -40], [-10, 40])]);
    expect(asked).toBe(2);
    expect(then.going).toBe(true);
    expect(then.spots[0]).not.toEqual(first.spots[0]);
    for (let i = 0; i < 20; i++) at(["b"], []);
    expect(at(["b"], []).going).toBe(false);
    expect(asked).toBe(2);
  });
});
