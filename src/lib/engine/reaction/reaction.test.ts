import { describe, expect, it } from "vitest";
import { createClock } from "../ground/clock";
import { createGrowth, type Dish, emptyDish, step } from "./grow";
import { seedAt } from "./hands";
import { gather, layoutOf, placed } from "./layout";
import { type Ink, type Letter, lettersOf } from "./letters";
import { OTHERS, SCRIPT, SEEN } from "./recipe";
import { byRule, overlap, profileOf, wantedOf } from "./search";
import { type Seed, slopesOf, sow } from "./seeds";
import { seedWork } from "./work";

const box = { width: 30, height: 24 };
/** Numbers that look like chance and are the same every time. */
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const sum = (all: ArrayLike<number>) => Array.from(all).reduce((a, b) => a + b, 0);

/** Draws strokes, each through its points, with a round pen. */
function drawn(strokes: [number, number][][], width = 260, height = 160): Ink {
  const [ink, thick] = [new Uint8Array(width * height), 8];
  for (const stroke of strokes)
    for (const [n, [bx, by]] of stroke.entries()) {
      const [ax, ay] = stroke[Math.max(0, n - 1)];
      for (let i = 0; i < ink.length; i++) {
        const [x, y] = [i % width, Math.floor(i / width)];
        const size = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
        const part = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / size));
        const away = Math.hypot(x - ax - part * (bx - ax), y - ay - part * (by - ay));
        ink[i] = Math.max(ink[i], 255 * Math.min(1, Math.max(0, thick / 2 + 0.5 - away)));
      }
    }
  return { ink, width, height, thick };
}

describe("the reaction", () => {
  it("leaves a dish as it is where there is no catalyst", () => {
    const [now, next] = [emptyDish(box), emptyDish(box)];
    step(box, SCRIPT, now, next);
    for (const food of next.food) expect(food).toBeCloseTo(1, 6);
    expect(sum(next.catalyst)).toBe(0);
  });

  it("only turns food into catalyst, and makes none of nothing", () => {
    const still = { feed: 0, kill: 0 };
    let [now, next] = [sow(box, [[10, 12, 20, 12]]), emptyDish(box)];
    const all = ({ food, catalyst }: Dish) => sum(food) + sum(catalyst);
    const before = all(now);
    const eaten = sum(now.food);
    for (let n = 0; n < 4; n++) {
      step(box, still, now, next);
      [now, next] = [next, now];
    }
    expect(sum(now.food)).toBeLessThan(eaten - 5);
    expect(all(now)).toBeCloseTo(before, 2);
  });

  it("stays between nothing and all with every recipe, however much lies there", () => {
    const roll = dice(7);
    for (const recipe of [
      SCRIPT,
      ...OTHERS,
      { feed: 0.1, kill: 0.045 },
      { feed: 0.01, kill: 0.07 },
    ]) {
      let [now, next] = [emptyDish(box), emptyDish(box)];
      for (let y = 1; y < box.height - 1; y++)
        for (let x = 1; x < box.width - 1; x++) now.catalyst[y * box.width + x] = roll();
      for (let n = 0; n < 600; n++) {
        step(box, recipe, now, next);
        [now, next] = [next, now];
      }
      expect(Math.min(...now.food)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...now.food)).toBeLessThanOrEqual(1.000001);
      expect(Math.min(...now.catalyst)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...now.catalyst)).toBeLessThan(1);
      // Neighbours that take turns would be the sums going wrong, and no pattern of the reaction.
      for (let i = 12 * box.width + 2; i < 13 * box.width - 3; i++) {
        const [a, b, c] = [now.food[i - 1], now.food[i], now.food[i + 1]];
        expect(Math.abs(a - 2 * b + c)).toBeLessThan(0.25);
      }
    }
  });

  it("goes as far in strides as it does step by step", () => {
    const start = sow(box, [[10, 12, 19, 10]]);
    const end = createGrowth(box, SCRIPT, 50).forth(start);
    let [now, next] = [start, emptyDish(box)];
    for (let n = 0; n < 50; n++) {
      step(box, SCRIPT, now, next);
      [now, next] = [next, now];
    }
    expect(Array.from(end)).toEqual(Array.from(now.catalyst));
  });

  it("finds its way back to what is to blame", () => {
    const roll = dice(3);
    const term = 30;
    const start = sow(box, [
      [9, 12, 15, 10],
      [19, 13, 20, 15],
    ]);
    const growth = createGrowth(box, SCRIPT, term);
    const weight = Float64Array.from({ length: box.width * box.height }, () => roll() - 0.5);
    const worth = (dish: Dish) =>
      growth.forth(dish).reduce((all, much, i) => all + weight[i] * much, 0);
    worth(start);
    const blame = growth.back(weight);
    let most = 0;
    for (const part of ["food", "catalyst"] as const)
      for (const i of [12 * box.width + 12, 10 * box.width + 16, 14 * box.width + 20]) {
        const nudged = [0.01, -0.01].map((by) => {
          const dish = { food: start.food.slice(), catalyst: start.catalyst.slice() };
          dish[part][i] += by;
          return worth(dish);
        });
        const slope = (nudged[0] - nudged[1]) / 0.02;
        most = Math.max(most, Math.abs(slope));
        expect(Math.abs(blame[part][i] - slope)).toBeLessThan(0.02 * Math.abs(slope) + 2e-3);
      }
    expect(most).toBeGreaterThan(0.1);
  });

  it("keeps a line as thick as it is, and lets it grow at its ends alone", () => {
    const wide = { width: 70, height: 40 };
    const [x, y] = [35, 20];
    const reach = (term: number) => {
      const end = createGrowth(wide, SCRIPT, term).forth(sow(wide, [[x - 6, y, x + 6, y]]));
      const far = (stride: number) => {
        let n = 0;
        while (end[y * wide.width + x + n * stride] > SEEN) n++;
        return n;
      };
      return [far(1), far(wide.width)];
    };
    const [[long, thick], [longer, same]] = [reach(500), reach(1000)];
    expect(longer).toBeGreaterThanOrEqual(long + 3);
    expect(same).toBe(thick);
  });
});

