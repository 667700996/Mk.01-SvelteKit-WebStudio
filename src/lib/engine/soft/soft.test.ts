import { describe, expect, it } from "vitest";
import { HELD, planned } from "../ground/fronts";
import { meshed, type Point, twice } from "../ground/mesh";
import { mulberry32 } from "../random";
import { type Body, bodyOf, fetched, gathered, giving, pressures, pulls } from "./body";
import { topOff, type Piece, piecesIn } from "./letters";
import { entered, footOf } from "./depths";
import { BOWL, colourOf, colours, pulledApart, tellersOf } from "./light";
import { beside, mouldFaces } from "./mould";
import { castOf, hung, leans } from "./rest";
import {
  CORNERS,
  forceOf,
  makingOf,
  massOf,
  movingOf,
  PARTS,
  pressureOf,
  type Pull,
  stiffnessOf,
  type Stuff,
  unfolded,
  WIDE,
} from "./rubber";
import { createSwing, gripped } from "./swing";
import { crossed, fenceOf, necksOf, touches } from "./touch";
import { cutUp, EARTH, gel, gelWork, mouldFor, THICK } from "./work";

const box = (x: number, y: number, wide: number, high: number): Point[] => [
  [x, y],
  [x + wide, y],
  [x + wide, y + high],
  [x, y + high],
];
const DOWN: Pull = [0, -EARTH, 0];
const STILL = { pull: DOWN, grip: null, calm: 1 };
const most = (some: ArrayLike<number>) =>
  Array.from(some).reduce((high, v) => Math.max(high, Math.abs(v)), 0);
const last = <T>(all: Iterable<T>): T => [...all].at(-1)!;
const apart = (a: Float64Array, b: Float64Array) => most(a.map((v, i) => v - b[i]));
/** Where a point of the outline is, on the floor of the middle. */
const at = (body: Body, now: Float64Array, [x, y]: Point) => {
  const p = body.mesh.points.findIndex(([u, v]) => Math.hypot(u - x, v - y) < 1e-6);
  return [now[3 * p], now[3 * p + 1]];
};

describe("a piece of gel", () => {
  const stuff: Stuff = { shear: 0.01, bulk: 2, density: 1e-9 };
  const pull: Pull = [300, -9000, 1200];
  /** A prism, and the same pulled about by lot. */
  const [made, drawn] = (() => {
    const random = mulberry32(3);
    const flat = [0, 0, 10, 1, 3, 9, 5, 0.2, 6.8, 5.3, 1.2, 4.6];
    const X = Float64Array.from({ length: WIDE }, (_, i) => {
      const [p, floor] = [Math.floor(i / 3) % 6, Math.floor(i / 18)];
      return i % 3 < 2 ? flat[2 * p + (i % 3)] + 0.3 * random() : 4 * floor + 0.3 * random();
    });
    return [X, X.map((v) => 1.1 * v + 0.9 * (random() - 0.5))];
  })();
  const force = (X: Float64Array, x: Float64Array) => {
    const out = new Float64Array(WIDE);
    expect(forceOf(X, x, stuff, pull, out)).toBeLessThan(Infinity);
    return out;
  };
  const off = (from: Float64Array, i: number, by: number) =>
    from.map((v, k) => (k === i ? v + by : v));
  /** How what `of` gives changes with every number of `from`, by trying. */
  const slopes = (from: Float64Array, of: (x: Float64Array) => Float64Array, h = 1e-5) =>
    Array.from({ length: WIDE }, (_, i) => {
      const [a, b] = [of(off(from, i, h)), of(off(from, i, -h))];
      return a.map((v, k) => (v - b[k]) / (2 * h));
    });

  it("pulls the way its energy falls", () => {
    const nothing = new Float64Array(WIDE);
    const energy = (x: Float64Array) => Float64Array.of(forceOf(made, x, stuff, pull, nothing));
    const wanted = force(made, drawn);
    slopes(drawn, energy).forEach(([v], i) => expect(v).toBeCloseTo(wanted[i], 7));
  });

  it("knows how its pull changes when it is moved, and when it is made otherwise", () => {
    const into = new Float64Array(WIDE ** 2);
    stiffnessOf(made, drawn, stuff, pressureOf(made, drawn, stuff), into);
    slopes(drawn, (x) => force(made, x)).forEach((column, j) =>
      column.forEach((v, i) => expect(v).toBeCloseTo(into[WIDE * i + j], 7)),
    );
    makingOf(made, drawn, stuff, pull, into);
    slopes(made, (X) => force(X, drawn)).forEach((column, j) =>
      column.forEach((v, i) => expect(v).toBeCloseTo(into[WIDE * i + j], 7)),
    );
  });

  it("does not mind being turned or carried", () => {
    const [c, s] = [Math.cos(0.7), Math.sin(0.7)];
    const turned = drawn.map((_, i) => {
      const [x, y, z] = [0, 1, 2].map((k) => drawn[i - (i % 3) + k]);
      return [c * x - s * y + 40, s * x + c * y - 7, z + 3][i % 3];
    });
    const out = new Float64Array(WIDE);
    const free: Pull = [0, 0, 0];
    expect(forceOf(made, turned, stuff, free, out)).toBeCloseTo(
      forceOf(made, drawn, stuff, free, new Float64Array(WIDE)),
      12,
    );
    // Like honey it holds against a change of shape, and not against a turn or a way.
    const way = drawn.map(
      (_, i) => [-drawn[i - (i % 3) + 1] + 5, drawn[i - (i % 3)] - 2, 9][i % 3],
    );
    const [still, going] = [new Float64Array(WIDE), new Float64Array(WIDE)];
    const [into, squeeze] = [new Float64Array(WIDE ** 2), new Float64Array(PARTS * (WIDE + 1))];
    const pressure = pressureOf(made, drawn, stuff);
    const rest = new Float64Array(WIDE);
    movingOf(made, drawn, rest, stuff, pull, pressure, 0.05, 0, still, into, squeeze);
    movingOf(made, drawn, way, stuff, pull, pressure, 0.05, 0, going, into, squeeze);
    expect(apart(still, going)).toBeLessThan(1e-12);
    movingOf(made, drawn, drawn, stuff, pull, pressure, 0.05, 0, going, into, squeeze);
    expect(apart(still, going)).toBeGreaterThan(0.1);
  });

  it("cannot be turned inside out", () => {
    const out = new Float64Array(WIDE);
    const inside = drawn.map((v, i) => (i % 3 === 2 ? -v : v));
    expect(forceOf(made, inside, stuff, pull, out)).toBe(Infinity);
  });

  it("weighs as much as its volume", () => {
    const mass = new Float64Array(CORNERS ** 2);
    massOf(made, stuff, mass);
    const down = new Float64Array(WIDE);
    forceOf(made, made, stuff, [0, 1, 0], down);
    const weight = -down.reduce((sum, v, i) => sum + (i % 3 === 1 ? v : 0), 0);
    expect(mass.reduce((sum, v) => sum + v)).toBeCloseTo(weight, 16);
  });
});

