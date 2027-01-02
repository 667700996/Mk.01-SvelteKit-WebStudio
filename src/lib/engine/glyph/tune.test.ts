import { describe, expect, it } from "vitest";
import { TUNINGS } from "./chords";
import { between } from "../between";
import { distances } from "./distance";
import { discover, modes, type Level } from "./membrane";
import { inlay, loops, simplify, toSvg } from "../ground/outline";
import { bends, solveSkins, type Bend, type Skin, type SkinJob } from "./skins";
import { polygonLevel } from "./twins";
import { check, crossings, cut, mistuned, slopesOf, tune, type Tuning } from "./tune";

// Every one of these solves dozens of drums.

const { PI, abs, hypot, max, min, sqrt } = Math;

/** Draws a level as a font would: opaque inside, and soft over one pixel at the edge. */
function draw(level: Level, width: number, height: number) {
  return Uint8Array.from({ length: width * height }, (_, i) => {
    const y = Math.floor(i / width);
    return 255 * min(1, max(0, level(i - y * width, y) + 0.5));
  });
}

/** A letter C of sorts, in pixels: a ring with a gap on its right. */
const ring: Level = (x, y) => {
  const [u, v] = [x - 130, y - 130];
  const band = 22 - abs(hypot(u, v) - 78);
  return min(band, max(-u, abs(v) - 34));
};
const [ACROSS, DOWN, FINER] = [260, 260, 4];
const nobody = new Uint8Array(ACROSS * DOWN);
const letter = cut(draw(ring, ACROSS, DOWN), nobody, ACROSS, DOWN, FINER);

describe("distances", () => {
  it("measure to the edge of a disc from both sides, between the pixels too", () => {
    const disc: Level = (x, y) => 30.3 - hypot(x - 50.2, y - 49.6);
    const field = distances(draw(disc, 100, 100), 100, 100);
    for (let y = 0; y < 100; y++)
      for (let x = 0; x < 100; x++)
        // The very middle is as far from the far side as from the near one.
        if (hypot(x - 50, y - 50) > 2)
          expect(abs(field[y * 100 + x] - disc(x, y))).toBeLessThan(0.75);
  });

  it("are read between the points, and held at the rim", () => {
    const read = between([0, 1, 2, 3], 2, 2);
    expect(read(0.5, 0.5)).toBeCloseTo(1.5, 12);
    expect(read(-5, 0)).toBe(0);
    expect(read(9, 9)).toBeCloseTo(3, 2);
  });
});

describe("the slope of a pitch", () => {
  it.each([1, 2.5])(
    "is what a small push of the outline does to it, at a level %d times as steep",
    (steep) => {
      const { width, height } = letter;
      // A push that is stronger on one side than on the other.
      const bump = (x: number, y: number) => 0.6 + 0.4 * Math.sin(x / 9) * Math.cos(y / 7);
      const pushed = (by: number) => {
        const level: Level = (x, y) => steep * letter.own(x, y) + by * bump(x, y);
        const [skin] = discover(level, width, height);
        return { level, skin, found: modes(skin, 3) };
      };
      const now = pushed(0);
      const at = crossings(now.skin, now.level, width, height);
      const [more, less] = [pushed(0.02 * steep), pushed(-0.02 * steep)];
      for (let k = 0; k < 3; k++) {
        const slope = slopesOf(now.found, k, at);
        const foretold = at.reduce((sum, { x, y }, i) => sum + slope[i] * bump(x, y), 0);
        const seen = Math.log(more.found.values[k] / less.found.values[k]) / 2 / 0.04 / steep;
        expect(foretold).toBeLessThan(0); // a larger drum is a lower one
        expect(abs(foretold / seen - 1)).toBeLessThan(0.03);
      }
    },
  );
});

