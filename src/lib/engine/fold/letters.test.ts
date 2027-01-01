import { describe, expect, it } from "vitest";
import { finish } from "../../../unit";
import type { Point } from "../ground/planar";
import { strokesOf } from "./alphabet";
import { survey } from "./corridors";
import { linesOf } from "./creases";
import { HANDS, hangul, heightOf } from "./hangul";
import { glyphs, onGrid, sheetOf, sheetsFor, traced } from "./letters";
import { outlined, PEN } from "./pen";
import { fold } from "./search";
import { areaOf, type Shape, sidesOf, tight } from "./shape";

const lengthOf = (strokes: readonly (readonly number[])[]) =>
  strokes.reduce((sum, stroke) => {
    for (let i = 2; i < stroke.length; i += 2)
      sum += Math.hypot(stroke[i] - stroke[i - 2], stroke[i + 1] - stroke[i - 1]);
    return sum;
  }, 0);

describe("the pen", () => {
  it("leaves a rectangle for a line, and one hole for a ring", () => {
    const [bar] = outlined([[0, 0, 8, 0]])!;
    expect(areaOf(bar)).toBeCloseTo((8 + 2 * PEN) * 2 * PEN, 9);
    const ring = outlined([[0, 0, 6, 0, 6, 6, 0, 6, 0, 0]])!;
    expect(ring.map((loop) => Math.sign(areaOf(loop))).sort()).toEqual([-1, 1]);
    // Outside a square of 8.5, inside one of 3.5.
    expect(ring.reduce((sum, loop) => sum + areaOf(loop), 0)).toBeCloseTo(8.5 ** 2 - 3.5 ** 2, 9);
  });

  it("finds the crossing of two strokes, and lets strokes apart be apart", () => {
    const cross = outlined([
      [0, 5, 10, 5],
      [5, 0, 5, 10],
    ])!;
    expect(cross).toHaveLength(1);
    expect(cross[0]).toHaveLength(12);
    expect(
      outlined([
        [0, 0, 5, 0],
        [0, 9, 5, 9],
      ]),
    ).toHaveLength(2);
  });

  it("refuses a corner that is too tight for it", () => {
    expect(outlined([[0, 0, 6, 0, 6, 1, 0, 1, 0, 0]])).toBeNull();
  });
});

