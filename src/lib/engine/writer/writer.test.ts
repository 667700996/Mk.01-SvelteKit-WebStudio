import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import {
  armFor,
  build,
  jointAt,
  machineOf,
  misses,
  penFor,
  pushed,
  restOf,
  rollerAt,
  run,
  sawn,
  SIDES,
  STEEP,
  type Works,
} from "./machine";
import { arm, sheet } from "./parts";
import { lengthOf, route, thin, trace, write, type Line, type Point } from "./strokes";
import { machinist } from "./work";

function finish<T, R>(work: Generator<T, R>): R {
  let next = work.next();
  while (!next.done) next = work.next();
  return next.value;
}
/** Thick lines on a sheet of pixels. */
function inked(width: number, height: number, lines: Line[], half = 4) {
  const shape = new Uint8Array(width * height);
  for (const line of lines)
    for (let i = 1; i < line.length; i++) {
      const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          const [dx, dy] = [bx - ax, by - ay];
          const part = Math.min(
            1,
            Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)),
          );
          if (Math.hypot(x - ax - part * dx, y - ay - part * dy) <= half) shape[y * width + x] = 1;
        }
    }
  return shape;
}
const T: Line[] = [
  [
    [20, 20],
    [80, 20],
  ],
  [
    [50, 20],
    [50, 90],
  ],
];
const H: Line[] = [
  [
    [20, 15],
    [20, 85],
  ],
  [
    [70, 15],
    [70, 85],
  ],
  [
    [20, 50],
    [70, 50],
  ],
];
const O: Line[] = [
  Array.from(
    { length: 41 },
    (_, i): Point => [
      50 + 30 * Math.cos((2 * Math.PI * i) / 40),
      50 + 30 * Math.sin((2 * Math.PI * i) / 40),
    ],
  ),
];