describe("gel against what is known of it", () => {
  /** A bar that hangs by its top, so slender that only its length matters. */
  const bar = (long: number, wide: number) => {
    const mesh = meshed([box(0, 0, wide, long)], wide)!;
    return bodyOf(mesh, wide, (_, y) => y > long - 1e-6);
  };

  it("draws a hanging bar out to where a thread of it would be, at twice its length", () => {
    const body = bar(150, 7.5);
    const stuff = gel(1.2);
    const now = last(hung(body, body.wish, stuff, DOWN, 6));
    expect(now.share).toBe(1);
    expect(now.loose).toBe(0);
    // Every slice carries what hangs below it: shear · (λ − 1/λ²).
    let long = 0;
    const steps = 4000;
    for (let i = 0; i < steps; i++) {
      const stress = (stuff.density * EARTH * 150 * (i + 0.5)) / steps / stuff.shear;
      let drawn = 1;
      for (let k = 0; k < 40; k++) drawn -= (drawn - drawn ** -2 - stress) / (1 + 2 * drawn ** -3);
      long += (drawn * 150) / steps;
    }
    const [, low] = at(body, now.now, [0, 0]);
    expect(long).toBeGreaterThan(230);
    expect((150 - low) / long).toBeCloseTo(1, 2);
  });

  it("bends a strip that is held by its end as far as theory says", () => {
    const [long, high, thick] = [120, 5, 5];
    const mesh = meshed([box(0, 0, long, high)], 5)!;
    const body = bodyOf(mesh, thick, (x) => x < 1e-6);
    const stuff = gel(90);
    const { now } = last(hung(body, body.wish, stuff, DOWN, 5));
    // EI θ'' = weight beyond · cos θ, with θ = 0 where it is held and no bend at the free end.
    const stiff = (90e-3 * thick * high ** 3) / 12;
    const load = stuff.density * EARTH * thick * high;
    const shoot = (bend: number) => {
      const n = 2000;
      const ds = long / n;
      let [angle, x, y, b] = [0, 0, 0, bend];
      for (let i = 0; i < n; i++) {
        const s = (i + 0.5) * ds;
        const half = angle + (b * ds) / 2;
        b += ((load * (long - s)) / stiff) * Math.cos(half) * ds;
        x += Math.cos(half) * ds;
        y += Math.sin(half) * ds;
        angle += b * ds;
      }
      return { b, x, y };
    };
    let [low, high2] = [-0.2, 0];
    for (let i = 0; i < 60; i++) {
      const middle = (low + high2) / 2;
      if (shoot(middle).b > 0) high2 = middle;
      else low = middle;
    }
    const end = shoot(low);
    const [a, b] = [at(body, now, [long, 0]), at(body, now, [long, high])];
    const tip = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - high / 2];
    expect(end.y).toBeLessThan(-45);
    expect(Math.hypot(tip[0] - end.x, tip[1] - end.y)).toBeLessThan(0.012 * long);
  });

  it("knows when a column can no longer stand under its own weight", () => {
    const [long, wide] = [160, 4];
    const body = bodyOf(meshed([box(0, 0, wide, long)], 4)!, wide, (_, y) => y < 1e-6);
    const stuff = gel(60);
    // Greenhill, 1881: weight for each millimetre · length³ = 7.8373 · EI.
    const stiff = (60e-3 * wide ** 4) / 12;
    const most = (7.8373 * stiff) / (long ** 3 * stuff.density * wide ** 2);
    const loose = (share: number) =>
      last(hung(body, body.wish, stuff, [0, -share * most, 0], 2)).loose;
    expect(loose(0.98)).toBe(0);
    expect(loose(1.03)).toBe(1);
  });

  it("knows when a thin strip on its edge leans over, and turns as it does", () => {
    const [long, high, thick] = [300, 20, 3];
    const body = bodyOf(meshed([box(0, 0, long, high)], 7)!, thick, (x) => x < 1e-6);
    const stuff = gel(400);
    // Prandtl and Michell, 1899: weight for each millimetre · length³ = 12.85 · √(EI · GJ).
    const over = (0.4 * high * thick ** 3) / 12;
    const round = ((0.4 / 3) * high * thick ** 3 * (1 - (0.63 * thick) / high)) / 3;
    const most = (12.85 * Math.sqrt(over * round)) / (long ** 3 * stuff.density * high * thick);
    const ways = (share: number) => {
      const { now, loose } = last(hung(body, body.wish, stuff, [0, -share * most, 0], 2));
      // In its own plane it stays where it is, whatever it weighs.
      expect(loose).toBe(0);
      return leans(body, body.wish, now, stuff);
    };
    expect(ways(0.97)).toBe(0);
    expect(ways(1.15)).toBe(1);
  });

  it("hangs its whole weight on the clamp", () => {
    const body = bar(60, 20);
    const stuff = gel(10);
    const { now } = last(hung(body, body.wish, stuff, DOWN));
    const force = new Float64Array(now.length);
    pulls(body, body.wish, now, stuff, DOWN, force);
    const held = force.reduce((sum, v, i) => sum + (i % 3 === 1 && body.unknown[i] < 0 ? v : 0), 0);
    expect(held).toBeCloseTo(stuff.density * EARTH * 60 * 20 * 10, 9);
    expect(most(gathered(body, force))).toBeLessThan(1e-9);
  });

  it("swings as often in a second as a strip of its kind does", () => {
    const [long, wide] = [80, 8];
    const mesh = meshed([box(0, 0, wide, long)], 8)!;
    const body = bodyOf(mesh, wide, (_, y) => y > long - 1e-6);
    const stuff = gel(60);
    const free = { ...STILL, pull: [0, 0, 0] as Pull };
    const { now } = last(hung(body, body.wish, stuff, [300, 0, 0]));
    const swing = createSwing(body, body.wish, stuff, now);
    const dt = 1 / 240;
    const crossings: number[] = [];
    let before = at(body, now, [0, 0])[0];
    expect(before).toBeGreaterThan(0.5);
    for (let i = 1; crossings.length < 3; i++) {
      expect(swing.step(dt, free)).toBe(true);
      const [x] = at(body, swing.now, [0, 0]);
      if (x > 0 !== before > 0) crossings.push((i - x / (x - before)) * dt);
      before = x;
    }
    const tone =
      ((1.8751 ** 2 / (2 * Math.PI)) * Math.sqrt((60e-3 * wide ** 2) / 12 / stuff.density)) /
      long ** 2;
    expect(Math.abs(1 / (crossings[2] - crossings[0]) / tone - 1)).toBeLessThan(0.035);
  });
});

