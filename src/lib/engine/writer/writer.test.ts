import { describe, expect, it } from "vitest";
import { finish } from "../../../unit";
import type { Point } from "../ground/planar";
import { mulberry32 } from "../random";
import type { Line } from "./lines";
import { armFor, jointAt, machineOf, penFor, restOf, rollerAt, SIDES } from "./linkage";
import { build, unplaced, wholeOf, type Works } from "./machine";
import { strips } from "./model";
import { STEEP } from "./pace";
import { arm, BRACKET, PIN, plates, SHAFT, sheet } from "./parts";
import { fromAny, inked, T } from "./sketch";
import { misses, pushed, run, sawn, writtenBy } from "./turn";
import { machinist, type WriterNews } from "./work";

describe("the linkage", () => {
  it("goes back from the pen to the arms, and forwards to the same place", () => {
    for (const radius of [25, 45, 80]) {
      const machine = machineOf(radius);
      const [x, y] = restOf(machine);
      expect(x).toBeCloseTo(0, 9);
      for (const pen of [
        [-42, -20],
        [42, -20],
        [42, 10],
        [-42, 10],
        [0, 0],
      ].map(([u, v]): Point => [x + u, y + v])) {
        const [left, right] = SIDES.map((hand) => armFor(machine, hand, pen)!);
        const back = penFor(machine, left, right);
        expect(Math.hypot(back[0] - pen[0], back[1] - pen[1])).toBeLessThan(1e-9);
        SIDES.forEach((hand, k) => {
          const joint = jointAt(machine, hand, [left, right][k]);
          expect(Math.hypot(joint[0] - pen[0], joint[1] - pen[1])).toBeCloseTo(machine.rod, 9);
        });
      }
    }
  });
});

it("keeps its pen in one piece, even with arms that would tear it apart", () => {
  const machine = machineOf(40);
  // Little by little: where the rods are stretched out, the pen does not jump.
  let before = penFor(machine, 0, 0);
  for (let turn = 0; turn > -2; turn -= 0.01) {
    const pen = penFor(machine, turn, turn);
    expect(pen.every(Number.isFinite)).toBe(true);
    expect(Math.hypot(pen[0] - before[0], pen[1] - before[1])).toBeLessThan(20);
    before = pen;
  }
  const [a, b] = [jointAt(machine, -1, -1.2), jointAt(machine, 1, -1.2)];
  expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(2 * machine.rod);
});