describe("seeds", () => {
  it("take the place of half of the food, and no more where two lie on each other", () => {
    const one = sow(box, [[8, 12, 20, 12]]);
    const two = sow(box, [
      [8, 12, 20, 12],
      [8, 12, 20, 12],
    ]);
    const middle = 12 * box.width + 14;
    expect(one.catalyst[middle]).toBe(0.5);
    expect(one.food[middle]).toBe(0.5);
    expect(two.catalyst[middle]).toBe(0.5);
    expect(one.catalyst[middle + 4 * box.width]).toBe(0);
  });

  it("know which way to go", () => {
    const roll = dice(11);
    const size = box.width * box.height;
    const blame = {
      food: Float64Array.from({ length: size }, () => roll() - 0.5),
      catalyst: Float64Array.from({ length: size }, () => roll() - 0.5),
    };
    // Two that lie across each other, and one that is no more than a point.
    const seeds: Seed[] = [
      [8.2, 9.1, 17.3, 14.6],
      [9.4, 15.2, 16.1, 9.7],
      [22.3, 8.4, 22.3, 8.4],
    ];
    const worth = (all: Seed[]) => {
      const { food, catalyst } = sow(box, all);
      return food.reduce(
        (n, much, i) => n + much * blame.food[i] + catalyst[i] * blame.catalyst[i],
        0,
      );
    };
    const slopes = slopesOf(box, seeds, blame);
    for (const n of [0, 1])
      for (const k of [0, 1, 2, 3]) {
        const moved = [1e-3, -1e-3].map((by) =>
          worth(
            seeds.map((seed, m) => seed.map((v, j) => (m === n && j === k ? v + by : v)) as never),
          ),
        );
        expect(slopes[n][k]).toBeCloseTo((moved[0] - moved[1]) / 2e-3, 2);
      }
    const along = [1e-3, -1e-3].map((by) =>
      worth([...seeds.slice(0, 2), [22.3 + by, 8.4, 22.3 + by, 8.4]]),
    );
    expect(slopes[2][0] + slopes[2][2]).toBeCloseTo((along[0] - along[1]) / 2e-3, 2);
  });
});