/** An L, 150 high, with arms 30 wide: what it costs to find its mould is next to nothing. */
const letter: Piece = {
  outline: [
    [
      [0, 0],
      [84, 0],
      [84, 30],
      [34, 30],
      [34, 150],
      [0, 150],
    ],
  ],
  top: 150,
  ends: [
    [0, 150],
    [34, 150],
  ],
  letter: 0,
};

describe("a mould", () => {
  const body = cutUp(letter)!;
  const stuff = gel(60);
  const cast = last(mouldFor(body, 60));

  it("is far from the letter, and turns into it when what was cast is hung up", () => {
    expect(cast.done).toBe(true);
    expect(cast.kPa).toBe(60);
    expect(apart(cast.made, body.wish)).toBeGreaterThan(30);
    const there = last(hung(body, cast.made, stuff, DOWN, 8));
    expect(there.share).toBe(1);
    expect(there.loose).toBe(0);
    expect(apart(there.now, body.wish)).toBeLessThan(1e-6);
  });

  it("is as good for a body that is cut otherwise", () => {
    // Twice as fine, and nobody told it what the letter is but by the shape that was cast.
    const fine = bodyOf(meshed(letter.outline, 11, letter.ends)!, THICK, (_, y) => y > 150 - 1e-6);
    const other = last(mouldFor(fine, 60));
    for (const corner of letter.outline[0]) {
      const [a, b] = [at(body, cast.made, corner), at(fine, other.made, corner)];
      expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(2.5);
    }
  });

  it("is made of a gel that does not let the letter lean over", () => {
    // An L with a thin stem, which the weight of its foot turns.
    const thin: Point[] = [
      [0, 0],
      [84, 0],
      [84, 26],
      [24, 26],
      [24, 150],
      [0, 150],
    ];
    const ends: Point[] = [
      [0, 150],
      [24, 150],
    ];
    const body = cutUp({ outline: [thin], top: 150, ends, letter: 0 })!;
    const ways = (kPa: number, made: Float64Array) => leans(body, made, body.wish, gel(kPa));
    const soft = 20;
    expect(ways(soft, last(castOf(body, gel(soft), DOWN, 3)).made)).toBeGreaterThan(0);
    const good = last(mouldFor(body, soft));
    expect(good.done).toBe(true);
    expect(good.kPa).toBeGreaterThan(soft);
    expect(ways(good.kPa, good.made)).toBe(0);
  });

  it("is asked by halves whether it stays, and the whole letter says the same", () => {
    // Front and back at once, held by the clamp and by nothing else.
    const mesh = body.mesh;
    const whole = bodyOf(mesh, 2 * THICK, () => false, 2);
    const inClamp = mesh.points.map(([, y]) => y > 150 - 1e-6);
    let unknowns = 0;
    const unknown = Int32Array.from(whole.wish, (_, i) =>
      inClamp[Math.floor(i / 3) % whole.flat] ? HELD : unknowns++,
    );
    const plan = planned(
      unknowns,
      whole.pieces.map((corners) =>
        Int32Array.from(
          { length: WIDE },
          (_, i) => unknown[3 * corners[Math.floor(i / 3)] + (i % 3)],
        ),
      ),
    );
    const mirrored = (half: Float64Array) =>
      whole.wish.map((_, i) => {
        const [floor, rest] = [Math.floor(i / (3 * whole.flat)), i % (3 * whole.flat)];
        const there = half[Math.abs(floor - 2) * 3 * whole.flat + rest];
        return i % 3 === 2 && floor < 2 ? -there : there;
      });
    for (const kPa of [6, 12, 60]) {
      const some = last(castOf(body, gel(kPa), DOWN, 3));
      const [made, now] = [some.made, body.wish].map(mirrored);
      const all = giving(
        { ...whole, unknown, unknowns, plan },
        made,
        now,
        gel(kPa),
        pressures(whole, made, now, gel(kPa)),
      )!.below;
      const half = pressures(body, some.made, body.wish, gel(kPa));
      const within = giving(body, some.made, body.wish, gel(kPa), half)!.below;
      expect(all).toBe(within + leans(body, some.made, body.wish, gel(kPa)));
      if (kPa === 6) expect(all).toBeGreaterThan(0);
      if (kPa === 60) expect(all).toBe(0);
    }
  });

  it("is right for one gravity, and for no other", () => {
    const moon = last(hung(body, cast.made, stuff, [0, -1620, 0], 4)).now;
    expect(apart(moon, body.wish)).toBeGreaterThan(25);
  });

  it("is given up before the gel would have to be in one place twice", () => {
    const soft = last(mouldFor(body, 12));
    expect(soft.done).toBe(true);
    expect(soft.kPa).toBeGreaterThan(12);
    expect(crossed(fenceOf(body, soft.made, 0))).toBe(false);
    const more = last(castOf(body, gel(soft.kPa), [0, -2.5 * EARTH, 0], 8));
    expect(crossed(fenceOf(body, more.made, 0))).toBe(true);
    // Whoever asks for another gel that does not do either gets the same, down to the one before it.
    for (const kPa of [11, soft.kPa / 1.25])
      expect(last(mouldFor(body, kPa)).kPa).toBeCloseTo(soft.kPa, 9);
  });

  it("is nowhere folded, and does not run into what goes on into the clamp", () => {
    // A D: beside the clamp its back bulges up and to both sides.
    const bow = (wide: number, high: number, from: number): Point[] =>
      Array.from({ length: 25 }, (_, i) => {
        const turn = (i / 24 - 0.5) * Math.PI;
        return [from + wide * Math.cos(turn), 75 + high * Math.sin(turn)];
      });
    const back = bow(66, 75, 68);
    const d: Piece = {
      outline: [
        [[0, 0], ...back, [0, 150]],
        [[36, 30], [36, 120], ...bow(30, 45, 66).reverse()],
      ],
      top: 150,
      ends: [
        [0, 150],
        [68, 150],
      ],
      letter: 0,
    };
    const body = cutUp(d)!;
    const good = last(mouldFor(body, 24));
    expect(good.done).toBe(true);
    const X = new Float64Array(WIDE);
    const whole = (made: Float64Array) =>
      body.pieces.every((corners) => {
        fetched(corners, made, X);
        return unfolded(X);
      });
    const free = (made: Float64Array) =>
      !crossed(Float64Array.of(...fenceOf(body, made, 0), ...necksOf(body)));
    expect(whole(good.made) && free(good.made)).toBe(true);
    // For a softer one there is an answer as well, and it is none that one could cast.
    const soft = last(castOf(body, gel(good.kPa / 2.5), DOWN, 3));
    expect(soft.share).toBe(1);
    expect(whole(soft.made)).toBe(false);
    // And one whose back came over the clamp would close its mouth.
    const end = body.mesh.points.findIndex(([x, y]) => x === 68 && y === 150);
    const [, middle] = body.mesh.rim.find(([, , b]) => b === end)!;
    const over = body.wish.slice();
    [over[3 * middle], over[3 * middle + 1]] = [60, 158];
    expect(free(body.wish)).toBe(true);
    expect(free(over)).toBe(false);
  });

  it("is made of a firmer gel where the letter could hang in another way as well", () => {
    // A short stem with a long foot: what was cast for a soft gel comes to rest with its foot down.
    const foot = {
      outline: [
        [
          [0, 0],
          [110, 0],
          [110, 20],
          [22, 20],
          [22, 50],
          [0, 50],
        ] as Point[],
      ],
      top: 50,
      ends: [
        [0, 50],
        [22, 50],
      ] as Point[],
      letter: 0,
    };
    const long = cutUp(foot)!;
    const way = [...mouldFor(long, 24)];
    const good = way.at(-1)!;
    expect(good.done).toBe(true);
    const falls = ({ made, kPa }: (typeof way)[number]) =>
      apart(last(hung(long, made, gel(kPa), DOWN, 3)).now, long.wish);
    expect(falls(good)).toBeLessThan(0.01);
    expect(good.kPa).toBeGreaterThan(24);
  });

  /** Two bars, pressed so flat that no triangle of the cut would keep to their long sides. */
  const bars: Point[] = [
    [0, 0],
    [60, 0],
    [60, 20],
    [20, 20],
    [20, 40],
    [85, 40],
    [85, 60],
    [0, 60],
  ];
  const fork = bodyOf(meshed([bars], 16)!, THICK, () => false);
  const pressed = fork.wish.map((v, i) => (i % 3 === 1 ? 0.06 * v : v));

  it.each([
    ["an L as it was cast", body, cast.made, 84 * 30 + 34 * 120, 34],
    ["two thin bars", fork, pressed, 0.06 * (60 * 20 + 20 * 20 + 85 * 20), 85],
  ])(
    "closes around %s: a block with half of it gone, and open at the top",
    (_, body, made, area, mouth) => {
      const faces = mouldFaces(body.mesh, made, body.floors);
      const sides = new Map<string, number>();
      const name = (p: readonly number[]) => p.map((v) => Math.fround(v)).join();
      for (const face of faces)
        face.forEach((p, i) => {
          const [a, b] = [name(p), name(face[(i + 1) % 3])];
          sides.set(`${a}|${b}`, (sides.get(`${a}|${b}`) ?? 0) + 1);
        });
      for (const [side, count] of sides) {
        expect(count).toBe(1);
        expect(sides.has(side.split("|").reverse().join("|"))).toBe(true);
      }
      const volume = faces.reduce((sum, [a, b, c]) => {
        const turn =
          a[0] * (b[1] * c[2] - b[2] * c[1]) -
          a[1] * (b[0] * c[2] - b[2] * c[0]) +
          a[2] * (b[0] * c[1] - b[1] * c[0]);
        return sum + turn / 6;
      }, 0);
      const spots = faces.flat();
      const size = [0, 1, 2].map((i) => {
        const all = spots.map((p) => p[i]);
        return Math.max(...all) - Math.min(...all);
      });
      const gone = size[0] * size[1] * size[2] - volume;
      expect(gone / ((THICK / 2) * (area + 8 * mouth))).toBeCloseTo(1, 1);
      // Nothing closes the mouth: seen from above, the top has a hole there.
      const high = Math.max(...spots.map(([, y]) => y));
      const seen = faces
        .filter((face) => face.every(([, y]) => y === high))
        .reduce((sum, [a, b, c]) => sum + twice([a[2], a[0]], [b[2], b[0]], [c[2], c[0]]) / 2, 0);
      expect(size[0] * size[2] - seen).toBeCloseTo((THICK / 2) * mouth, 3);
    },
  );

  it("has another half that lies on the first when it is turned over", () => {
    const front = mouldFaces(body.mesh, cast.made, body.floors);
    const other = beside(front);
    const right = (faces: typeof front) => Math.max(...faces.flat().map(([x]) => x));
    const left = Math.min(...other.flat().map(([x]) => x));
    expect(left).toBeGreaterThan(right(front) + 5);
    // Half a turn about the line upwards that runs between the two.
    const axis = (left + right(front)) / 2;
    const name = (p: readonly number[]) => p.map((v) => (v + 0).toFixed(6)).join();
    const turned = other.flat().map(([x, y, z]) => name([2 * axis - x, y, -z]));
    const wanted = new Set(front.flat().map(([x, y, z]) => name([x, y, -z])));
    expect(turned.every((p) => wanted.has(p))).toBe(true);
    // It is no letter inside out: what it encloses is as much as in the first, and not less than nothing.
    const volume = (faces: typeof front) =>
      faces.reduce(
        (sum, [a, b, c]) =>
          sum + (twice([a[0], a[1]], [b[0], b[1]], [c[0], c[1]]) / 6) * (a[2] + b[2] + c[2]),
        0,
      );
    expect(volume(front)).toBeGreaterThan(0);
    expect(volume(other)).toBeCloseTo(volume(front), 3);
  });
});