describe("the machine", () => {
  const word: Line[] = [
    // An N, with two sharp corners.
    [
      [0, 20],
      [0, 0],
      [14, 20],
      [14, 0],
    ],
    // And an arc.
    Array.from(
      { length: 60 },
      (_, i): Point => [32 + 9 * Math.cos(0.1 * i), 10 + 9 * Math.sin(0.1 * i)],
    ),
  ];
  const made = finish(build(word)) as Works;
  const turn = finish(run(made.machine, made.cams, 3600));

  it("writes the word in one turn, to a twentieth of a millimetre", () => {
    expect(made).not.toBeNull();
    expect(misses(made.way, turn)).toBeLessThan(0.05);
    // Down twice, once for each line.
    const lifts = turn.down.filter((on, i) => on && !turn.down[(i + 3599) % 3600]).length;
    expect(lifts).toBe(2);
  });

  it("stands still where a line turns back on itself, and gets all the way there", () => {
    // An x and a y that go over a part of themselves twice, and an A in one line.
    const back: Line[] = [
      [
        [0, 0],
        [12, 14],
        [6, 7],
        [20, 0],
      ],
      [
        [30, 0],
        [30, 20],
        [30, 8],
        [42, 3],
        [30, 8],
      ],
      [
        [50, 20],
        [57, 0],
        [64, 20],
        [60.5, 10],
        [53.5, 10],
      ],
    ];
    const { machine, cams, way } = finish(build(back))!;
    expect(misses(way, finish(run(machine, cams, 3600)))).toBeLessThan(0.05);
  });

  it("pushes no arm at more than 32 degrees from the way it goes, and no smaller cams do", () => {
    const { machine } = made;
    let most = 0;
    SIDES.forEach((hand, k) => {
      const arms = turn.arms[k];
      const steps = arms.length;
      /** The roller as the cam sees it, which has turned. */
      const seen = (i: number): Point => {
        const [x, y] = rollerAt(machine, hand, arms[(i + steps) % steps]);
        const crank = (2 * Math.PI * i) / steps;
        return [
          x * Math.cos(crank) + y * Math.sin(crank),
          y * Math.cos(crank) - x * Math.sin(crank),
        ];
      };
      for (let i = 0; i < steps; i += 5) {
        // Across the path of the roller stands the push, which has to turn back with the cam.
        const [[ax, ay], [bx, by]] = [seen(i - 3), seen(i + 3)];
        const crank = (2 * Math.PI * i) / steps;
        const push = Math.atan2(by - ay, bx - ax) - Math.PI / 2 + crank;
        const [p, q] = [arms[i] - 1e-4, arms[i] + 1e-4].map((t) => rollerAt(machine, hand, t));
        const off = push - Math.atan2(q[1] - p[1], q[0] - p[0]);
        most = Math.max(most, Math.abs(Math.asin(Math.sin(off))));
      }
    });
    expect(most).toBeLessThan(STEEP + 0.01);
    expect(most).toBeGreaterThan(STEEP - 0.05);
    expect(wholeOf(made.way)).toBeLessThanOrEqual(2 * Math.PI);
    expect(wholeOf(made.way)).toBeGreaterThan(2 * Math.PI * 0.99);
  });

  it("is only as good as its cams: every roller stands on the edge, not in it", () => {
    const { machine, cams } = made;
    for (const crank of [0.3, 1.7, 4.4])
      SIDES.forEach((hand, k) => {
        const roller = rollerAt(machine, hand, pushed(machine, hand, cams[k], crank));
        let least = Infinity;
        cams[k].forEach((far, tooth) => {
          const angle = (2 * Math.PI * tooth) / cams[k].length + crank;
          least = Math.min(
            least,
            Math.hypot(far * Math.cos(angle) - roller[0], far * Math.sin(angle) - roller[1]),
          );
        });
        expect(least).toBeCloseTo(machine.roller, 6);
      });
  });

  it("writes worse with a worse saw", () => {
    const off = (much: number) =>
      misses(made.way, finish(run(made.machine, sawn(made.cams, much, mulberry32(3)), 1800)));
    const [little, much] = [off(0.05), off(0.2)];
    // No cam is more off than it says, and none much less.
    sawn(made.cams, 0.2, mulberry32(3)).forEach((cam, k) => {
      const most = cam.reduce((a, far, i) => Math.max(a, Math.abs(far - made.cams[k][i])), 0);
      expect(most).toBeCloseTo(0.2, 9);
    });
    expect(little).toBeGreaterThan(0.05);
    expect(little).toBeLessThan(0.5);
    expect(much).toBeGreaterThan(2 * little);
  });

  it("notices when the pen leaves something out, or writes too much", () => {
    const short = { ...turn, down: turn.down.slice() };
    const first = short.down.indexOf(1);
    short.down.fill(0, first, first + 150);
    expect(misses(made.way, short)).toBeGreaterThan(1);
    const long = { ...turn, down: turn.down.slice().fill(1) };
    expect(misses(made.way, long)).toBeGreaterThan(1);
  });

  it("can turn: no cam meets a post, not even with a lot to write", () => {
    const zigzag = (x: number): Line => [0, 1, 2, 3, 4].map((i) => [x + 2 * i, i % 2 ? 0 : 20]);
    const { machine, cams } = finish(build([0, 12, 24, 36, 48, 60, 72].map(zigzag)))!;
    const parts = plates(machine, cams);
    const reach = (cam: number) => cams[cam].reduce((a, b) => Math.max(a, b));
    // A post right under the right arm would be in the way, which is why it hangs.
    expect(Math.hypot(machine.side, machine.up) - PIN).toBeLessThan(Math.max(reach(0), reach(1)));
    // The left post ends below the cams of the arms, and the bracket of the right arm is above.
    expect(parts.leftArm.high).toBeLessThan(parts.left.low);
    expect(parts.rightArm.low).toBeGreaterThan(parts.right.high);
    expect(parts.bracket.high).toBeLessThan(parts.handle.low);
    const posts: [Point, number[]][] = [
      [[machine.side, machine.up], [2]],
      [
        [machine.side + BRACKET, machine.up],
        [0, 1, 2],
      ],
    ];
    for (const [at, met] of posts)
      for (const cam of met) expect(Math.hypot(...at) - PIN - reach(cam)).toBeGreaterThan(1);
  });

  it("goes on a sheet with every hole where a pin has to be", () => {
    const parts = plates(made.machine, made.cams);
    // The pins of a cam lie in it, clear of the shaft, and only one way up.
    for (const name of ["left", "right", "lift"] as const) {
      const [, [a], [b]] = parts[name].holes;
      expect(parts[name].holes[1]).toEqual(parts.left.holes[1]);
      expect(Math.hypot(...a)).toBeGreaterThan(SHAFT + PIN);
      const least = Math.min(...parts[name].points.map((point) => Math.hypot(...point)));
      expect(Math.hypot(...b) + PIN).toBeLessThan(least);
      expect(Math.abs(a[0] * b[0] + a[1] * b[1])).toBeLessThan(0.95 * Math.hypot(...a) ** 2);
    }
    const svg = sheet(made.machine, made.cams, "N<c>");
    expect(svg.match(/<path /g)).toHaveLength(Object.keys(parts).length + 3);
    const holes = Object.values(parts).reduce((sum, part) => sum + part.holes.length, 3);
    expect(svg.match(/<circle /g)).toHaveLength(holes);
    expect(svg).toContain("writes N&#60;c&#62;");
    expect(svg).not.toMatch(/NaN|Infinity/);
  });

  it("has arms that are as wide everywhere", () => {
    const [a, pivot, b]: Point[] = [
      [0, -30],
      [0, 0],
      [35, 80],
    ];
    for (const point of arm(a, pivot, b)) {
      const to = ([ax, ay]: Point, [bx, by]: Point) => {
        const [dx, dy] = [bx - ax, by - ay];
        const part = Math.min(
          1,
          Math.max(0, ((point[0] - ax) * dx + (point[1] - ay) * dy) / (dx * dx + dy * dy)),
        );
        return Math.hypot(point[0] - ax - part * dx, point[1] - ay - part * dy);
      };
      expect(Math.min(to(a, pivot), to(pivot, b))).toBeCloseTo(4, 1);
    }
  });
});

