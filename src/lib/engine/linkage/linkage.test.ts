import { describe, expect, it } from "vitest";
import { scattered, sets } from "../../components/labs/linkage/sets";
import type { Point } from "../ground/planar";
import { mulberry32 } from "../random";
import { AIR, build, HALF, PEN, PIN, STACKS, toBar } from "./build";
import { astray, cognates, easier, markOf, twin } from "./cognates";
import { Answers, atRandom, madeUp, round } from "./count";
import { bend, type Errand, Gathering, lead, machineIn, pack, starts, unpack } from "./find";
import { giveWay } from "./giveway";
import {
  BUILT,
  CLOSE,
  CRANK,
  judge,
  LONGEST,
  machineOf,
  ORDER,
  STAGES,
  WHOLE,
  within,
} from "./judge";
import { assembled, far, lengthsOf, type Machine, poseOf, run, threeOf } from "./machine";
import { WIDE } from "./numbers";
import { cornersOf, sheet, windowOf } from "./parts";
import { ALL, givenBy, POINTS, tracker } from "./points";
import file from "./known.answers?url&inline";
import { bestOf, createSearch, type SearchStatus } from "./search";
import { inOrder, visits } from "./verdict";

const known = unpack(
  Uint8Array.from(atob(file.split(",")[1]), (letter) => letter.charCodeAt(0)).buffer,
);
const names = Array.from({ length: ALL }, (_, i) => i);
const all: Errand = {
  names,
  slowly: false,
  by: null,
};

/** The first arm goes all the way round, and the plate carries the pen to one side of it. */
const crank: Machine = {
  pivots: [
    [0, 0],
    [80, 0],
  ],
  joints: [
    [20, 0],
    [60.5, 62.5],
  ],
  pen: [5, 70],
};
/** Neither arm of this one can. */
const rocker: Machine = {
  ...crank,
  joints: [
    [50, 30],
    [90, 70],
  ],
};

/** What the equations call this machine when its pen goes from its first place to these. */
function answerOf({ pivots: [a, b], joints: [c, d], pen }: Machine) {
  const from = ([x, y]: Point) => [x - pen[0], y - pen[1]];
  return Float64Array.from(
    [c, a, d, b].flatMap((place) => {
      const [x, y] = from(place);
      return [x, y, x, -y];
    }),
  );
}
const nineOf = (machine: Machine, size = 60): Point[] => {
  const { pen } = run(machine, size);
  const steps = pen.length / 2;
  return Array.from({ length: POINTS }, (_, k) => {
    const i = Math.floor((k * steps) / POINTS);
    return [pen[2 * i], pen[2 * i + 1]];
  });
};
const largest = (z: ArrayLike<number>) => Math.max(...Array.from(z, Math.abs));

describe("the equations", () => {
  it("are solved by a machine that goes through the points", () => {
    for (const machine of [crank, rocker]) {
      const z = answerOf(machine);
      const before = z.slice();
      expect(tracker.polish(z, givenBy(nineOf(machine)))).toBeLessThan(1e-9);
      expect(largest(z.map((v, i) => v - before[i]))).toBeLessThan(1e-7);
    }
  });

  it("are not solved by one that misses a point by a hundredth of a millimetre", () => {
    const points = nineOf(crank);
    points[4] = [points[4][0] + 0.01, points[4][1]];
    const z = answerOf(crank);
    const before = z.slice();
    tracker.polish(z, givenBy(points));
    expect(largest(z.map((v, i) => v - before[i]))).toBeGreaterThan(1e-3);
  });

  it("have all three machines of a path for an answer, and the same mark for each", () => {
    const [own, ...others] = cognates(answerOf(crank));
    const given = givenBy(nineOf(crank));
    for (const other of others) {
      expect(largest(other.map((v, i) => v - own[i]))).toBeGreaterThan(1);
      expect(tracker.polish(other.slice(), given)).toBeLessThan(1e-8);
      markOf(other).forEach((v, i) => expect(v).toBeCloseTo(markOf(own)[i], 6));
    }
    const least = Math.min(...[own, ...others].map(largest));
    for (const each of [own, ...others])
      expect(largest(easier(each))).toBeLessThan(least / 0.9 + 1e-9);
  });

  it("have the mirror of an answer for an answer where the points are real", () => {
    const start = starts(known, [3]);
    const given = givenBy(within(sets["A bean"]).unit);
    const [{ z }] = [...lead(known, given, { ...all, names: [3] })];
    expect(start.length).toBe(WIDE);
    expect(tracker.polish(twin(z!), given)).toBeLessThan(1e-8);
  });
});