describe("letting go", () => {
  const body = cutUp(letter)!;
  const cast = last(mouldFor(body, 60));
  const stuff = gel(60);

  it("falls out of the mould and comes to rest as the letter", () => {
    const swing = createSwing(body, cast.made, stuff);
    expect(swing.speed).toBe(0);
    for (let i = 0; i < 3; i++) expect(swing.step(1 / 30, STILL)).toBe(true);
    expect(swing.speed).toBeGreaterThan(200);
    for (let i = 0; i < 150; i++) swing.step(1 / 30, { ...STILL, calm: 20 });
    expect(swing.speed).toBeLessThan(0.5);
    expect(apart(swing.now, body.wish)).toBeLessThan(0.1);
  });

  it("lets go of itself where it lay against itself, however long the steps are", () => {
    // The hook of a J is rolled up in its mould until it touches the stem.
    const hook: Point[] = [
      [0, 0],
      [84, 0],
      [84, 150],
      [56, 150],
      [56, 26],
      [26, 26],
      [26, 62],
      [0, 62],
    ];
    const ends: Point[] = [
      [84, 150],
      [56, 150],
    ];
    const body = cutUp({ outline: [hook], top: 150, ends, letter: 0 })!;
    const mould = last(mouldFor(body, 24));
    const swing = createSwing(body, mould.made, gel(mould.kPa));
    for (let i = 0; i < 90; i++) expect(swing.step(1 / 12, { ...STILL, calm: 20 })).toBe(true);
    expect(apart(swing.now, body.wish)).toBeLessThan(0.1);
  });

  it("can take steps back, and then goes the same way again", () => {
    const swing = createSwing(body, cast.made, stuff);
    const way = Array.from({ length: 6 }, () => {
      swing.step(1 / 30, STILL);
      return swing.now;
    });
    swing.back(4);
    expect(swing.now).toBe(way[1]);
    for (const there of way.slice(2)) {
      swing.step(1 / 30, STILL);
      expect(swing.now).toEqual(there);
    }
  });

  it("follows a hand without being torn, and comes back", () => {
    const swing = createSwing(body, cast.made, stuff, body.wish);
    const { mesh, flat } = body;
    const shares = gripped(mesh, [80, 5]);
    expect(shares.reduce((sum, v) => sum + v)).toBeCloseTo(1, 12);
    const held = (i: number) =>
      shares.reduce((sum, share, p) => sum + share * swing.now[3 * (2 * flat + p) + i], 0);
    const [x, y] = [held(0), held(1)];
    const grip = { shares, to: [x + 90, y] as const };
    for (let i = 0; i < 60; i++) swing.step(1 / 30, { ...STILL, grip, calm: 20 });
    expect(held(0)).toBeGreaterThan(x + 20);
    // No side of it is drawn out to twice what it was.
    for (const [a, , b] of mesh.rim) {
      const long = (of: Float64Array) =>
        Math.hypot(of[3 * a] - of[3 * b], of[3 * a + 1] - of[3 * b + 1]);
      expect(long(swing.now) / long(body.wish)).toBeLessThan(2);
    }
    for (let i = 0; i < 150; i++) swing.step(1 / 30, { ...STILL, calm: 20 });
    expect(apart(swing.now, body.wish)).toBeLessThan(0.1);
  });

  it("is pushed by itself where it is folded, and never by its own skin", () => {
    expect(touches(body, body.wish, 1)).toEqual([]);
    // Folded up until its foot lies against its stem.
    const folded = body.wish.map((v, i) => {
      const [x, y] = [body.wish[i - (i % 3)], body.wish[i - (i % 3) + 1]];
      return x > 34 && i % 3 < 2 ? [34 - 0.3 + y - 30, 30 + x - 34][i % 3] : v;
    });
    const own = touches(body, folded, 1);
    const sum = own.reduce((all, { push, nx }) => all + push * nx, 0);
    expect(own.length).toBeGreaterThan(0);
    expect(sum).toBeCloseTo(0, 9);
  });

  it("stops dead where it cannot go on, and then goes on", () => {
    const swing = createSwing(body, cast.made, stuff);
    swing.step(1 / 30, STILL);
    const before = swing.now;
    expect(swing.step(1 / 30, { ...STILL, pull: [0, NaN, 0] })).toBe(false);
    expect(swing.now).toBe(before);
    expect(swing.speed).toBe(0);
    expect(swing.step(1 / 30, STILL)).toBe(true);
  });
});

