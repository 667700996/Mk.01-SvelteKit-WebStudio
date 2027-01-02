import { describe, expect, it } from "vitest";
import { canvasOf, point } from "../../../unit";
import type { Mesh } from "../ground/mesh";
import type { Point } from "../ground/planar";
import type { Forces, Passing } from "./bench";
import { createBetween } from "./between";
import { createHands, under } from "./hands";
import type { Piece } from "./letters";
import { sightOf } from "./sight";
import { createStillness } from "./stillness";
import { createTempo, STEP } from "./tempo";
import type { Cast } from "./work";
import { shared } from "./workers";

/** One triangle, 30 mm long and 30 mm high, with the middles of its sides. */
const mesh: Mesh = {
  points: [
    [0, 0],
    [30, 0],
    [0, 30],
    [15, 0],
    [15, 15],
    [0, 15],
  ],
  triangles: [[0, 1, 2, 3, 4, 5]],
  rim: [],
};
const lying = (dx = 0) => Float32Array.from(mesh.points.flatMap(([x, y]) => [x + dx, y, 0]));

describe("the time of the letters", () => {
  /** Runs for so many seconds, with workers that need so long for a step. */
  const run = (seconds: number, takes: number) => {
    const tempo = createTempo();
    tempo.begin();
    let [moments, mostAtOnce] = [0, 0];
    for (let i = 0; i < 60 * seconds; i++) {
      tempo.took(takes);
      const over = tempo.pass(1 / 60, { ready: 4, room: 8, running: true });
      moments += over;
      mostAtOnce = Math.max(mostAtOnce, over);
    }
    return { moments, mostAtOnce, pace: tempo.pace };
  };

  it("is ours where the workers keep up, once they are let go", () => {
    const { moments, pace } = run(10.7, STEP / 4);
    // They take a third of a second to get up to speed.
    expect(moments * STEP).toBeGreaterThan(9.3);
    expect(moments * STEP).toBeLessThanOrEqual(10);
    expect(pace).toBeGreaterThan(0.93);
  });

  it("is slower where they do not, but never goes by fits and starts", () => {
    const { mostAtOnce, pace } = run(10.7, 4 * STEP);
    expect(pace).toBeGreaterThan(0.15);
    expect(pace).toBeLessThan(0.25);
    expect(mostAtOnce).toBe(1);
  });

  it("stands at the last moment that is known", () => {
    const tempo = createTempo();
    for (let i = 0; i < 60; i++) tempo.pass(1 / 60, { ready: 0, room: 8, running: true });
    expect(tempo.along).toBe(0);
  });
});

describe("rest", () => {
  const calm = { speed: 0.1, changing: false, stuck: false };
  const steps = (stillness: ReturnType<typeof createStillness>, step = calm) => {
    for (let i = 1; i < 100; i++) if (stillness.after(step)) return i;
    return Infinity;
  };

  it("is quiet for long, and begins anew with every move", () => {
    const stillness = createStillness();
    expect(steps(stillness)).toBe(12);
    stillness.after({ ...calm, speed: 3 });
    expect(steps(stillness)).toBe(12);
    stillness.disturb();
    expect(steps(stillness, { ...calm, changing: true })).toBe(Infinity);
  });

  it("is also where one of them cannot go on, and then it is no rest", () => {
    const stillness = createStillness();
    expect(steps(stillness, { ...calm, stuck: true })).toBe(20);
    expect(stillness.stuck).toBe(true);
    stillness.after(calm);
    expect(stillness.stuck).toBe(false);
  });
});