describe("the count", () => {
  it("makes up a question together with its answer", () => {
    for (const seed of [1, 2, 3]) {
      const { given, answers } = madeUp(mulberry32(seed));
      const before = answers.slice();
      tracker.polish(answers, given);
      expect(largest(answers.map((v, i) => v - before[i]))).toBeLessThan(1e-8 * largest(before));
    }
  });

  it("finds more answers on every round at first", () => {
    const random = mulberry32(2);
    const { given, answers: first } = madeUp(random);
    const answers = new Answers();
    answers.put(first);
    const counts = [];
    for (let n = 0; n < 5; n++) {
      const way = [given, atRandom(random), atRandom(random)];
      for (const back of round(Float64Array.from(answers.list.flatMap((z) => [...z])), way))
        for (const z of back) answers.put(z);
      counts.push(answers.list.length);
    }
    expect(counts).toEqual([2, 4, 8, 16, 32]);
  });

  it("has nothing left to find from the answers that the page comes with", () => {
    const answers = new Answers();
    const each = starts(known, names);
    for (let i = 0; i < ALL; i++) {
      const z = each.slice(i * WIDE, (i + 1) * WIDE);
      expect(answers.put(z)).toEqual({ at: i, fresh: true });
    }
    const random = mulberry32(8);
    const some = each.slice(200 * WIDE, 320 * WIDE);
    const met = new Set<number>();
    for (const back of round(some, [known.given, atRandom(random), atRandom(random)]))
      for (const z of back) {
        const { at, fresh } = answers.put(z);
        expect(fresh).toBe(false);
        met.add(at);
      }
    // They have changed places, and no two of them have come to one.
    expect(met.size).toBeGreaterThan(114);
    expect([...met].filter((at) => at >= 200 && at < 320).length).toBeLessThan(40);
  });

  it("takes neither two arms that are one for a machine nor joints that are nowhere", () => {
    const z = answerOf(crank);
    expect(astray(z)).toBe(false);
    z.copyWithin(2 * 4, 0, 8);
    expect(astray(z)).toBe(true);
    const lost = answerOf(crank);
    for (const i of [2, 3, 10, 11]) lost[i] = 0;
    expect(astray(lost)).toBe(true);
    // Or as good as nought.
    lost[2] = 1e-14;
    expect(astray(lost)).toBe(true);
  });

  it("is kept in numbers of 32 bits", () => {
    const back = unpack(pack(known).buffer as ArrayBuffer);
    expect(back.given).toEqual(known.given);
    expect(back.answers).toEqual(known.answers);
  });
});

describe("what arrives", () => {
  const given = givenBy(within(sets["A step"]).unit);
  const arrivals = [...lead(known, given, { ...all, names: [0, 1, 2, 3] })];

  it("is missed where it is lost, and led once more", () => {
    const gathering = new Gathering(given, ALL);
    expect(gathering.next()?.names.length).toBe(ALL);
    for (const arrival of arrivals.slice(0, 3)) gathering.take(arrival);
    gathering.take({ from: 3, z: null });
    const again = gathering.next()!;
    expect([...Array.from(again.names), again.slowly]).toEqual([3, true]);
  });

  it("is led once more with whatever it ran into", () => {
    const gathering = new Gathering(given, ALL);
    gathering.next();
    for (const arrival of arrivals) gathering.take(arrival);
    gathering.take({ from: 4, z: arrivals[1].z });
    expect(gathering.count).toBe(4);
    expect(Array.from(gathering.next()!.names).sort()).toEqual([1, 4]);
  });
});