describe("light through gel", () => {
  it("falls behind by what hangs below, whatever the gel is made of", () => {
    const [long, wide, thick] = [120, 24, 12];
    const mesh = meshed([box(0, 0, wide, long)], 12)!;
    const body = bodyOf(mesh, thick, (_, y) => y > long - 1e-6);
    const stuff = gel(25);
    const { now } = last(hung(body, body.wish, stuff, DOWN));
    const told = pulledApart(body, tellersOf(mesh), body.wish, now, stuff);
    const corners = new Set(mesh.triangles.flatMap((six) => six.slice(0, 3)));
    mesh.points.forEach(([, y], p) => {
      if (y > 80 || y < 20 || !corners.has(p)) return;
      // All that hangs below, for each millimetre across.
      const wanted = stuff.density * EARTH * y * thick * (wide / at2(now, p, wide));
      expect(Math.hypot(told[BOWL * p], told[BOWL * p + 1]) / wanted).toBeCloseTo(1, 1);
      // It rises by what each millimetre adds.
      const more = wanted / y;
      expect(Math.abs(told[BOWL * p + 4]) / more).toBeGreaterThan(0.8);
      expect(Math.abs(told[BOWL * p + 4]) / more).toBeLessThan(1.2);
    });
    function at2(where: Float64Array, p: number, width: number) {
      // It is narrower where it is drawn out.
      const level = where[3 * p + 1];
      const row = mesh.points.flatMap((_, q) =>
        Math.abs(where[3 * q + 1] - level) < 6 ? [where[3 * q]] : [],
      );
      return Math.min(width, Math.max(...row) - Math.min(...row));
    }
  });

  it("is black or white where nothing pulls, and has one colour after another from there", () => {
    expect(most(colourOf(0, true))).toBeLessThan(1e-9);
    for (const v of colourOf(0, false)) expect(v).toBeCloseTo(1, 2);
    // Red is gone at the end of the first wave of red, and blue at that of blue.
    const [r1, , b1] = colourOf(620, true);
    expect(b1).toBeGreaterThan(r1);
    const [r2, , b2] = colourOf(450, true);
    expect(r2).toBeGreaterThan(b2);
    // What the one lets through the other keeps.
    const table = colours(3000, 64);
    expect(table.length).toBe(2 * 64 * 4);
    expect([...table.subarray(0, 4)]).toEqual([0, 0, 0, 255]);
    expect(Math.min(...table.subarray(64 * 4, 64 * 4 + 4))).toBeGreaterThan(252);
  });

  it("loses the green of the lamp at every whole wave of green, and is no paler after ten", () => {
    for (const waves of [1, 2, 10]) {
      const [r, g, b] = colourOf(545 * waves, true);
      expect(g).toBeLessThan(0.75 * Math.max(r, b));
    }
    const strong = (from: number) =>
      Math.max(
        ...Array.from({ length: 60 }, (_, i) => {
          const colour = colourOf(from + 20 * i, true);
          return Math.max(...colour) - Math.min(...colour);
        }),
      );
    expect(strong(6000)).toBeGreaterThan(0.8 * strong(600));
    expect(strong(30_000)).toBeGreaterThan(0.4 * strong(600));
    // No lamp has lines without any width, and in the end there is one grey.
    expect(strong(78_000)).toBeLessThan(0.12 * strong(600));
  });
});

