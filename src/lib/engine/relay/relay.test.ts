import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { blank, eye, HIGH, likeness, soften, stroke, WIDE, type Picture } from "./picture";
import { LINE, read, sameWord, settled, type Alphabet } from "./reader";
import { hands, pass, type HandName } from "./stations";
import { relay, type Leg, type RelayNews } from "./work";

/** Signs made of a few lines, on a square of 1 by 1.4: there is no typeface out here. */
type Line = [x: number, y: number][];
const SHAPES: Record<string, Line[]> = {
  L: [
    [
      [0, 0],
      [0, 1.4],
      [0.8, 1.4],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1.4],
    ],
    [
      [0.9, 0],
      [0.9, 1.4],
    ],
    [
      [0, 0.7],
      [0.9, 0.7],
    ],
  ],
  T: [
    [
      [0, 0],
      [1, 0],
    ],
    [
      [0.5, 0],
      [0.5, 1.4],
    ],
  ],
  I: [
    [
      [0, 0],
      [0, 1.4],
    ],
  ],
  O: [
    [
      [0, 0],
      [0.9, 0],
      [0.9, 1.4],
      [0, 1.4],
      [0, 0],
    ],
  ],
  ".": [[[0, 1.4]]],
  E: [
    [
      [0.8, 0],
      [0, 0],
      [0, 1.4],
      [0.8, 1.4],
    ],
    [
      [0, 0.7],
      [0.7, 0.7],
    ],
  ],
};
const wideOf = (sign: string) => Math.max(...SHAPES[sign].flat().map(([x]) => x));
/** Room between two signs, as a share of their size. */
const ROOM = 0.5;

function draw(to: Picture, sign: string, left: number, size: number, thick: number) {
  for (const line of SHAPES[sign]) {
    const on = line.map(([x, y]): [number, number] => [
      left + x * size,
      to.height / 2 + (y - 0.7) * size,
    ]);
    stroke(to, on, thick);
  }
}
/** A word in the middle of a picture. A blank is as wide as a sign. */
function printed(word: string, size = 58): Picture {
  const to = blank();
  const wide = [...word].map((sign) => (sign === " " ? 1 : wideOf(sign)) * size + ROOM * size);
  let left = (WIDE - wide.reduce((a, b) => a + b, 0) + ROOM * size) / 2;
  [...word].forEach((sign, i) => {
    if (sign !== " ") draw(to, sign, left, size, 0.32 * size);
    left += wide[i];
  });
  return to;
}
/** The same signs, as the reader keeps them: half as large, with room on either side. */
const alphabet = (size: number): Alphabet =>
  Object.keys(SHAPES).map((sign) => {
    const width = Math.round(((wideOf(sign) + ROOM) * size) / 2);
    const own = blank(width, LINE.height);
    draw(own, sign, (ROOM * size) / 4, size / 2, 0.16 * size);
    return { sign, width, ink: soften(own, 1).ink };
  });
const sizes = [66, 58, 50].map(alphabet);
const word = printed("LIOHT");

describe("the eye", () => {
  it("finds ink on grey paper, wherever the greys lie", () => {
    const random = mulberry32(3);
    const faint = { ...word, ink: word.ink.map((v) => 0.3 + 0.25 * v + 0.05 * random()) };
    expect(likeness(eye(faint), eye(word))).toBeGreaterThan(0.95);
  });

  it("sees nothing on an empty sheet", () => {
    expect(eye(blank())).not.toContain(1);
  });

  it("calls the same picture the same, and another one no more alike than chance", () => {
    const seen = eye(word);
    expect(likeness(seen, seen)).toBeCloseTo(1, 12);
    const random = mulberry32(5);
    const noise = seen.map(() => (random() < 0.3 ? 1 : 0));
    expect(likeness(seen, noise)).toBeLessThan(0.02);
  });
});