describe("a machine", () => {
  it("keeps the lengths of its parts all the way round, and comes back", () => {
    for (const machine of [crank, rocker]) {
      const turns = run(machine, 60);
      expect(turns.closed).toBe(true);
      const [whole] = threeOf(machine);
      const { left, right, plate } = lengthsOf(machine);
      const [c, d] = machine.joints;
      for (let i = 0; i < turns.first.length; i += 7) {
        const { joints, pen } = poseOf(whole, turns, i);
        expect(far(machine.pivots[0], joints[0])).toBeCloseTo(left, 9);
        expect(far(machine.pivots[1], joints[1])).toBeCloseTo(right, 9);
        expect(far(joints[0], joints[1])).toBeCloseTo(plate, 9);
        expect(far(joints[0], pen)).toBeCloseTo(far(c, machine.pen), 9);
        expect(far(joints[1], pen)).toBeCloseTo(far(d, machine.pen), 9);
        expect(pen[0]).toBeCloseTo(turns.pen[2 * i], 9);
      }
    }
  });

  it("has two others that draw the same path, as Roberts proved", () => {
    for (const machine of [crank, rocker]) {
      const turns = run(machine, 60);
      for (const three of threeOf(machine).slice(1)) {
        const sizes = lengthsOf(three.machine);
        for (let i = 0; i < turns.first.length; i += 11) {
          const { joints, pen } = poseOf(three, turns, i);
          expect(pen[0]).toBeCloseTo(turns.pen[2 * i], 8);
          expect(pen[1]).toBeCloseTo(turns.pen[2 * i + 1], 8);
          // Its own parts are rigid, too, though nothing but three angles says where they are.
          expect(far(joints[0], joints[1])).toBeCloseTo(sizes.plate, 8);
        }
      }
    }
  });

  it("is not led over to its other self where the two nearly meet", () => {
    // The shortest and the longest part are only 0.001 mm shorter together than the two others: with
    // the arm and the plate in one line, hardly a hair is left between the two ways to join them.
    const narrow: Machine = {
      pivots: [
        [13.208208785857465, -58.624078441937925],
        [-47.800831865138704, -90.05412645775746],
      ],
      joints: [
        [-13.18836920566082, -67.799392618507],
        [-49.79124896648023, -121.5427164771444],
      ],
      pen: [-64, -18],
    };
    const turns = run(narrow, 60);
    expect(turns.closed).toBe(true);
    const [whole] = threeOf(narrow);
    for (let i = 0; i < turns.first.length; i++) {
      const [c, d] = poseOf(whole, turns, i).joints;
      const [, b] = narrow.pivots;
      // The second arm never comes to lie on the other side of the plate.
      const side = (d[0] - c[0]) * (b[1] - d[1]) - (d[1] - c[1]) * (b[0] - d[0]);
      const [c0, d0] = narrow.joints;
      const first = (d0[0] - c0[0]) * (b[1] - d0[1]) - (d0[1] - c0[1]) * (b[0] - d0[0]);
      expect(side * first).toBeGreaterThan(0);
    }
    // One turn of the crank, and everything is where it was.
    const turned = [turns.first, turns.second].map((angle) =>
      Math.round(Math.abs(angle[angle.length - 1]) / (2 * Math.PI)),
    );
    expect(turned.toSorted()).toEqual([0, 1]);
  });

  it("can be put together in two ways, and each reaches points that the other does not", () => {
    const turns = run(crank, 60);
    const mirrored: Machine = {
      ...crank,
      // The end of the second arm on the other side of the line from the first to the second pivot.
      joints: [crank.joints[0], mirror(crank.joints[1], crank.joints[0], crank.pivots[1])],
    };
    const [c, d] = crank.joints;
    const turn =
      Math.atan2(mirrored.joints[1][1] - c[1], mirrored.joints[1][0] - c[0]) -
      Math.atan2(d[1] - c[1], d[0] - c[0]);
    const reach = far(c, crank.pen);
    const angle = Math.atan2(crank.pen[1] - c[1], crank.pen[0] - c[0]) + turn;
    const there: Point = [c[0] + reach * Math.cos(angle), c[1] + reach * Math.sin(angle)];
    expect(visits(crank, turns, [there], 60).at[0]).toEqual([]);
    const other = assembled(crank, there);
    for (const [name, size] of Object.entries(lengthsOf(crank)))
      expect(lengthsOf(other)[name as "left"]).toBeCloseTo(size, 9);
    expect(far(other.joints[1], other.pen)).toBeCloseTo(far(d, crank.pen), 9);
    expect(visits(other, run(other, 60), [there], 60).at[0].length).toBeGreaterThan(0);
  });
});

function mirror([x, y]: Point, [ax, ay]: Point, [bx, by]: Point): Point {
  const [ux, uy] = [bx - ax, by - ay];
  const share = ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy);
  return [2 * (ax + share * ux) - x, 2 * (ay + share * uy) - y];
}

describe("the order of the points", () => {
  const at = (...moments: number[][]) => ({ at: moments, off: [] });
  it("may begin anywhere and go either way", () => {
    expect(inOrder(at([0], [10], [20]), 100)).toBe(true);
    expect(inOrder(at([90], [95], [5]), 100)).toBe(true);
    expect(inOrder(at([50], [40], [30]), 100)).toBe(true);
  });
  it("is not kept by going round more than once", () => {
    expect(inOrder(at([0], [20], [10], [30]), 100)).toBe(false);
  });
  it("is kept if any passing of a crossing will do", () => {
    expect(inOrder(at([0], [20], [10, 25], [30]), 100)).toBe(true);
    expect(inOrder(at([0], [], [30]), 100)).toBe(false);
  });
});