describe("the worker", () => {
  const inkOf = (lines: Line[]) => ({ ink: inked(100, 100, lines), width: 100, height: 100 });
  const all = (job: Parameters<typeof machinist>[0]) =>
    [...machinist(job)].filter((news): news is WriterNews => news !== null);
  const one = <Type extends WriterNews["type"]>(news: WriterNews[], type: Type) =>
    news.find((one) => one.type === type) as Extract<WriterNews, { type: Type }>;

  it("makes the machine from ink, and cuts it again with another saw", () => {
    const news = all({ type: "make", ...inkOf(T), thick: 8, off: 0 });
    const { works, task, facts } = one(news, "made");
    expect(facts.strokes).toBe(1);
    expect(facts.pen).toBeCloseTo(task.scale * 8, 0);
    const { result } = one(news, "judged");
    expect(result.plan).toBeLessThan(0.05);
    // The word itself was drawn with a round pen, so nothing of it has to stay bare.
    expect(result.bare).toBeLessThan(0.02);
    expect(result.over).toBeLessThan(0.03);
    expect(result.usual).toBeLessThan(0.02);
    const again = all({ type: "turn", works, task, off: 0.3 });
    expect(one(again, "judged").result.plan).toBeGreaterThan(0.1);
    expect(one(again, "judged").result.bare).toBeGreaterThan(result.bare);
    expect(one(again, "turned").cams[0]).not.toEqual(works.cams[0]);
  });

  it("finds its way back from the paper to the drawing", () => {
    const { works, task } = one(all({ type: "make", ...inkOf(T), thick: 8, off: 0 }), "made");
    const written = writtenBy(finish(run(works.machine, works.cams, 1800))).flat();
    for (const point of written) {
      const [x, y] = unplaced(works, point);
      expect(fromAny([x / task.scale, y / task.scale], T)).toBeLessThan(1);
    }
  });

  it("says how many turns a word would take that is too much for one", () => {
    const comb = (y: number): Line[] =>
      Array.from({ length: 25 }, (_, i) => [[8 + 10 * i, y], [8 + 10 * i, y + 8]]); // prettier-ignore
    const [width, height] = [260, 130];
    const ink = inked(width, height, [4, 18, 32, 46, 60, 74, 88, 102, 116].flatMap(comb), 2);
    const news = all({ type: "make", ink, width, height, thick: 4, off: 0 });
    expect(one(news, "planned").lines.length).toBeGreaterThan(200);
    expect(one(news, "refused").turns).toBeGreaterThan(1);
    expect(news.some(({ type }) => type === "made" || type === "turned")).toBe(false);
  });
});

it("ink lies as wide as the pen along the line, and grows with every step", () => {
  const line = Array.from(
    { length: 200 },
    (_, i): Point => [0.1 * i, i < 100 ? 0 : 0.1 * (i - 99)],
  );
  const { points, reach } = strips([line, [[30, 0]]], [0, 0], 2);
  expect(reach).toHaveLength(201);
  reach.forEach((much, i) => i && expect(much).toBeGreaterThanOrEqual(reach[i - 1]));
  expect(reach[200]).toBe(points.length / 6);
  for (let i = 0; i < points.length; i += 6)
    expect(fromAny([points[i], points[i + 1]], [line, [[30, 0]]])).toBeLessThan(1.1);
});
