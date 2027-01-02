import { describe, expect, it } from "vitest";
import { breath, canvasOf, point } from "../../../unit";
import type { Point } from "../ground/planar";
import type { School } from "./cells";
import { createKnife, KNIFE } from "./knife";
import type { Plan } from "./plan";
import { createTeacher, LESSONS, rateAt } from "./teacher";

const PIECES = 12;

describe("the teacher", () => {
  const teaching = (miss: (lessons: number) => number) => {
    const looks: { lessons: number; isGood: boolean }[] = [];
    let pieces = 0;
    const school = () => {
      let lessons = 0;
      return {
        get lessons() {
          return lessons;
        },
        *lesson() {
          for (let i = 0; i < PIECES; i++, pieces++) yield;
          lessons += 1;
        },
        miss: async () => miss(lessons),
        release() {},
      } as unknown as School;
    };
    const teacher = createTeacher({ school }, Math.random, (lessons, _, isGood) =>
      looks.push({ lessons, isGood }),
    );
    teacher.begin({} as Plan);
    const frame = (seconds: number) => {
      const before = pieces;
      teacher.pass(seconds);
      return pieces - before;
    };
    return { teacher, looks, frame };
  };

  it("does more where frames are quick, and at once much less where they are late", () => {
    const { frame } = teaching(() => 1);
    for (let i = 0; i < 40; i++) frame(1 / 60);
    const most = frame(1 / 30);
    expect(most).toBeGreaterThan(20);
    expect(frame(1 / 10)).toBeLessThanOrEqual(most / 2 + 1);
    for (let i = 0; i < 10; i++) frame(1 / 10);
    expect(frame(1 / 30)).toBeLessThanOrEqual(1);
  });

  it("looks at the class every five lessons, and trusts no single look", async () => {
    const { frame, looks } = teaching((lessons) => (lessons < 11 ? 0.5 : 0.01));
    while (looks.length < 9) {
      frame(1 / 60);
      await breath();
    }
    expect(looks.map(({ lessons }) => lessons)).toEqual([5, 10, 15, 20, 25, 30, 35, 40, 45]);
    // Six looks count, and the two bad ones have to be out of them, or nearly.
    expect(looks.findIndex(({ isGood }) => isGood)).toBe(7);
  });

  it("does not hear of a class that it has left", async () => {
    const { teacher, frame, looks } = teaching(() => 0.5);
    while (teacher.school!.lessons < 5) frame(1 / 60);
    teacher.leave();
    await breath();
    expect(looks).toEqual([]);
    expect(frame(1 / 60)).toBe(0);
  });

  it("moves the rule a little at first, then most, and a tenth of that in the end", () => {
    const rates = Array.from({ length: LESSONS + 1 }, (_, lessons) => rateAt(lessons));
    expect(rates[0]).toBeCloseTo(0.0001);
    expect(Math.max(...rates)).toBeCloseTo(0.002);
    expect(rates[LESSONS / 2]).toBeCloseTo(0.002);
    expect(rates[LESSONS]).toBeCloseTo(0.0002);
  });
});

describe("the knife", () => {
  const cutting = (pointerType: string) => {
    const canvas = canvasOf(200, 100);
    const cuts: Point[] = [];
    createKnife(canvas, {
      place: (x, y) => [100 * x, 50 * y],
      cut: (x, y) => cuts.push([Math.fround(x), Math.fround(y)]),
      lifted() {},
    });
    return {
      cuts,
      go: (type: string, ...at: number[]) => point(canvas, type, at, { pointerType }),
    };
  };

  it("leaves no gap, however fast the hand is", () => {
    const { cuts, go } = cutting("mouse");
    go("pointerdown", 20, 80);
    go("pointermove", 180, 20);
    expect(cuts[0]).toEqual([10, 10]);
    expect(cuts.at(-1)).toEqual([90, 40]);
    cuts
      .slice(1)
      .forEach(([x, y], i) =>
        expect(Math.hypot(x - cuts[i][0], y - cuts[i][1])).toBeLessThanOrEqual(KNIFE),
      );
  });

  it("does not cut under a finger that scrolls, but does where one taps", () => {
    const { cuts, go } = cutting("touch");
    go("pointerdown", 20, 80);
    go("pointercancel", 20, 20);
    expect(cuts).toEqual([]);
    go("pointerdown", 20, 80);
    go("pointerup", 20, 80);
    expect(cuts).toEqual([[10, 10]]);
  });
});