describe("the stack of parts", () => {
  it("leaves as much room as it says, whichever way it is found out", () => {
    const random = mulberry32(6);
    const one = (): Point => [140 * random() - 70, 140 * random() - 70];
    const more = Array.from(
      { length: 20 },
      (): Machine => ({ pivots: [one(), one()], joints: [one(), one()], pen: one() }),
    );
    const met = new Set<string>();
    for (const machine of [crank, rocker, ...more])
      for (const three of threeOf(machine)) {
        const turns = run(machine, 60);
        const { floors, room } = build(three, turns);
        expect(STACKS).toContainEqual(floors);
        met.add(floors.join());
        // Every pin against every part whose floor it goes through, in space and in steps of its own.
        const [first, plate, second] = floors;
        let least = Infinity;
        for (let n = 0; n < 997; n++) {
          const pose = poseOf(three, turns, (n * (turns.first.length - 1)) / 997);
          const [a, b] = three.machine.pivots;
          const [c, d] = pose.joints;
          const bars = [
            { floor: first, sides: [[a, c]] },
            {
              floor: plate,
              sides: [
                [c, d],
                [d, pose.pen],
                [pose.pen, c],
              ],
            },
            { floor: second, sides: [[b, d]] },
          ];
          const pins = [
            { at: a, from: -1, to: first, thick: PIN },
            { at: b, from: -1, to: second, thick: PIN },
            { at: c, from: Math.min(first, plate), to: Math.max(first, plate), thick: PIN },
            { at: d, from: Math.min(second, plate), to: Math.max(second, plate), thick: PIN },
            { at: pose.pen, from: -1, to: plate, thick: PEN },
          ];
          for (const pin of pins)
            for (const { floor, sides } of bars)
              if (floor > pin.from && floor < pin.to)
                for (const [p, q] of sides as [Point, Point][])
                  least = Math.min(least, toBar(pin.at, p, q) - HALF - pin.thick);
          for (const pivot of [a, b]) least = Math.min(least, far(pivot, pose.pen) - PIN - PEN);
        }
        expect(Math.abs(least - room)).toBeLessThan(1);
      }
  });

  it("is drawn for a workshop with every hole where the machine has its pin", () => {
    const { floors } = build(threeOf(crank)[0], run(crank, 60));
    const points = nineOf(crank);
    const drawing = sheet(crank, floors, points);
    const parts = [...drawing.matchAll(/<g><title>([^<]+)<\/title>.*?<\/g><text/g)];
    expect(parts.map(([, title]) => title)).toEqual(["Base", "First arm", "Plate", "Second arm"]);
    const holes = parts.map(([part]) =>
      [...part.matchAll(/cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)].map(
        ([, x, y]): Point => [Number(x), -Number(y)],
      ),
    );
    const { left, right, plate, ground } = lengthsOf(crank);
    expect(holes[0]).toHaveLength(2 + POINTS);
    expect(far(holes[0][0], holes[0][1])).toBeCloseTo(ground, 2);
    points.forEach((point, i) => expect(far(holes[0][2 + i], point)).toBeLessThan(0.001));
    expect(far(holes[1][0], holes[1][1])).toBeCloseTo(left, 2);
    expect(far(holes[2][0], holes[2][1])).toBeCloseTo(plate, 2);
    expect(far(holes[2][0], holes[2][2])).toBeCloseTo(far(crank.joints[0], crank.pen), 2);
    expect(far(holes[3][0], holes[3][1])).toBeCloseTo(right, 2);
  });

  it("leaves a window in a plate that is as far from its corners' lines as half a bar", () => {
    const corners = cornersOf(crank);
    const window = windowOf(corners);
    expect(window).toHaveLength(3);
    for (const place of window) {
      const sides = corners.map((corner, i) => toBar(place, corner, corners[(i + 1) % 3]));
      expect(Math.min(...sides)).toBeCloseTo(HALF, 6);
    }
    expect(
      windowOf([
        [0, 0],
        [50, 0],
        [25, 5],
      ]),
    ).toEqual([]);
  });
});

