import { describe, expect, it } from "vitest";
import { scattered, sets } from "../../components/labs/linkage/sets";
import type { Point } from "../ground/planar";
import { mulberry32 } from "../random";
import { AIR, build, HALF, nearest, PEN, PIN, STACKS, toBar } from "./build";
import { astray, cognates, easier, markOf, twin } from "./cognates";
import { all as inOne, Answers, atRandom, Counting, madeUp, round } from "./count";
import { bend, type Errand, Gathering, lead, machineIn, pack, starts, unpack } from "./find";
import { byLot, type Given, giveWay } from "./giveway";
import {
  answerOf,
  BUILT,
  CLOSE,
  EDGE,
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
import { plainWay } from "./plain";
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
      const z = answerOf(machine, 1);
      const before = z.slice();
      expect(tracker.polish(z, givenBy(nineOf(machine)))).toBeLessThan(1e-9);
      expect(largest(z.map((v, i) => v - before[i]))).toBeLessThan(1e-7);
    }
  });

  it("are not solved by one that misses a point by a hundredth of a millimetre", () => {
    const points = nineOf(crank);
    points[4] = [points[4][0] + 0.01, points[4][1]];
    const z = answerOf(crank, 1);
    const before = z.slice();
    tracker.polish(z, givenBy(points));
    expect(largest(z.map((v, i) => v - before[i]))).toBeGreaterThan(1e-3);
  });

  it("have all three machines of a path for an answer, and the same mark for each", () => {
    const [own, ...others] = cognates(answerOf(crank, 1));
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
    const counting = new Counting(mulberry32(2));
    const { answers } = counting;
    for (let n = 0; n < 5; n++) {
      const sent = answers.list.length;
      for (const back of round(inOne(answers.list), counting.way()))
        for (const { from, z } of back) {
          expect(from).toBeLessThan(sent);
          expect(tracker.polish(z.slice(), counting.given)).toBeLessThan(1e-9);
          answers.put(z);
        }
      counting.close();
    }
    expect(counting.known).toEqual([1, 2, 4, 8, 16, 32]);
    expect(counting.over).toBe(false);
  });

  it("is over when four rounds in a row have brought nothing, and not before", () => {
    const counting = new Counting(mulberry32(3));
    for (let n = 0; n < 3; n++) counting.close();
    expect(counting.over).toBe(false);
    const [back] = [...round(inOne(counting.answers.list), counting.way())];
    expect(counting.answers.put(back[0].z).fresh).toBe(true);
    counting.close();
    for (let n = 0; n < 3; n++) counting.close();
    expect(counting.over).toBe(false);
    counting.close();
    expect(counting.over).toBe(true);
    // What goes on from there is what was found, in the order in which it was found.
    const { given, answers } = counting.start;
    expect(given).toBe(counting.given);
    expect(answers).toEqual(Float32Array.from(inOne(counting.answers.list)));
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
      for (const { z } of back) {
        const { at, fresh } = answers.put(z);
        expect(fresh).toBe(false);
        met.add(at);
      }
    // They have changed places, and no two of them have come to one.
    expect(met.size).toBeGreaterThan(114);
    expect([...met].filter((at) => at >= 200 && at < 320).length).toBeLessThan(40);
  });

  it("takes neither two arms that are one for a machine nor joints that are nowhere", () => {
    const z = answerOf(crank, 1);
    expect(astray(z)).toBe(false);
    z.copyWithin(2 * 4, 0, 8);
    expect(astray(z)).toBe(true);
    const lost = answerOf(crank, 1);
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

  it("goes the same way with long steps as with short ones", () => {
    // Long steps lead over to the other self here, if the line may bend as much as it likes.
    const sharp: Machine = {
      pivots: [
        [8.009055094432092, -7.735867615237275],
        [-30.091762450844435, -212.59102504358236],
      ],
      joints: [
        [25.607985421030225, -18.217807895613717],
        [31.027732203769126, -5.976832286165564],
      ],
      pen: [24.5, 22],
    };
    const [long, short] = [0.012, 0.002].map((stride) => {
      const { pen, closed } = run(sharp, 54.5, stride);
      expect(closed).toBe(true);
      let sum = 0;
      for (let i = 0; i < pen.length; i += 2) {
        const [x, y] = [pen[(i + 2) % pen.length], pen[(i + 3) % pen.length]];
        sum += Math.hypot(x - pen[i], y - pen[i + 1]);
      }
      return sum;
    });
    expect(Math.abs(long / short - 1)).toBeLessThan(0.01);
  });

  it("is not back before it has gone anywhere, however short its first steps are", () => {
    // Almost a parallelogram, and it begins where its bars are almost in one line.
    const flat: Machine = {
      pivots: [
        [33.95806205012243, 52.28556206222447],
        [5.916456748805849, -0.9482645895372137],
      ],
      joints: [
        [7.317227143411953, -1.8778275354580387],
        [-1.7370180999567504, -17.39067932552493],
      ],
      pen: [1, 27],
    };
    const { pen, closed } = run(flat, 48.25);
    expect(closed).toBe(true);
    const across = Array.from({ length: pen.length / 2 }, (_, i) => pen[2 * i]);
    expect(Math.max(...across) - Math.min(...across)).toBeGreaterThan(60);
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

describe("a point on the path", () => {
  it("is met at the very corner between two steps as well", () => {
    // Seen from the outside of a bend, the corner is nearer than anything on the two lines beside it.
    const points: Point[] = [
      [55, 4],
      [23.5, 19],
      [-19, 28.5],
      [-52.5, 19],
      [-61.5, -5],
      [-41.5, -25],
      [-2.5, -27],
      [39, -12.5],
      [60.5, -1],
    ];
    const machine: Machine = {
      pivots: [
        [179.8190147457862, 9.969621825509904],
        [1.789496451218902, -0.20661248672380683],
      ],
      joints: [
        [7.729530106600848, 49.1359217849993],
        [42.10960728262863, 18.373669944623508],
      ],
      pen: [55, 4],
    };
    const { at, off } = visits(machine, run(machine, 61), points, 61);
    expect(at.map((moments) => moments.length)).toEqual(points.map(() => 1));
    expect(Math.max(...off)).toBeLessThan(1e-6);
  });

  it("is met where the run ends and begins again", () => {
    // Far away and very long: the last digit decides whether the first line is nearest, or the last.
    const long: Machine = {
      pivots: [
        [667.5789454059405, 405.03699568097323],
        [-1519.4453687195282, 1421.2861538295444],
      ],
      joints: [
        [609.4280212001175, 416.66901063508004],
        [-1576.1195190291867, 1447.9506960602737],
      ],
      pen: [-62.9, 13.97],
    };
    const turns = run(long, 63.325);
    expect(turns.closed).toBe(true);
    expect(visits(long, turns, [long.pen], 63.325).at[0].length).toBeGreaterThan(0);
    // Half way through the last step, the arms have come half of it nearer to their beginning.
    const [whole] = threeOf(crank);
    const round = run(crank, 60);
    const end = round.first.length - 1;
    const [before, half, after] = [end, end + 0.5, end + 1].map(
      (at) => poseOf(whole, round, at).pen,
    );
    expect(far(after, crank.pen)).toBeLessThan(1e-9);
    expect(far(half, before)).toBeCloseTo(far(half, after), 2);
  });

  it("is met wherever the pen has been", () => {
    const turns = run(crank, 60);
    const steps = turns.pen.length / 2;
    for (let i = 0; i < steps; i += 3) {
      const point: Point = [turns.pen[2 * i], turns.pen[2 * i + 1]];
      const { at, off } = visits(crank, turns, [point], 60);
      expect(off[0]).toBeLessThan(1e-9);
      // At that step, or at the end of the run where that is its beginning.
      expect(at[0].some((moment) => Math.abs(moment - i) % steps < 0.01)).toBe(true);
    }
  });
});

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
  it("knows how near a turning pin comes to a bar, also between two looks", () => {
    const random = mulberry32(8);
    const one = (): Point => [80 * random() - 40, 80 * random() - 40];
    for (let n = 0; n < 300; n++) {
      const [pin, from, to] = [one(), one(), one()];
      const first = 4 * Math.PI * random() - 2 * Math.PI;
      const last = first + 2 * Math.PI * random() ** 2;
      let least = Infinity;
      const LOOKS = 2000;
      for (let k = 0; k <= LOOKS; k++) {
        const angle = first + ((last - first) * k) / LOOKS;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        const at: Point = [c * pin[0] - s * pin[1], s * pin[0] + c * pin[1]];
        least = Math.min(least, toBar(at, from, to));
      }
      const said = nearest(pin, [from, to], [first, last]);
      // Never farther than it was seen, and no nearer than it can get from one look to the next.
      expect(said).toBeLessThan(least + 1e-9);
      expect(said).toBeGreaterThan(least - (60 * 2 * Math.PI) / LOOKS);
    }
  });

  it("leaves as much room as it says, whichever way it is found out", () => {
    const random = mulberry32(6);
    const one = (): Point => [140 * random() - 70, 140 * random() - 70];
    const more = Array.from(
      { length: 20 },
      (): Machine => ({ pivots: [one(), one()], joints: [one(), one()], pen: one() }),
    );
    const met = new Set<string>();
    for (const machine of [crank, rocker, ...more]) {
      const turns = run(machine, 60);
      // Ten steps for every one that the answer comes from: something can be over between two of those.
      const closely = run(machine, 60, 0.0012);
      for (const three of threeOf(machine)) {
        const { floors, room } = build(three, turns);
        expect(STACKS).toContainEqual(floors);
        met.add(floors.join());
        // Every pin against every part whose floor it goes through, in space.
        const [first, plate, second] = floors;
        let least = Infinity;
        for (let at = 0; at < closely.first.length; at++) {
          const pose = poseOf(three, closely, at);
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
        // It promises no more than there is, and not much less.
        expect(room).toBeLessThan(least + 1e-9);
        expect(least - room).toBeLessThan(0.1);
      }
    }
    // Every way to stack them is the best for some machine.
    expect(met.size).toBe(STACKS.length);
  });

  it("is drawn for a workshop with every hole where the machine has its pin", () => {
    const points = nineOf(crank);
    const [form] = judge(crank, points, 60).forms;
    const drawing = sheet(crank, form, points);
    expect(drawing).not.toContain("motor");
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

  it("says on the sheet why a machine will not do", () => {
    const points = nineOf(rocker);
    const [form] = judge(rocker, points, 60).forms;
    const drawing = (change: object) => sheet(rocker, { ...form, room: 5, ...change }, points);
    expect(drawing({})).toContain("no motor can drive it");
    expect(drawing({})).not.toContain("run into each other");
    expect(drawing({ room: -0.1 })).toContain("run into each other");
    expect(drawing({ room: AIR / 2 })).toContain(
      `as near to each other as ${(AIR / 2).toFixed(2)}`,
    );
    expect(drawing({ room: AIR })).not.toContain("each other");
    expect(drawing({ longest: LONGEST + 1 })).toContain(`over ${LONGEST} long`);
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
    // Nor one that would be no more than a slit.
    expect(
      windowOf([
        [0, 0],
        [60, 0],
        [30, 11],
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
  ])("finds all 1,442 for %s", { timeout: 600_000 }, async (name, exist, built) => {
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
    // From one end to the other, and not from hole to hole.
    const between = Object.values(lengthsOf(crank));
    const [whole] = judge(crank, nineOf(crank), 60).forms;
    expect(whole.longest).toBeGreaterThanOrEqual(Math.max(...between) + 2 * HALF);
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
  const last = (points: readonly Point[], starts: number) => {
    let best: Given | null = null;
    let nearest = Infinity;
    for (const news of giveWay(points, within(points).size, starts, mulberry32(9))) {
      // What is said on the way only ever gets better.
      if (news.best) expect(news.best.moved).toBeLessThanOrEqual(nearest);
      nearest = news.best?.moved ?? Infinity;
      ({ best } = news);
    }
    return best;
  };

  it("move a little, onto the path of a machine that can be built", () => {
    const points = sets["A drop"];
    const best = last(points, 400)!;
    expect(best.moved).toBeLessThan(0.5);
    expect(Math.max(...best.points.map((p, i) => far(p, points[i])))).toBeCloseTo(best.moved, 9);
    const family = judge(best.machine, best.points, within(points).size);
    expect(family.stage).toBe(BUILT);
    expect(family.off).toBeLessThan(1e-9);
  });

  it("stay on the paper, where somebody can take them in hand", () => {
    // Close to the edge all the way round. Of the second nine, one would have to leave it.
    for (const [seed, some] of [
      [7, true],
      [3, false],
    ] as const) {
      const random = mulberry32(seed);
      const points = Array.from({ length: POINTS }, (_, i): Point => {
        const angle = (2 * Math.PI * (i + 0.5 * random())) / POINTS;
        return [Math.round(112 * Math.cos(angle)), Math.round(72 * Math.sin(angle))];
      });
      const best = last(points, 600);
      expect(!!best).toBe(some);
      for (const point of best?.points ?? [])
        point.forEach((v, k) => expect(Math.abs(v)).toBeLessThan(EDGE[k]));
    }
  });

  it("stay where they are if they would have to go too far", () => {
    // To and fro: no path with a crank goes like that.
    const points = Array.from(
      { length: POINTS },
      (_, i): Point => [(i % 2 ? -70 : 70) + i, (i % 3) * 30 - 30 + i],
    );
    expect(last(points, 200)).toBeNull();
  });
});

describe("the plain way", () => {
  it("comes to machines that the search has found, and to no others", () => {
    const { unit } = within(sets["A heart"]);
    const given = givenBy(unit);
    const gathering = new Gathering(given, ALL);
    const found = new Answers();
    for (let errand = gathering.next(); errand; errand = gathering.next())
      for (const arrival of lead(known, given, errand)) {
        const z = gathering.take(arrival);
        if (z) found.put(z);
      }
    expect(found.list).toHaveLength(42);
    const met = new Set<number>();
    let hits = 0;
    let last = 0;
    for (const { tries, machines } of plainWay(given, 3000, mulberry32(5))) {
      expect(tries).toBeGreaterThan(last);
      last = tries;
      for (const z of machines) {
        // Some lie close to another one, and there the last digits are not worth much.
        expect(tracker.polish(z.slice(), given)).toBeLessThan(1e-7);
        met.add(found.find(markOf(z)));
      }
      hits += machines.length;
    }
    expect(last).toBe(3000);
    // 159 of these starts come to something, and without the brake no more than 81.
    expect(hits).toBeGreaterThan(120);
    expect(met).not.toContain(-1);
    // Most of them, and not all.
    expect(met.size).toBeGreaterThan(21);
    expect(met.size).toBeLessThan(42);
  });
});

describe("points by lot", () => {
  it("lie on the path of a machine that can be built, in their order", () => {
    const seen = new Set<string>();
    // 43 is one that could not be built any more when its points were rounded.
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 43]) {
      const { points, machine } = byLot(mulberry32(seed));
      expect(points).toHaveLength(POINTS);
      seen.add(points.join());
      const { size } = within(points);
      const { stage, off } = judge(machine, points, size);
      expect(stage).toBe(BUILT);
      expect(off).toBeLessThan(1e-9);
      points.forEach((p, i) => {
        // As an address can hold them.
        for (const v of p) expect(Math.round(100 * v) / 100).toBe(v);
        expect(Math.abs(p[0])).toBeLessThanOrEqual(108);
        expect(Math.abs(p[1])).toBeLessThanOrEqual(68);
        for (const q of points.slice(0, i)) expect(far(p, q)).toBeGreaterThan(CLOSE);
      });
    }
    expect(seen.size).toBe(12);
  });

  it("lead the search back to the machine that they came from", { timeout: 600_000 }, () => {
    const { points, machine } = byLot(mulberry32(4));
    const { unit, size } = within(points);
    const given = givenBy(unit);
    const gathering = new Gathering(given, ALL);
    let nearest = Infinity;
    for (const arrival of lead(known, given, gathering.next()!)) {
      const z = gathering.take(arrival);
      if (!z) continue;
      const turns = run(machineOf(z, points, size), size);
      for (const { machine: one } of threeOf(machineOf(z, points, size)))
        for (const pivots of [one.pivots, one.pivots.toReversed()])
          nearest = Math.min(
            nearest,
            Math.max(...pivots.map((pivot, i) => far(pivot, machine.pivots[i]))),
          );
      expect(turns.pen.length).toBeGreaterThan(10);
    }
    expect(nearest).toBeLessThan(1e-8);
  });

  it("keep away from each other and from the edge where no machine is behind them", () => {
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