describe("letters", () => {
  const [hand] = HANDS;

  it("draws every capital, figure and sign with room for a fold between any two edges", () => {
    for (const sign of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:!?-+=/'") {
      const loops = outlined(strokesOf(sign, 10, hand)!)!;
      expect(loops, sign).not.toBeNull();
      const [glyph] = glyphs(sign, "");
      expect(tight(sheetOf([glyph], [3], 2), 0.2), sign).toEqual([]);
    }
  });

  it("leaves accents out, and takes small letters for capitals", () => {
    expect(strokesOf("é", 10, hand)).toEqual(strokesOf("E", 10, hand));
    expect(strokesOf("q", 10, hand)).toEqual(strokesOf("Q", 10, hand));
    expect(strokesOf("ß", 10, hand)).toBeNull();
    expect(strokesOf("字", 10, hand)).toBeNull();
  });

  it.each(HANDS)("puts together all 11,172 syllables, none like another, in hand %#", (hand) => {
    const seen = new Set<string>();
    for (let code = 0xac00; code <= 0xd7a3; code++) {
      const syllable = String.fromCodePoint(code);
      // Never lower than a capital.
      const height = Math.max(10, heightOf(syllable, hand));
      const strokes = hangul(syllable, height, hand)!;
      seen.add(JSON.stringify(strokes));
      const ys = strokes.flatMap((stroke) => stroke.filter((_, i) => i % 2));
      expect(Math.min(...ys), syllable).toBeGreaterThanOrEqual(0);
      expect(Math.max(...ys), syllable).toBeLessThanOrEqual(height);
      if (code % 7 === 0) expect(outlined(strokes), syllable).not.toBeNull();
    }
    expect(seen.size).toBe(11172);
  });

  it("gives a syllable more room if its neighbour needs it", () => {
    const low = heightOf("나", hand);
    expect(heightOf("꽃", hand)).toBeGreaterThan(low);
    expect(lengthOf(hangul("나", low + 8, hand)!)).toBeGreaterThan(
      lengthOf(hangul("나", low, hand)!),
    );
    expect(heightOf("A", hand)).toBe(0);
    expect(hangul("가나", 10, hand)).toBeNull();
  });

  it("tries Hangul in every hand, other signs in one, and nothing for nothing", () => {
    expect(new Set(sheetsFor("빛", "").map(({ loops }) => JSON.stringify(loops))).size).toBe(3);
    expect(sheetsFor("I", "")).toHaveLength(1);
    // Two letters have one gap, and there are eight of those.
    const widths = sheetsFor("IT", "").map(({ width }) => width);
    expect(new Set(widths).size).toBe(8);
    expect(sheetsFor("나무", "")[0].height).toBeGreaterThan(sheetsFor("IT", "")[0].height);
    expect(sheetsFor("  ", "")).toEqual([]);
  });

  it("sets a word with even gaps and with uneven ones by turns, and no sheet twice", () => {
    const sheets = sheetsFor("LILI", "");
    expect(new Set(sheets.map(({ loops }) => JSON.stringify(loops))).size).toBe(20);
    const gapsOf = ({ loops }: Shape) => {
      const spans = loops.map((loop) => loop.map(([x]) => x));
      return spans.slice(1).map((xs, i) => Math.min(...xs) - Math.max(...spans[i]));
    };
    const [even, uneven] = sheets.map(
      (sheet) => new Set(gapsOf(sheet).map((gap) => gap.toFixed(6))),
    );
    expect(even.size).toBe(1);
    expect(uneven.size).toBe(3);
  });

  it("leaves a sheet once the solver has given up on it twice", () => {
    const steps = [...fold(survey(linesOf(sheetsFor("봄날", "")[0])))];
    expect(steps.at(-1)!.roots).toBe(2);
    expect(steps.at(-1)!.conflicts).toBeGreaterThan(1000);
  });

  it("has a second N, for words that do not fold with the first", () => {
    const forms = new Set(
      sheetsFor("IN", "").map(({ loops }) =>
        JSON.stringify(loops[1].map(([x, y]) => [x - loops[1][0][0], y])),
      ),
    );
    expect(forms.size).toBe(2);
    const works = (word: string, k: number) => {
      try {
        return !!finish(fold(survey(linesOf(sheetsFor(word, "")[k]))));
      } catch {
        return false;
      }
    };
    expect([works("MORNING", 0), works("MORNING", 1)]).toEqual([false, true]);
  });

  it("lays signs side by side, with a wider gap for a space", () => {
    const [near, apart] = ["IT", "I T"].map((word) => sheetOf(glyphs(word, ""), [3], 2));
    expect(apart.width - near.width).toBeCloseTo(3, 9);
    expect(near.height).toBeCloseTo(10 + 2 * PEN + 4, 9);
    const { loops } = near;
    const xs = loops.flat().map(([x]) => x);
    expect(Math.min(...xs)).toBeCloseTo(2, 9);
    expect(Math.max(...xs)).toBeCloseTo(near.width - 2, 9);
  });
});

describe("a contour traced again", () => {
  it("takes the corners that are there, and only those", () => {
    const square: Point[] = [
      [0.1, 0.05],
      [7.9, 0.1],
      [8, 8.1],
      [0, 7.95],
    ];
    const loop = traced(square)!;
    expect(new Set(loop.map(String))).toEqual(new Set(["0,0", "8,0", "8,8", "0,8"]));
    expect(areaOf(loop)).toBe(64);
  });

  it("makes a few straight edges of a circle, and stays near it", () => {
    const circle = Array.from(
      { length: 90 },
      (_, i): Point => [
        8 + 7.4 * Math.cos((i * Math.PI) / 45),
        8 + 7.4 * Math.sin((i * Math.PI) / 45),
      ],
    );
    const loop = traced(circle)!;
    expect(loop.length).toBeLessThanOrEqual(16);
    expect(loop.length).toBeGreaterThanOrEqual(6);
    for (const [x, y] of loop) {
      expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true);
      expect(Math.abs(Math.hypot(x - 8, y - 8) - 7.4)).toBeLessThan(0.8);
    }
    expect(Math.abs(areaOf(loop) / (Math.PI * 7.4 ** 2) - 1)).toBeLessThan(0.08);
  });

  it("fits the outer edges onto the grid", () => {
    const [loop] = onGrid([
      [
        [0.3, 0.2],
        [5.6, 0.2],
        [5.6, 9.4],
        [0.3, 9.4],
      ],
    ]);
    for (const { from, length } of sidesOf([loop])) {
      expect(from.every(Number.isInteger)).toBe(true);
      expect([5, 9]).toContain(length);
    }
    expect(onGrid([])).toEqual([]);
  });
});