describe("a letter", () => {
  const bend = (ratios: readonly number[], from = letter) => {
    const rounds: Tuning[] = [...tune(from, ratios)];
    return { first: rounds[0], last: rounds[rounds.length - 1], rounds };
  };

  it("is bent until its lowest pitches make the chord", () => {
    for (const { ratios } of [...TUNINGS.major, ...TUNINGS.minor]) {
      const { first, last } = bend(ratios);
      expect(first.cents).toBeGreaterThan(200);
      expect(last.cents).toBeLessThan(1.5);
      const [a, b, c] = Array.from(modes(last.skin, 3).values, sqrt);
      expect(b / a).toBeCloseTo(ratios[1] / ratios[0], 2);
      expect(c / a).toBeCloseTo(ratios[2] / ratios[0], 2);
      // And it is still that letter: nowhere has it moved by half a stroke.
      expect(last.moved).toBeLessThan(5.5);
    }
  });

  it("is in tune on a finer grid as well, where it was never solved before", () => {
    const { last } = bend([4, 5, 6]);
    const finer: Level = (x, y) => last.level((x + 0.5) / 2 - 0.5, (y + 0.5) / 2 - 0.5);
    const [skin] = discover(finer, 2 * letter.width, 2 * letter.height);
    expect(skin.size).toBeGreaterThan(3.8 * last.skin.size);
    expect(mistuned(modes(skin, 3).values, [4, 5, 6])).toBeLessThan(3);
  });

  it("is so even where its own grid is far out, at a sharp notch", () => {
    // An M, whose two narrow slits end between the grid points.
    const m: [number, number][] = [
      [0, 0],
      [66, 0],
      [104, 130],
      [142, 0],
      [208, 0],
      [208, 200],
      [156, 200],
      [156, 40],
      [118, 200],
      [90, 200],
      [52, 40],
      [52, 200],
      [0, 200],
    ];
    const shape = polygonLevel(m);
    const [w, h] = [320, 312];
    const cutting = cut(
      draw((x, y) => shape(x - 56.3, y - 56.2), w, h),
      new Uint8Array(w * h),
      w,
      h,
      FINER,
    );
    const { first, last } = bend([10, 12, 15], cutting);
    expect(first.cents).toBeGreaterThan(200);
    expect(check(last, cutting, [10, 12, 15])).toBeLessThan(3);
  });

  it("gets nearer in every round", () => {
    const { rounds } = bend([10, 12, 15]);
    expect(rounds.length).toBeGreaterThan(5);
    // A round that keeps its number is a finer grid's word on the one before, which may be worse.
    for (let i = 1; i < rounds.length; i++)
      if (rounds[i].round > rounds[i - 1].round)
        expect(rounds[i].cents).toBeLessThanOrEqual(rounds[i - 1].cents * 1.02);
  });

  it("stays clear of its neighbour", () => {
    // A wall right behind the ring, where the lowest pitch would like to swell.
    const wall: Level = (x) => 24 - x;
    const crowded = cut(draw(ring, ACROSS, DOWN), draw(wall, ACROSS, DOWN), ACROSS, DOWN, FINER);
    const { last } = bend([4, 5, 6], crowded);
    for (const cell of last.skin.cells) expect(cell % letter.width).toBeGreaterThan(24 / FINER + 1);
    expect(last.cents).toBeLessThan(20);
  });

  it("closes a slit that the grid cannot measure, and leaves a wider one", () => {
    const slit =
      (wide: number): Level =>
      (x, y) =>
        min(ring(x, y), max(abs(x - 52) - wide / 2, abs(y - 130) - 40));
    const middle = (wide: number) =>
      cut(draw(slit(wide), ACROSS, DOWN), nobody, ACROSS, DOWN, FINER).own(12.6, 32);
    expect(middle(4)).toBeGreaterThan(1);
    expect(middle(12)).toBeLessThan(-1);
  });

  it("gives up with its best shape when a chord is out of reach", () => {
    const { first, last, rounds } = bend([1, 1.5, 2]);
    expect(last.cents).toBeLessThan(first.cents / 3);
    // Some steps went too far, and shorter ones were tried from the same place.
    expect(last.round).toBeGreaterThan(rounds.length - 1);
    expect(last.cents).toBeGreaterThan(100);
    expect(discover(last.level, letter.width, letter.height)).toHaveLength(1);
  });
});

/** All that is ever said of a word: every skin as it is drawn, and then the bending of each. */
const allOf = (job: SkinJob) => {
  const drawn = [...solveSkins(job)] as Skin[];
  return [
    ...drawn,
    ...drawn.filter(bends).flatMap(({ index }) => [...solveSkins({ ...job, bend: index })]),
  ];
};