describe("the reader", () => {
  it.each(["HOTEL", "LITHO", "TO LIE", "I", "T.O", "."])(
    "reads %s in the size that fits",
    (text) => {
      for (const size of [50, 58]) {
        const { text: heard, left } = read(eye(printed(text, size)), sizes);
        expect(heard).toBe(text);
        expect(left).toBeLessThan(0.1);
      }
    },
  );

  it("reads a word that stands two rows too low, and one with dust on it", () => {
    const low = blank();
    low.ink.set(word.ink.subarray(0, WIDE * (HIGH - 4)), 4 * WIDE);
    expect(read(eye(low), sizes).text).toBe("LIOHT");
    expect(read(eye(low), sizes).left).toBeLessThan(1.5 * read(eye(word), sizes).left);
    const random = mulberry32(9);
    const dusty = { ...word, ink: word.ink.slice() };
    for (let i = 0; i < 40; i++) stroke(dusty, [[WIDE * random(), HIGH * random()]], 6);
    expect(read(eye(dusty), sizes).text).toBe("LIOHT");
  });

  it("reads nothing where there is nothing", () => {
    expect(read(eye(blank()), sizes)).toEqual({ text: "", left: 1 });
  });

  it("takes a bar or a ring for what stands beside it", () => {
    for (const [seen, meant] of [
      ["LlGHT", "LIGHT"],
      ["HeIIo", "Hello"],
      ["2O26", "2026"],
      ["lsland", "lsland"],
      ["B0NES", "BONES"],
      ["3l4", "314"],
      ["Mk.01", "Mk.01"],
      ["I0", "I0"],
    ])
      expect(settled(seen)).toBe(meant);
  });

  it("does not quarrel about signs that look the same", () => {
    expect(sameWord("Hello", "HeIIo")).toBe(true);
    expect(sameWord("2026", "2O26")).toBe(true);
    expect(sameWord("LIGHT", "LIOHT")).toBe(false);
    expect(sameWord("THE HILT", "THEHILT")).toBe(true);
  });
});

function finish<R>(work: Generator<unknown, R>): R {
  let next = work.next();
  while (!next.done) next = work.next();
  return next.value;
}

// Every hand works in earnest, on whatever machine this is.
type Hand = {
  find(seen: Uint8Array): Generator<void, unknown>;
  happen(cause: unknown): Generator<void, Picture> | Picture;
};
describe("the hands", { timeout: 90_000 }, () => {
  const seen = eye(word);
  const result = <T>(come: Generator<void, T> | T): T =>
    come && typeof come === "object" && "next" in come ? finish(come) : (come as T);
  const least: Record<HandName, number> = {
    machine: 0.85,
    marbles: 0.85,
    sound: 0.85,
    glass: 0.9,
    life: 0.75,
    solid: 0.85,
  };
  /**
   * The causes, and the same with something done to them. What comes of a spoiled cause has to be
   * spoiled as well: a hand that passed on what it was given would not care.
   */
  const causes = {
    machine: () => {
      const { find, happen } = hands.machine;
      const cause = finish(find(seen));
      const { cams } = cause.works;
      const round = cams[0].map(() => cams[0][0]);
      const spoiled = { ...cause, works: { ...cause.works, cams: [round, cams[1], cams[2]] } };
      return [happen(cause), happen(spoiled as typeof cause)];
    },
    marbles: () => {
      const { find, happen } = hands.marbles;
      const cause = finish(find(seen));
      const now = cause.now.slice();
      now[0] += 1;
      return [happen(cause), happen({ ...cause, now })];
    },
    sound: () => {
      const { find, happen } = hands.sound;
      const cause = finish(find(seen));
      return [happen(cause), happen(cause.map((v, i) => (i < cause.length / 2 ? v : 0)))];
    },
    glass: () => {
      const { find, happen } = hands.glass;
      const cause = finish(find(seen));
      const thinner = cause.relief.map((z) => z / 3);
      return [happen(cause), happen({ ...cause, relief: thinner })];
    },
    life: () => {
      const { find, happen } = hands.life;
      const cause = finish(find(seen));
      const cells = cause.before.cells.map((on, i) => (i % cause.before.width < 30 ? on : 0));
      return [happen(cause), happen({ ...cause, before: { ...cause.before, cells } })];
    },
    solid: () => {
      const { find, happen } = hands.solid;
      const cause = finish(find(seen));
      const corners = cause.surface.corners.slice(0, cause.surface.corners.length / 2);
      return [happen(cause), happen({ ...cause, surface: { ...cause.surface, corners } })];
    },
  } satisfies Record<HandName, () => (Generator<void, Picture> | Picture)[]>;

  it.each(Object.keys(hands) as HandName[])("%s makes what it was given, and only so", (name) => {
    const [out, other] = causes[name]().map(result);
    expect([out.width, out.height]).toEqual([WIDE, HIGH]);
    expect(likeness(seen, eye(out))).toBeGreaterThan(least[name]);
    expect(read(eye(out), sizes).text).toBe("LIOHT");
    expect(likeness(eye(out), eye(other))).toBeLessThan(0.8);
  });

  it("shows its cause, and says something of it", () => {
    for (const name of ["marbles", "life"] as const) {
      const { cause, said, out } = finish(pass(name, word));
      // What is passed on is what came of the cause, to the last point.
      const hand = hands[name] as unknown as Hand;
      const made = result(hand.happen(finish(hand.find(seen))));
      expect(out.ink.every((v, i) => v === made.ink[i])).toBe(true);
      expect(said).toMatch(/\d/);
      expect(cause.ink.some((v) => v > 0.5)).toBe(true);
      const { width, height } = cause;
      if (height === HIGH && width === WIDE) expect(likeness(eye(cause), seen)).toBeLessThan(0.75);
    }
  });

  it("writes with a pen as thick as the strokes, however short they are", () => {
    const dots = blank();
    for (const x of [100, 200, 300, 400]) stroke(dots, [[x, 128]], 24);
    expect(finish(hands.machine.find(eye(dots))).thick).toBeCloseTo(24, -0.5);
    const { out } = finish(pass("machine", dots));
    expect(likeness(eye(dots), eye(out))).toBeGreaterThan(0.85);
  });

  it("leaves out what has no past that is found, instead of drawing it", () => {
    // A field of noise is hopeless, and a bar is easy.
    const random = mulberry32(9);
    const mixed = blank();
    const cells = Array.from({ length: 22 * 18 }, () => random() < 0.5);
    for (let y = 40; y < 220; y++)
      for (let x = 20; x < 240; x++)
        if (cells[Math.floor((y - 40) / 10) * 22 + Math.floor((x - 20) / 10)])
          mixed.ink[y * WIDE + x] = 1;
    stroke(
      mixed,
      [
        [420, 80],
        [420, 180],
      ],
      24,
    );
    const { out, said } = finish(pass("life", mixed));
    expect(said).toMatch(/For \d+ pieces? of the picture no past was found$/);
    const inkIn = (from: number, to: number) =>
      out.ink.reduce((sum, v, i) => sum + (i % WIDE >= from && i % WIDE < to ? v : 0), 0);
    expect(inkIn(0, 256)).toBe(0);
    expect(inkIn(256, WIDE)).toBeGreaterThan(1000);
  });
});