describe("the workers", () => {
  it("share the letters so that all are done at about the same time", () => {
    const pieces = [3, 9, 4, 5, 8, 1].map((side) => {
      const outline: Point[] = [
        [0, 0],
        [side, 0],
        [side, side],
        [0, side],
      ];
      return { outline: [outline] } as unknown as Piece;
    });
    const shares = shared(pieces, 2);
    expect(shares.flat().toSorted()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(shares).toEqual([
      [1, 2, 0],
      [4, 3, 5],
    ]);
    expect(shared(pieces.slice(0, 1), 3)).toEqual([[0], [], []]);
  });
});

describe("the eye", () => {
  it("sees all of a word and its rail, and knows where on them somebody points", () => {
    for (const size of [
      { width: 900, height: 400 },
      { width: 320, height: 500 },
    ])
      for (const wide of [40, 900]) {
        const { seenAt, placeAt, frame } = sightOf(size, wide, 210);
        for (const corner of [
          [0, 210],
          [wide, 210],
          [0, -50],
          [wide, -50],
        ] as Point[]) {
          const [x, y] = seenAt(corner);
          expect(Math.min(x, size.width - x, y, size.height - y)).toBeGreaterThan(0);
          placeAt([x, y]).forEach((v, k) => expect(v).toBeCloseTo(corner[k]));
          // The graphics card sees them in the same place.
          const across = frame.scale[0] * (corner[0] - frame.middle[0]);
          expect((size.width * (1 + across)) / 2).toBeCloseTo(x);
        }
      }
  });
});

describe("what is drawn", () => {
  const moment = (dx: number) => ({ looks: [{ piece: 0, front: lying(dx), apart: lying() }] });
  const passing = (along: number, all: number[]) => {
    const [last, from, to, after] = all.map(moment);
    return { last, from, to, after, along } as unknown as Passing;
  };
  const drawnAt = (now: Passing, easing: number | null = null, between = createBetween()) =>
    between.shapes(now, [mesh], easing)[0].at[0];

  it("goes from moment to moment without a corner", () => {
    const way = [0, 0, 6, 18, 18];
    const before = (s: number) => drawnAt(passing(s, way.slice(0, 4)));
    const after = (s: number) => drawnAt(passing(s, way.slice(1)));
    expect(before(0)).toBe(0);
    expect(before(1)).toBeCloseTo(6);
    expect(after(0)).toBe(6);
    const small = 1e-3;
    // As fast when it comes as when it goes, and that is halfway between the two.
    expect((6 - before(1 - small)) / small).toBeCloseTo(9, 1);
    expect((after(small) - 6) / small).toBeCloseTo(9, 1);
  });

  it("comes nearer to each new mould, and keeps where it was seen last", () => {
    const [between, found] = [createBetween(), passing(0, [20, 20, 20, 20])];
    const seen = [0.1, 0.1, 10].map((easing) => drawnAt(found, easing, between));
    expect(seen[0]).toBeCloseTo(20 * (1 - Math.exp(-0.7)), 4);
    expect(seen[1]).toBeCloseTo(20 * (1 - Math.exp(-1.4)), 4);
    expect(seen[2]).toBeCloseTo(20, 4);
    expect(between.drawn(0)![0]).toBe(seen[2]);
  });
});

describe("a hand on a letter", () => {
  it("knows the place under it, on the letter and beside it", () => {
    const at = under([10, 5], mesh, lying());
    expect([at.s, at.t, at.inside].map((v) => +v.toFixed(3))).toEqual([0.333, 0.167, 0.167]);
    expect(under([-10, 5], mesh, lying()).inside).toBeLessThan(0);
  });

  it("pulls it by the place that it took hold of, and no farther than an arm", () => {
    const canvas = canvasOf(600, 600);
    const forces: Pick<Forces, "grip"> = { grip: null };
    const look = { piece: 0, front: lying(5), apart: lying() };
    createHands(canvas, { casts: [{ mesh } as Cast], shown: { looks: [look] } }, forces, {
      ...{ able: () => true, placeAt: (at: Point) => at, drawn: () => undefined },
      ...{ changed() {}, led() {} },
    });
    point(canvas, "pointerdown", [200, 200]);
    expect(forces.grip).toBeNull();
    point(canvas, "pointerdown", [15, 10]);
    const [x, y] = forces.grip!.to;
    point(canvas, "pointermove", [45, 50]);
    expect(forces.grip!.to[0] - x).toBeCloseTo(30);
    expect(forces.grip!.to[1] - y).toBeCloseTo(40);
    point(canvas, "pointermove", [315, 410]);
    expect(forces.grip!.to[0] - x).toBeCloseTo(0.6 * 130);
    expect(forces.grip!.to[1] - y).toBeCloseTo(0.8 * 130);
    point(canvas, "pointerup", [315, 410]);
    expect(forces.grip).toBeNull();
  });
});