it("keeps two letters apart that both swell into the gap between them", () => {
  const [width, height] = [126, 65];
  // The second ring is turned round, so that the backs of both face each other.
  const two: Level = (x, y) => max(ring(250 - x, y), ring(x - 204, y));
  const alpha = draw(two, width * FINER, height * FINER);
  const chords = [{ from: 0, to: width, ratios: [4, 5, 6] }];
  const picture = alpha.slice();
  const bent = new Map<number, Bend>();
  for (const news of allOf({ alpha, width, height, finer: FINER, wanted: 3, chords })) {
    if (news.type !== "bend") continue;
    const before = bent.get(news.index)?.alpha ?? news.was!;
    inlay(picture, width * FINER, news, before, news.alpha);
    bent.set(news.index, news);
  }
  expect(bent.size).toBe(2);
  const read = between(picture, width * FINER, height * FINER);
  const level: Level = (x, y) => read((x + 0.5) * FINER - 0.5, (y + 0.5) * FINER - 0.5) - 127.5;
  expect(discover(level, width, height)).toHaveLength(2);
  // The outlines as they are to be cut: as many as there were.
  const outlines = (from: Uint8Array) => loops(from, width * FINER, height * FINER).length;
  expect(outlines(picture)).toBe(outlines(alpha));
});

it("hands over every letter as it was, and then as it became", () => {
  const [width, height] = [130, 65];
  const two: Level = (x, y) => max(ring(x, y), ring(x - 250, y));
  const alpha = draw(two, width * FINER, height * FINER);
  const chords = [
    { from: 0, to: 64, ratios: [4, 5, 6] },
    { from: 64, to: 130, ratios: [10, 12, 15] },
  ];
  const news = allOf({ alpha, width, height, finer: FINER, wanted: 12, chords });
  const skins = news.filter((one): one is Skin => one.type === "skin");
  expect(skins.map(({ index, tuned }) => [index, !!tuned])).toEqual([
    [0, false],
    [1, false],
    [0, true],
    [1, true],
  ]);
  skins.slice(2).forEach(({ values, tuned, cells, counted }, i) => {
    // The letter's own grid is a little out, by as much as the finer one has shown.
    expect(mistuned(values, chords[i].ratios)).toBeLessThan(10);
    expect(tuned!.cents).toBeLessThan(3);
    expect(counted).toBe(values.length);
    // Counted in the word again, and every note has a place of its own on the skin.
    const middle = cells.reduce((sum, cell) => sum + (cell % width), 0) / cells.length;
    expect(abs(middle - (32 + 62.5 * i))).toBeLessThan(8);
    expect(new Set(tuned!.spots).size).toBe(3);
    for (const spot of tuned!.spots) expect(cells).toContain(spot);
  });
  const bent = news.filter((one): one is Bend => one.type === "bend");
  expect(bent[0].was).toHaveLength(bent[0].width * bent[0].height);
  expect(bent[1].was).toBeUndefined();

  // What was drawn is what was solved: a skin found in the last picture has the chord.
  [0, 1].forEach((index) => {
    const { width: w, height: h, alpha: seen } = bent.findLast((one) => one.index === index)!;
    const read = between(seen, w, h);
    const level: Level = (x, y) => read((x + 0.5) * FINER - 0.5, (y + 0.5) * FINER - 0.5) - 127.5;
    const [skin] = discover(level, w / FINER, h / FINER);
    expect(mistuned(modes(skin, 3).values, chords[index].ratios)).toBeLessThan(12);
  });
});

describe("the outline", () => {
  it("runs round a ring and its hole, in opposite directions", () => {
    const annulus: Level = (x, y) => min(40 - hypot(x - 50, y - 50), hypot(x - 50, y - 50) - 20);
    const found = loops(draw(annulus, 101, 101), 101, 101);
    const areas = found.map((loop) =>
      loop.reduce((sum, [x, y], i) => {
        const [u, v] = loop[(i + 1) % loop.length];
        return sum + (x * v - u * y) / 2;
      }, 0),
    );
    expect(areas).toHaveLength(2);
    const [small, large] = areas.toSorted((a, b) => abs(a) - abs(b));
    expect(abs(large)).toBeCloseTo(PI * 1600, -2);
    expect(abs(small)).toBeCloseTo(PI * 400, -2);
    expect(small * large).toBeLessThan(0);
    const [loop] = found;
    const short = simplify(loop, 0.2);
    expect(short.length).toBeLessThan(loop.length / 4);
    for (const [x, y] of short) expect(loop).toContainEqual([x, y]);
  });

  it("is drawn to size", () => {
    const box: Level = (x, y) => min(x - 9.5, 50.5 - x, y - 19.5, 40.5 - y);
    const svg = toSvg(draw(box, 80, 60), 80, 60, 200);
    expect(svg).toContain('width="200.00mm"');
    expect(
      toSvg(
        draw((x, y) => box(y, x), 60, 80),
        60,
        80,
        200,
      ),
    ).toContain('height="200.00mm"');
    expect(Number(/height="([\d.]+)mm"/.exec(svg)![1])).toBeCloseTo((200 * 21) / 41, 0);
  });
});
