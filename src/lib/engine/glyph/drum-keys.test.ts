import { describe, expect, it } from "vitest";
import { keysOf } from "./drum-keys";

/** Letters side by side, so many cells wide each. */
const row = (...widths: number[]) => {
  let from = 0;
  return widths.map((wide, index) => ({ index, from, to: (from += wide) }));
};

describe("the keys", () => {
  it("are the letters, each with its dots", () => {
    const skins = [
      { letter: 0, columns: [1, 9] as const },
      { letter: 1, columns: [11, 14] as const },
      { letter: 1, columns: [11, 14] as const },
    ];
    expect(keysOf(row(10, 5), skins, true)).toEqual([[0], [1]]);
  });

  it("are one where several letters are one stroke", () => {
    // Read from the right: two letters in a stroke, then three, and the dot of the fourth.
    const places = row(20, 20, 20, 20, 20).map((place, i, all) => ({ ...all[4 - i], index: i }));
    const skins = [
      { letter: 2, columns: [2, 58] as const },
      { letter: 3, columns: [26, 32] as const },
      { letter: 0, columns: [61, 99] as const },
    ];
    expect(keysOf(places, skins, true)).toEqual([
      [0, 1],
      [2, 3, 4],
    ]);
  });

  it("do not join letters that only lean over each other", () => {
    const skins = [
      { letter: 0, columns: [0, 13] as const },
      { letter: 1, columns: [8, 19] as const },
    ];
    expect(keysOf(row(10, 10), skins, true)).toEqual([[0], [1]]);
  });

  it("go when a letter turns out to have no skin", () => {
    const places = row(10, 10);
    const skins = [{ letter: 1, columns: [11, 19] as const }];
    expect(keysOf(places, skins, false)).toEqual([[0], [1]]);
    expect(keysOf(places, skins, true)).toEqual([[1]]);
  });
});