describe("the relay", { timeout: 90_000 }, () => {
  const run = (...job: Parameters<typeof relay>) => [...relay(...job)];
  const legsOf = (news: RelayNews[]): Leg[] =>
    news.flatMap((one) => (one.type === "leg" ? [one.leg] : []));

  it("gives each hand what the one before it made", () => {
    const legs = legsOf(run({ picture: word, order: ["machine", "glass"], sizes }));
    const alone = finish(pass("glass", legs[0].work!.out));
    // Not toEqual: to say how 131,072 numbers differ takes minutes.
    expect(legs[1].work!.out.ink.every((v, i) => v === alone.out.ink[i])).toBe(true);
    expect(legs[1].like).toBe(likeness(eye(legs[0].work!.out), eye(alone.out)));
    expect(legs.map(({ reading }) => reading!.text)).toEqual(["LIOHT", "LIOHT"]);
  });

  it("goes on with what there is if a hand can do nothing", () => {
    // A speck in the corner is under all that a sound can draw.
    const speck = blank();
    stroke(speck, [[0, 0]], 4);
    const [sound, solid] = legsOf(run({ picture: speck, order: ["sound", "solid"], sizes: [] }));
    expect(sound).toEqual({ work: null, like: 1, reading: null });
    expect(solid.work).not.toBeNull();
    expect(solid.like).toBeGreaterThan(0.6);
  });

  it("says so when there is nothing at all", () => {
    const legs = legsOf(run({ picture: blank(), order: ["life", "solid"], sizes }));
    for (const leg of legs) expect(leg).toMatchObject({ work: null, reading: { text: "" } });
  });

  it("reads a picture again that somebody has changed", () => {
    expect(run({ picture: printed("TOE"), order: [], sizes, reread: true })).toMatchObject([
      { type: "read", reading: { text: "TOE" } },
    ]);
  });
});