describe("the map of an edge", () => {
  const map = (loops: Point[][], each: number) => {
    const place = { left: -10, low: -10, across: 60 * each, each };
    const dots = new Float32Array((60 * each) ** 2).fill(-6);
    entered(meshed(loops, 9)!, dots, place);
    return (x: number, y: number) =>
      dots[Math.floor((y + 10) * each) * 60 * each + Math.floor((x + 10) * each)];
  };

  it("knows how deep a place is, and that outside is less than nothing", () => {
    const at = map([box(0, 0, 40, 40)], 2);
    expect(at(3.25, 20.25)).toBeCloseTo(3.25, 5);
    expect(at(-2.25, 20.25)).toBeCloseTo(-2.25, 5);
    expect(at(20.25, 20.25)).toBe(6);
    // At the top it goes on into the clamp.
    expect(at(20.25, 38.25)).toBe(6);
    // Beyond a corner it is the corner that is nearest.
    expect(at(-3.25, -4.25)).toBeCloseTo(-Math.hypot(3.25, 4.25), 5);
  });

  it("knows what lies before a sharp notch, where two sides are equally near", () => {
    const notched: Point[] = [
      [0, 0],
      [40, 0],
      [40, 40],
      [26, 40],
      [20, 9],
      [14, 40],
      [0, 40],
    ];
    const at = map([notched], 2);
    // Under the tip there is gel, on both sides of the line that halves the notch.
    for (let y = 3.25; y < 8.5; y += 0.5)
      for (let x = 17.25; x < 23; x += 0.5) {
        const away = Math.hypot(x - 20, y - 9);
        expect(at(x, y)).toBeGreaterThan(0);
        expect(Math.abs(at(x, y) - Math.min(6, away, y))).toBeLessThan(0.5);
      }
    for (let y = 20.25; y < 38; y += 0.5) expect(at(20.25, y)).toBeLessThan(0);
  });

  it("takes a letter by the lowest place that a finger finds in it", () => {
    const mesh = meshed([letter.outline[0]], 9)!;
    const [x, y] = mesh.points[footOf(mesh)];
    expect(y).toBeGreaterThanOrEqual(6);
    expect(y).toBeLessThan(16);
    expect(x).toBeGreaterThan(5);
  });

  it("follows a round rim, and knows a hole from the gel around it", () => {
    const ring = (r: number, way: number) =>
      Array.from({ length: 120 }, (_, i): Point => {
        const turn = (way * 2 * Math.PI * i) / 120;
        return [20 + r * Math.cos(turn), 20 + r * Math.sin(turn)];
      });
    const at = map([ring(20, 1), ring(8, -1)], 2);
    for (const turn of [0.3, 2.4, 3.9]) {
      const deep = (r: number) => at(20 + r * Math.cos(turn), 20 + r * Math.sin(turn));
      expect(Math.abs(deep(17) - 3)).toBeLessThan(0.4);
      expect(Math.abs(deep(10) - 2)).toBeLessThan(0.4);
      expect(Math.abs(deep(6) + 2)).toBeLessThan(0.4);
    }
  });
});