describe("the strokes of a word", () => {
  it("are one pixel wide and in one piece where the word is", () => {
    const shape = inked(100, 100, T);
    const thinned = thin(shape, 100, 100);
    const count = (all: Uint8Array) => all.reduce((sum, on) => sum + on, 0);
    expect(count(thinned)).toBeLessThan(150);
    // No block of four is left, and nothing was added.
    for (let i = 0; i < 99 * 100; i++)
      if (i % 100 < 99)
        expect(thinned[i] + thinned[i + 1] + thinned[i + 100] + thinned[i + 101]).toBeLessThan(4);
    thinned.forEach((on, i) => on && expect(shape[i]).toBe(1));
  });

  it("have the ends and crossings of the letter", () => {
    const web = (lines: Line[]) => trace(thin(inked(100, 100, lines), 100, 100), 100, 100, 8);
    const shapeOf = ({ nodes, edges }: ReturnType<typeof web>) => {
      const ends = nodes.map(
        (_, n) =>
          edges.filter(({ from }) => from === n).length + edges.filter(({ to }) => to === n).length,
      );
      return ends.filter(Boolean).sort().join("");
    };
    expect(shapeOf(web(T))).toBe("1113");
    expect(shapeOf(web(H))).toBe("111133");
    expect(web(O).edges).toHaveLength(1);
    // A ring comes back to where it began.
    expect(web(O).edges[0].from).toBe(web(O).edges[0].to);
    expect(web(O).edges[0].length).toBeGreaterThan(180);
  });

  it("are gone over in one go, with as little as possible twice", () => {
    const square: Point[] = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ];
    const edge = (from: number, to: number) => ({
      from,
      to,
      line: [square[from], square[to]],
      length: lengthOf([square[from], square[to]]),
    });
    // All four corners of a square with both diagonals have three lines: one side goes twice.
    const crossed = {
      nodes: square,
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
        [0, 2],
        [1, 3],
      ].map(([a, b]) => edge(a, b)),
    };
    const [best] = route(crossed);
    expect(best.twice).toBeCloseTo(10);
    expect(lengthOf(best.line)).toBeCloseTo(40 + 2 * Math.hypot(10, 10) + 10);
    // With one diagonal there are two such corners, and the pen begins at one and ends at the other.
    const [once] = route({ nodes: square, edges: crossed.edges.slice(0, 5) });
    expect(once.twice).toBe(0);
    expect(lengthOf(once.line)).toBeCloseTo(40 + Math.hypot(10, 10));
  });

  it("cover the whole letter, and nothing else", () => {
    const { lines, twice } = write(inked(100, 100, H), 100, 100, 8);
    expect(lines).toHaveLength(1);
    // From one foot to the other foot, half of each upright is gone over twice.
    expect(twice).toBeGreaterThan(25);
    expect(twice).toBeLessThan(80);
    const near = (p: Point, line: Line) =>
      Math.min(...line.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])));
    for (const line of H)
      for (let k = 1; k < 10; k++) {
        const [a, b] = line;
        const p: Point = [a[0] + (k / 10) * (b[0] - a[0]), a[1] + (k / 10) * (b[1] - a[1])];
        expect(near(p, lines[0])).toBeLessThan(2);
      }
  });

  it("are one for each loose piece, from left to right", () => {
    const apart: Line[] = [
      [
        [70, 20],
        [70, 80],
      ],
      [
        [20, 20],
        [20, 80],
      ],
    ];
    const { lines } = write(inked(100, 100, apart), 100, 100, 8);
    expect(lines).toHaveLength(2);
    expect(lines[0][0][0]).toBeLessThan(lines[1][0][0]);
  });
});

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
        const back = penFor(machine, left, right)!;
        expect(Math.hypot(back[0] - pen[0], back[1] - pen[1])).toBeLessThan(1e-9);
        SIDES.forEach((hand, k) => {
          const joint = jointAt(machine, hand, [left, right][k]);
          expect(Math.hypot(joint[0] - pen[0], joint[1] - pen[1])).toBeCloseTo(machine.rod, 9);
        });
      }
    }
  });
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

  it("has cams that rollers can climb, and no smaller ones do", () => {
    const { machine, score } = made;
    SIDES.forEach((hand, k) => {
      const turns = score.arms[k];
      for (let i = 0; i < turns.length; i += 7) {
        const next = turns[(i + 1) % turns.length];
        const rise = (Math.abs(next - turns[i]) * machine.short * turns.length) / (2 * Math.PI);
        const away = Math.hypot(...rollerAt(machine, hand, turns[i]));
        expect(Math.atan(rise / away)).toBeLessThan(STEEP + 0.03);
      }
    });
    const whole = (way: Works["way"]) => way.angles[way.points.length];
    expect(whole(made.way)).toBeLessThanOrEqual(2 * Math.PI);
    expect(whole(made.way)).toBeGreaterThan(2 * Math.PI * 0.99);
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
    const [little, much] = [off(0.1), off(0.4)];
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

  it("goes on a sheet with every hole where a pin has to be", () => {
    const svg = sheet(made.machine, made.cams, "N<c>");
    expect(svg.match(/<path /g)).toHaveLength(8);
    // Three cams with two holes, two arms with three, two rods with two, and five in the base.
    expect(svg.match(/<circle /g)).toHaveLength(3 * 2 + 2 * 3 + 2 * 2 + 5);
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

it("a worker makes the machine from ink, and cuts it again with another saw", () => {
  const job = {
    type: "make",
    shape: inked(100, 100, T),
    width: 100,
    height: 100,
    stroke: 8,
    off: 0,
  } as const;
  const news = [...machinist(job)].filter((one) => one !== null);
  const made = news.find((one) => one.type === "made")!;
  const turned = news[news.length - 1];
  if (made.type !== "made" || turned.type !== "turned") throw new Error("no machine");
  expect(made.facts.strokes).toBe(1);
  expect(turned.miss).toBeLessThan(0.05);
  const again = [...machinist({ type: "turn", works: made.works, off: 0.3 })].pop()!;
  if (again.type !== "turned") throw new Error("not turned");
  expect(again.miss).toBeGreaterThan(0.1);
  expect(again.cams[0]).not.toEqual(made.works.cams[0]);
});