describe("the search", () => {
  /** On this thread, since there are no workers here. */
  const search = (points: readonly Point[]) =>
    new Promise<{ last: SearchStatus; search: ReturnType<typeof createSearch> }>((done) => {
      const one = createSearch(
        () => {
          throw new Error("no workers here");
        },
        async () => known,
        {
          status: (last) => {
            if (last.phase === "ready") setTimeout(() => done({ last, search: one }));
          },
          found: () => {},
        },
      );
      one.find(points);
    });

  // How many can exist, and how many of those can be built, is a fact about the points, and not about
  // the way they are found. The browser tests look at the other two sets.
  it.each([
    ["A step", 84, 3],
    ["An eight", 58, 1],
    ["A heart", 42, 1],
  ])("finds all 1,442 for %s", { timeout: 120_000 }, async (name, exist, built) => {
    const { last, search: one } = await search(sets[name]);
    expect(last.arrived).toBe(ALL);
    expect(last.counts).toHaveLength(STAGES);
    expect(last.counts[0]).toBe(one.found.length);
    for (let i = 1; i < STAGES; i++) expect(last.counts[i]).toBeLessThanOrEqual(last.counts[i - 1]);
    for (const { stage, off, forms } of one.found) {
      // Whatever is said to meet the points does so to a millionth of a millimetre.
      if (stage >= WHOLE) expect(off).toBeLessThan(1e-6);
      const turns = forms.some(({ kind }) => kind !== "rockers");
      if (stage >= CRANK) expect(turns).toBe(true);
      if (stage === ORDER) expect(turns).toBe(false);
    }
    expect([last.counts[0], last.counts[BUILT]]).toEqual([exist, built]);
    const [best] = one.found;
    const form = best.forms[bestOf(best)];
    expect(form.kind).not.toBe("rockers");
    expect(form.room).toBeGreaterThanOrEqual(AIR);
    expect(form.longest).toBeLessThanOrEqual(LONGEST);
  });

  it("takes a machine along when a point is moved, and back again", () => {
    const from = sets["A bean"];
    const { unit, size } = within(from);
    const machines = [
      ...lead(known, givenBy(unit), { ...all, names: names.slice(0, 300) }),
    ].flatMap(({ z }) => (z && machineIn(z)) ?? []);
    expect(machines.length).toBeGreaterThan(5);
    const to = unit.map(([x, y], i): Point => (i === 4 ? [x + 0.02, y - 0.01] : [x, y]));
    let moved = 0;
    for (const z of machines) {
      const there = bend(z, givenBy(unit), givenBy(to));
      if (!there) continue;
      moved += 1;
      const points = to.map(([x, y]): Point => [x * size, y * size]);
      const family = judge(machineOf(there, points, size), points, size);
      if (family.stage >= WHOLE) expect(family.off).toBeLessThan(1e-6);
      const back = bend(there, givenBy(to), givenBy(unit))!;
      markOf(back).forEach((v, i) =>
        expect(Math.abs(v - markOf(z)[i])).toBeLessThan(1e-6 * (1 + Math.abs(v))),
      );
    }
    expect(moved).toBeGreaterThan(machines.length / 2);
  });
});

describe("points that give way", () => {
  it("move a little, onto the path of a machine that a motor can drive", () => {
    const points = sets["A drop"];
    const { size } = within(points);
    let best = null;
    for (best of giveWay(points, size, 400, mulberry32(9)));
    expect(best!.moved).toBeLessThan(0.5);
    expect(Math.max(...best!.points.map((p, i) => far(p, points[i])))).toBeCloseTo(best!.moved, 9);
    const family = judge(best!.machine, best!.points, size);
    expect(family.stage).toBe(BUILT);
    expect(family.off).toBeLessThan(1e-9);
  });

  it("stay where they are if nothing with a crank comes near them", () => {
    const points = scattered(mulberry32(1));
    let best = null;
    for (best of giveWay(points, within(points).size, 200, mulberry32(9)));
    expect(best).toBeNull();
  });
});

describe("points by lot", () => {
  it("keep away from each other and from the edge", () => {
    for (let seed = 1; seed < 40; seed++) {
      const points = scattered(mulberry32(seed));
      expect(points).toHaveLength(POINTS);
      points.forEach((p, i) => {
        expect(Math.abs(p[0])).toBeLessThanOrEqual(80);
        expect(Math.abs(p[1])).toBeLessThanOrEqual(50);
        for (const q of points.slice(0, i)) expect(far(p, q)).toBeGreaterThan(CLOSE);
      });
    }
  });
});