describe("a word for the dish", () => {
  it("cuts the strokes at their corners", () => {
    const { letters } = lettersOf(
      drawn([
        [
          [40, 30],
          [40, 110],
          [90, 110],
        ],
      ]),
      2,
    );
    expect(letters).toHaveLength(1);
    const [{ lines, pieces, width, height }] = letters;
    expect(lines).toHaveLength(1);
    const turn = pieces.find(({ joined }) => joined[1])!.line.at(-1)!;
    expect(pieces.every(({ line }) => line.length <= 26)).toBe(true);
    // The corner is where one piece ends and the next begins, and it lies low and to the left.
    const corner = pieces.flatMap(({ line }) => [line[0], line.at(-1)!]);
    expect(corner.some(([x, y]) => x < 17 && y > height - 18)).toBe(true);
    expect(turn[0]).toBeLessThan(width);
  });

  it("sets letters so far apart that they leave each other alone", () => {
    const { letters } = lettersOf(
      drawn([
        [
          [40, 30],
          [40, 110],
        ],
        [
          [54, 30],
          [54, 110],
        ],
        [
          [160, 30],
          [160, 110],
        ],
      ]),
      2,
    );
    const at = letters.map(({ left, lines }) => left + lines[0][0][0]);
    expect(at[1] - at[0]).toBeGreaterThanOrEqual(15);
    expect(at[1] - at[0]).toBeLessThan(18);
    expect(at[2] - at[1]).toBeCloseTo(53, -0.5);
  });

  it("gives the dot of an i room to grow round", () => {
    const { letters } = lettersOf(
      drawn([
        [
          [60, 50],
          [60, 110],
        ],
        [
          [60, 34],
          [60, 35],
        ],
      ]),
      2,
    );
    expect(letters).toHaveLength(1);
    const [{ lines, dots }] = letters;
    const [dot, stem] = [lines[dots.indexOf(true)], lines[dots.indexOf(false)]];
    const top = Math.min(...stem.map(([, y]) => y));
    expect(top - Math.max(...dot.map(([, y]) => y))).toBeGreaterThan(13);
  });

  it("lets the one with more count where two sheets overlap", () => {
    const sheet = { width: 2, height: 1, lines: [], dots: [], pieces: [] };
    const letters = [0, 1].map((left): Letter => ({ ...sheet, left, top: 0 }));
    const layout = { width: 4, height: 1, left: 0, top: 0 };
    expect([
      ...gather(layout, letters, [
        [3, 2],
        [1, 5],
      ]),
    ]).toEqual([3, 2, 5, 0]);
    expect([...gather(layout, letters, [null, [1, 5]])]).toEqual([0, 1, 5, 0]);
  });

  it("knows nothing of an empty drawing", () => {
    expect(lettersOf(drawn([]), 2).letters).toEqual([]);
  });

  it("lies in the middle of a dish of the shape of the stage, every letter in its place", () => {
    const word = lettersOf(
      drawn([
        [
          [40, 30],
          [40, 110],
        ],
        [
          [160, 30],
          [160, 110],
        ],
      ]),
      2,
    );
    const layout = layoutOf(word, 1.6);
    expect(layout.width / layout.height).toBeCloseTo(1.6, 1);
    expect(Math.abs(layout.width - 2 * layout.left - word.width)).toBeLessThan(2);
    const sheets = word.letters.map(({ width, height, lines }) => {
      const sheet = new Float32Array(width * height);
      const [x, y] = lines[0][5].map(Math.round);
      sheet[y * width + x] = 1;
      return sheet;
    });
    const all = gather(layout, word.letters, sheets);
    const marks = [...all].flatMap((v, i) => (v ? [i] : []));
    const spots = placed(
      layout,
      word.letters,
      word.letters.map(({ lines }): Seed[] => [[...lines[0][5], ...lines[0][9]]]),
    );
    expect(marks).toHaveLength(2);
    marks.sort((a, b) => (a % layout.width) - (b % layout.width));
    for (const [n, i] of marks.entries()) {
      expect(Math.abs((i % layout.width) - spots[n][0])).toBeLessThanOrEqual(0.5);
      expect(Math.abs(Math.floor(i / layout.width) - spots[n][1])).toBeLessThanOrEqual(0.5);
    }
  });
});