describe("letters for a clamp", () => {
  const picture = (width: number, height: number, ink: (x: number, y: number) => boolean) =>
    Uint8Array.from({ length: width * height }, (_, i) =>
      ink(i % width, Math.floor(i / width)) ? 255 : 0,
    );
  const place = (x: number, y: number): Point => [x / 2, 200 - y / 2];

  it("cuts a round top until a clamp can hold it, and a flat one not at all", () => {
    const disk = picture(300, 300, (x, y) => Math.hypot(x - 150, y - 150) < 140);
    const row = topOff(disk, 300, 300);
    expect(row).toBeGreaterThan(20);
    expect(row).toBeLessThan(30);
    expect(disk.subarray(0, row * 300).every((v) => v === 0)).toBe(true);
    expect(
      topOff(
        picture(200, 300, (x, y) => x > 20 && x < 100 && y > 10),
        200,
        300,
      ),
    ).toBe(11);
  });

  it("takes the dot of an i by itself, and finds two places to hold a U", () => {
    const i = piecesIn(
      picture(120, 400, (x, y) => x > 30 && x < 100 && y > 20 && y < 380 && (y < 90 || y > 120)),
      120,
      400,
      place,
      4,
    );
    expect(i.map(({ top }) => top)).toEqual([189.75, 139.75]);
    expect(i.every(({ letter, ends }) => letter === 4 && ends.length === 2)).toBe(true);
    const [u] = piecesIn(
      picture(
        300,
        300,
        (x, y) => y > 10 && y < 290 && x > 10 && x < 290 && (y > 220 || x < 80 || x > 220),
      ),
      300,
      300,
      place,
      0,
    );
    expect(u.ends.map(([x]) => Math.round(x)).sort((a, b) => a - b)).toEqual([5, 40, 110, 145]);
    expect(u.outline).toHaveLength(1);
  });

  it("keeps the gel on the left of every line, and the hole of an O open", () => {
    const [o] = piecesIn(
      picture(300, 300, (x, y) => Math.abs(Math.hypot(x - 150, y - 150) - 100) < 35),
      300,
      300,
      place,
      0,
    );
    const turns = o.outline.map((loop) =>
      loop.slice(1, -1).reduce((sum, p, k) => sum + twice(loop[0], p, loop[k + 2]), 0),
    );
    expect(turns.toSorted((a, b) => a - b).map(Math.sign)).toEqual([-1, 1]);
  });

  it("works out a mould once more with finer pieces, and it is nearly the same", () => {
    const [news] = [...gelWork({ type: "finish", from: letter, kPa: 60 })];
    if (news?.type !== "finished") throw new Error("no finer mould");
    const { mesh, made } = news.mould;
    const coarse = cutUp(letter)!;
    const first = last(mouldFor(coarse, 60));
    expect(mesh.triangles.length).toBeGreaterThan(3 * coarse.mesh.triangles.length);
    // In the notch there is no corner any more, or the gel would tear there.
    const corners = letter.outline[0].filter((p) => at({ mesh } as Body, made, p)[0] !== undefined);
    expect(corners).toHaveLength(letter.outline[0].length - 1);
    const off = corners.map((p) => {
      const [a, b] = [at({ mesh } as Body, made, p), at(coarse, first.made, p)];
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    });
    expect(Math.max(...off)).toBeLessThan(2);
    // The coarser one is stiffer than it should be, and was not as far from the letter.
    expect(Math.max(...off)).toBeGreaterThan(0.01);
  });

  it("does not take the steps between two pixels for notches, however fine the triangles are", () => {
    // Grey where the edge goes through a pixel, as a letter is drawn.
    const ink = Uint8Array.from({ length: 300 * 300 }, (_, i) => {
      const inside = 35 - Math.abs(Math.hypot((i % 300) - 150, Math.floor(i / 300) - 150) - 100);
      return 255 * Math.min(1, Math.max(0, inside + 0.5));
    });
    const [ring] = piecesIn(ink, 300, 300, place, 0);
    const [coarse, fine] = [cutUp(ring)!, cutUp(ring, 2, 4)!].map(
      ({ mesh }) => mesh.triangles.length,
    );
    expect(fine).toBeGreaterThan(3 * coarse);
    expect(fine).toBeLessThan(5 * coarse);
  });

  it("knows who would fall over sideways where nothing was cast for it", () => {
    const long: Piece = {
      outline: [
        [
          [0, 0],
          [100, 0],
          [100, 30],
          [34, 30],
          [34, 150],
          [0, 150],
        ],
      ],
      top: 150,
      ends: [
        [0, 150],
        [34, 150],
      ],
      letter: 0,
    };
    const end = last(gelWork({ type: "cast", piece: 5, from: long, kPa: 20 }));
    expect(end.type).toBe("cast");
    const leaning = (pull: number) => {
      const pieces = [{ piece: 5, grip: null }];
      for (let i = 0; i < 50; i++)
        expect([
          ...gelWork({ type: "step", back: 0, dt: 1 / 12, pull, calm: 20, pieces }),
        ]).toHaveLength(1);
      const news = last(gelWork({ type: "ask" }));
      return news.type === "leaning" && news.pieces.includes(5);
    };
    expect(leaning(EARTH)).toBe(false);
    expect(leaning(2.53 * EARTH)).toBe(true);
  });

  it("casts, lets go and tells of both as its workers do", () => {
    const small: Piece = {
      ...letter,
      outline: [box(0, 0, 40, 60)],
      top: 60,
      ends: [
        [0, 60],
        [40, 60],
      ],
    };
    const news = [...gelWork({ type: "cast", piece: 2, from: small, kPa: 30 })];
    const end = news.at(-1)!;
    if (end.type !== "cast") throw new Error("no mould");
    expect(end.cast.kPa).toBe(30);
    expect(most(end.look.apart)).toBeLessThan(1e-9);
    expect([...gelWork({ type: "begin", plain: true })]).toEqual([]);
    const step = {
      dt: 1 / 30,
      pull: EARTH,
      calm: 20,
      pieces: [{ piece: 2, grip: null }],
    };
    let [off, speed] = [0, 0];
    for (let i = 0; i < 40; i++)
      for (const moved of gelWork({ type: "step", back: 0, ...step }))
        if (moved.type === "moved") [off, speed] = [moved.offs[0], moved.speeds[0]];
    // Made as it reads it sags, by about as much as its mould was off the other way.
    expect(speed).toBeLessThan(0.5);
    expect(off / end.cast.moved).toBeCloseTo(1, 0);
    expect(off).toBeGreaterThan(0.3);
    const thin: Piece = { ...small, outline: [box(0, 0, 40, 60), box(39.99, 10, -39.98, 40)] };
    expect([...gelWork({ type: "cast", piece: 3, from: thin, kPa: 30 })].at(-1)!.type).toBe("none");
  });
});