describe("the search", () => {
  const corner = (): Letter =>
    lettersOf(
      drawn([
        [
          [40, 30],
          [40, 84],
          [84, 84],
        ],
      ]),
      2,
    ).letters[0];

  it("says how much two drawings have in common", () => {
    expect(overlap([0, 1, 1, 0], [0, 1, 1, 0])).toBe(1);
    expect(overlap([1, 1, 0, 0], [0, 1, 1, 0])).toBeCloseTo(1 / 3, 9);
    expect(overlap([1, 0], [0, 1])).toBe(0);
  });

  it("wants a line as the reaction keeps it, and a dot round", () => {
    const profile = profileOf(SCRIPT, 300);
    const letter = corner();
    const wanted = wantedOf(letter, profile);
    const [x, y] = letter.lines[0][6].map(Math.round);
    expect(wanted[y * letter.width + x]).toBeGreaterThan(SEEN);
    expect(wanted[y * letter.width + x - 6]).toBeLessThan(SEEN);
    expect(profile.line(20)).toBe(0);
    // All around a dot there is food, and so it grows wider than a line.
    expect(profile.dot(4)).toBeGreaterThan(profile.line(4));
  });

  it("lays seeds by rule so that their ends would just meet", () => {
    const letter = corner();
    const [near, far] = [byRule(letter, 400, 0.2), byRule(letter, 400, 1)];
    const long = (seeds: Seed[]) => sum(seeds.map(([a, b, c, d]) => Math.hypot(c - a, d - b)));
    expect(near).toHaveLength(letter.pieces.length);
    expect(long(far)).toBeLessThan(long(near) - 4);
  });

  it("finds seeds that grow into the letter, better than any rule, and tells of every better try", () => {
    const [letter, term] = [corner(), 200];
    const [first, ...news] = seedWork({ letter, recipe: SCRIPT, term });
    if (first.type !== "wanted") throw new Error("in the wrong order");
    const grow = (seeds: Seed[]) => createGrowth(letter, SCRIPT, term).forth(sow(letter, seeds));
    const wrong = (grown: Float32Array) =>
      grown.reduce((all, much, i) => all + (much - first.wanted[i]) ** 2, 0);
    const tries = news.map((found) => {
      if (found.type !== "try") throw new Error("nothing was tried");
      return found;
    });
    for (const [n, { grown }] of tries.entries())
      if (n) expect(wrong(grown)).toBeLessThan(wrong(tries[n - 1].grown));
    const best = tries[tries.length - 1];
    for (const trust of [0, 0.25, 0.5, 0.75, 1])
      expect(wrong(best.grown)).toBeLessThan(0.8 * wrong(grow(byRule(letter, term, trust))));
    expect(best.overlap).toBeGreaterThan(0.85);
    // What it says has grown is what grows.
    expect(Array.from(grow(best.seeds))).toEqual(Array.from(best.grown));
  }, 180_000);
});

describe("the time on the dish", () => {
  const course = { term: 100, end: 1000, hold: 2, later: 4 };

  it("begins anew once the end has been seen, if it is asked to", () => {
    const clock = createClock({ ...course, again: 3 });
    clock.set(900);
    clock.play();
    clock.pass(9, 50);
    clock.pass(2.9, 50);
    expect([clock.step, clock.going]).toEqual([1000, true]);
    clock.pass(0.2, 50);
    clock.pass(1, 50);
    expect(clock.step).toBe(50);
    // And the word is left to stand again.
    clock.pass(9, 50);
    clock.pass(1.9, 50);
    clock.pass(0, 50);
    expect(clock.step).toBe(100);
    // Whoever stops it at the end has it stay there.
    clock.set(1000);
    clock.stop();
    clock.pass(9, 50);
    expect(clock.step).toBe(1000);
  });

  it("stands still at the word, and then hurries on to the end", () => {
    const clock = createClock(course);
    clock.pass(1, 50);
    expect(clock.step).toBe(0);
    clock.play();
    clock.pass(1, 50);
    expect(clock.step).toBe(50);
    clock.pass(9, 50);
    expect(clock.step).toBe(100);
    clock.pass(1.5, 50);
    clock.pass(0.6, 50);
    expect(clock.step).toBe(100);
    clock.pass(1, 50);
    expect(clock.step).toBe(300);
    clock.pass(9, 50);
    expect(clock.step).toBe(1000);
    expect(clock.going).toBe(false);
    clock.play();
    expect(clock.step).toBe(0);
  });

  it("does not hold up whoever goes on from the word", () => {
    const clock = createClock(course);
    clock.set(100);
    clock.play();
    clock.pass(0.1, 50);
    expect(clock.step).toBe(120);
    clock.set(-5);
    expect(clock.step).toBe(0);
    clock.set(5000);
    expect(clock.step).toBe(1000);
  });
});

describe("a hand", () => {
  it("takes the seed that lies nearest, and none that is far", () => {
    const seeds: Seed[] = [
      [10, 10, 20, 10],
      [10, 16, 20, 16],
    ];
    expect(seedAt(seeds, [15, 12])).toBe(0);
    expect(seedAt(seeds, [22, 15])).toBe(1);
    expect(seedAt(seeds, [15, 30])).toBe(null);
    // Beside the end of a seed, and not beside the line that it is a part of.
    expect(seedAt(seeds, [28, 10])).toBe(null);
    expect(seedAt([], [0, 0])).toBe(null);
  });
});
