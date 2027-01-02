import { describe, expect, it } from "vitest";
import {
  compose,
  judge,
  MOVES,
  PLINTH,
  polish,
  search,
  setOut,
  STARTS,
  type Found,
  type Size,
} from "./arrange";
import { columnsOf, createBlock, facing, hold, insideOf, sideOf } from "./block";
import { brace, carve, type Drawing } from "./carve";
import { partsOf } from "../word";
import { FINE, type Lettering } from "./letters";
import { toStl } from "../stl";
import { plainly, roughly } from "./design";
import { fill } from "./flesh";
import { prop } from "./posts";
import { check, coarser, facesOf, skin, type Skin } from "./skin";

/** A drawing from rows of text, the lowest last, over a plinth one cell high. */
const drawing = (...rows: string[]): Drawing => {
  const width = rows[0].length;
  const all = [...rows, "#".repeat(width)].reverse();
  return {
    ink: Uint8Array.from(all.flatMap((row) => [...row].map((sign) => (sign === "#" ? 1 : 0)))),
    width,
    height: all.length,
  };
};
const T = drawing("########", "########", "...##...", "...##...", "...##...");
const U = drawing("##....##", "##....##", "##....##", "########", "########");
const X = drawing("##....##", ".##..##.", "..####..", ".##..##.", "##....##");

/** The shadow of a solid, by looking along every ray. */
function shadow(solid: Uint8Array, side: number, { width, height }: Drawing, angle: number) {
  const columns = columnsOf(side, width, angle);
  const dark = new Uint8Array(width * height);
  solid.forEach((v, cell) => {
    if (!v) return;
    const z = Math.floor(cell / side ** 2);
    const column = columns[cell - z * side ** 2];
    expect(column).toBeGreaterThanOrEqual(0);
    dark[z * width + column] = 1;
  });
  return dark;
}
/** How many cells can be reached from the plinth through faces. */
function reached(solid: Uint8Array, side: number) {
  const layer = side * side;
  const stack = [...solid.keys()].filter((cell) => cell < layer && solid[cell]);
  const seen = new Set(stack.slice(0, 1));
  stack.length = Math.min(1, stack.length);
  while (stack.length) {
    const cell = stack.pop()!;
    const x = cell % side;
    const y = Math.floor(cell / side) % side;
    const next = [cell - layer, cell + layer];
    if (x > 0) next.push(cell - 1);
    if (x < side - 1) next.push(cell + 1);
    if (y > 0) next.push(cell - side);
    if (y < side - 1) next.push(cell + side);
    for (const other of next)
      if (solid[other] && !seen.has(other)) {
        seen.add(other);
        stack.push(other);
      }
  }
  return seen.size;
}

describe("a solid for its shadows", () => {
  for (const thick of [0, 1.5])
    it(`casts two words to the cell, in one piece, ${thick ? "with flesh" : "as bare bone"}`, () => {
      const drawings = [T, U];
      const found = carve({ drawings, thick, base: 1 });
      drawings.forEach((word, k) =>
        expect(shadow(found.solid, found.side, word, facing(k, 2))).toEqual(word.ink),
      );
      expect(found.missed).toEqual([0, 0]);
      expect(reached(found.solid, found.side)).toBe(found.solid.reduce((sum, v) => sum + v, 0));
      // The plinth is whole, and is not counted.
      const plinth = found.side ** 2;
      expect(found.solid.subarray(0, plinth).every(Boolean)).toBe(true);
      expect(found.cells).toBe(found.solid.reduce((sum, v) => sum + v, 0) - plinth);
      expect(found.floor).toBeLessThanOrEqual(found.lightest);
      expect(found.lightest).toBeLessThan(0.5 * found.largest);
      expect(found.cells).toBeLessThanOrEqual(found.largest);
    });

  it("takes every cell away that nothing needs", () => {
    const { solid, side, height } = carve({ drawings: [T, U], thick: 0, base: 1 });
    const layer = side * side;
    const whole = reached(solid, side);
    // Away with any one cell: a shadow has a hole, or the solid falls apart.
    for (let cell = layer; cell < layer * height; cell++) {
      if (!solid[cell]) continue;
      const less = solid.slice();
      less[cell] = 0;
      const holed = [T, U].some(
        (word, k) => shadow(less, side, word, facing(k, 2)).join() !== word.ink.join(),
      );
      const near = [-1, 1, -side, side, -layer, layer].filter((d) => solid[cell + d]).length;
      if (!holed && near < 2) throw new Error(`cell ${cell} is a loose end`);
      if (!holed && near === 0) expect(reached(less, side)).toBe(whole - 1);
    }
  });

  it("says what three words cannot have, and is right", () => {
    const drawings = [T, U, X];
    const { solid, side, height, missed } = carve({ drawings, thick: 9, base: 1 });
    const layer = side * side;
    const columns = drawings.map((_, k) => columnsOf(side, 8, facing(k, 3)));
    expect(Math.max(...missed)).toBeGreaterThan(0);
    // Thick beyond need, it is the largest there is: no cell can be added that is allowed and
    // touches it, so nothing in one piece with it could darken what is still lit.
    for (let cell = 0; cell < layer * height; cell++) {
      const z = Math.floor(cell / layer);
      const allowed = drawings.every(({ ink }, k) => {
        const column = columns[k][cell - z * layer];
        return column >= 0 && ink[z * 8 + column];
      });
      if (solid[cell]) expect(allowed).toBeTruthy();
      if (solid[cell] || !allowed) continue;
      const x = cell % side;
      const y = Math.floor(cell / side) % side;
      expect(x > 0 && solid[cell - 1]).toBeFalsy();
      expect(x < side - 1 && solid[cell + 1]).toBeFalsy();
      expect(y > 0 && solid[cell - side]).toBeFalsy();
      expect(y < side - 1 && solid[cell + side]).toBeFalsy();
      expect(solid[cell - layer]).toBeFalsy();
      expect(solid[cell + layer]).toBeFalsy();
    }
    drawings.forEach(({ ink }, k) => {
      const dark = shadow(solid, side, drawings[k], facing(k, 3));
      const wanted = ink.reduce((sum, v) => sum + v, 0) - 8;
      const lit = ink.reduce((sum, v, at) => sum + (v && !dark[at] ? 1 : 0), 0);
      expect(missed[k]).toBeCloseTo(lit / wanted, 10);
    });
  });

  it("leaves no hollow closed, and every other one as it is", () => {
    const side = 7;
    const at = (x: number, y: number, z: number) => (z * side + y) * side + x;
    const crate = (open: boolean) => {
      const solid = new Uint8Array(side ** 3);
      for (let z = 1; z < 6; z++)
        for (let y = 1; y < 6; y++) for (let x = 1; x < 6; x++) solid[at(x, y, z)] = 1;
      solid[at(3, 3, 3)] = solid[at(3, 3, 4)] = 0;
      if (open) solid[at(3, 3, 5)] = 0;
      fill({ solid, side, height: side });
      return solid.reduce((sum, v) => sum + v, 0);
    };
    expect(crate(false)).toBe(5 ** 3);
    expect(crate(true)).toBe(5 ** 3 - 3);
    // And words so fat that their flesh meets again behind a hollow.
    const drawings = crossed.map((word) => compose(word, setOut(word), 60, 30));
    for (const drawing of drawings) brace(drawing);
    const { solid, side: wide, height } = carve({ drawings, thick: 2, base: PLINTH });
    const filled = solid.slice();
    fill({ solid: filled, side: wide, height });
    expect(filled).toEqual(solid);
  });

  it("builds a bridge to what would hang in the air", () => {
    const i = drawing("..##..", "......", "..##..", "..##..");
    const before = i.ink.slice();
    expect(brace(i, 1)).toBe(1);
    expect(i.ink.reduce((sum, v, at) => sum + v - before[at], 0)).toBe(1);
    expect(brace(i, 1)).toBe(0);
  });
});

/** Letters that are plain strokes: a share of the width each, from one height to another. */
const plain = (...strokes: [from: number, to: number][]): Lettering => ({
  letters: strokes.map(([from, to]) => ({
    ink: Uint8Array.from({ length: FINE * 17 }, (_, i) => {
      const y = Math.floor(i / FINE);
      return y >= from && y < to ? 255 : 0;
    }),
    wide: 100,
    gap: 30,
  })),
  tall: 17,
  share: 1,
});

/** The tall letters stand where no point lies in the light of all three. */
const crossed = [
  plain([0, 17], [0, 6], [0, 4]),
  plain([0, 17], [0, 4], [0, 6]),
  plain([0, 5], [0, 4], [0, 17]),
];

describe("moving letters", () => {
  const words = crossed;
  it("helps three words agree, and keeps the letters in order and in shape", () => {
    const run = (work: Generator<{ tried: number }, Found>) => {
      let step = work.next();
      for (; !step.done; step = work.next()) expect(step.value.tried).toBeLessThan(MOVES);
      return step.value;
    };
    const first = judge(words, words.map(setOut), [40, 20]).missing;
    const found = Array.from({ length: STARTS }, (_, k) => run(search(words, k, [40, 20])));
    const best = run(polish(words, found, [40, 20]));
    expect(best.cost).toBeLessThanOrEqual(Math.min(first, ...found.map((f) => f.cost)));
    // Nothing found, or worse than nothing: then the letters stay as they were set.
    const worse = [{ ...found[0], cost: 1 }];
    expect(run(polish(words, worse, [40, 20])).missing).toBeLessThanOrEqual(first);
    const { places } = best;
    const missing = (at: number[][]) => {
      const drawings = words.map((word, k) => compose(word, at[k], 40, 20));
      return Math.max(...carve({ drawings, thick: 0, base: PLINTH }).missed);
    };
    expect(first).toBeGreaterThan(0.02);
    expect(missing(places)).toBeLessThan(0.5 * missing(words.map(setOut)));
    places.forEach((ends, k) => {
      const home = setOut(words[k]);
      expect(ends[0]).toBeGreaterThanOrEqual(0);
      expect(ends.at(-1)).toBeLessThanOrEqual(1);
      for (let i = 1; i < ends.length; i++) {
        expect(ends[i]).toBeGreaterThan(ends[i - 1]);
        if (i % 2 === 0) continue;
        const stretched = (ends[i] - ends[i - 1]) / (home[i] - home[i - 1]);
        expect(stretched).toBeGreaterThanOrEqual(0.65);
        expect(stretched).toBeLessThanOrEqual(1.5);
      }
    });
  });

  it("keeps the room between letters as it was set", () => {
    const uneven = words.map((word, k) => ({
      ...word,
      letters: word.letters.map((letter, n) => ({
        ...letter,
        gap: n ? 20 + 25 * ((n + k) % 2) : 0,
      })),
    }));
    let step: IteratorResult<{ tried: number }, Found>;
    const work = search(uneven, 0, [40, 20]);
    do step = work.next();
    while (!step.done);
    const gaps = (ends: number[]) => [ends[2] - ends[1], ends[4] - ends[3]];
    const wide = (ends: number[]) => ends.flatMap((v, i) => (i % 2 ? [v - ends[i - 1]] : []));
    step.value.places.forEach((ends, k) => {
      const home = setOut(uneven[k]);
      gaps(ends).forEach((gap, n) => expect(gap).toBeCloseTo(gaps(home)[n], 10));
      // So it is the letters that have given way.
      expect(wide(ends)).not.toEqual(wide(home));
    });
  });

  it("sets posts beside a word that would destroy the others, and beside no other", () => {
    const size: Size = [40, 20];
    // A dash: ink in the middle of the height, and nowhere else.
    const dash = { ...plain([7, 10]), share: 0.3 };
    const lost = (set: Lettering[]) => judge(set, set.map(setOut), size).worst;
    const posts = (set: Lettering[]) =>
      set.map(({ letters }) => letters.filter((l) => l.post).length);
    for (const others of [[words[0]], [words[0], words[1]]]) {
      const set = [dash, ...others];
      expect(lost(set)).toBeGreaterThan(0.2);
      const helped = prop(set, size);
      expect(posts(helped).slice(0, 2)).toEqual([2, 0]);
      expect(lost(helped)).toBeLessThan(0.6 * lost(set));
    }
    expect(posts(prop([words[0], words[1]], size))).toEqual([0, 0]);
    expect(posts(prop([dash], size))).toEqual([0]);
    // They are no part of the word, and nobody counts them as such.
    const [held] = prop([dash, words[0]], size);
    const { ink, aside } = compose(held, setOut(held), ...size);
    const own = ink.reduce((sum, v, i) => sum + (v && !aside![i] ? 1 : 0), 0) - 40 * PLINTH;
    expect(own).toBeGreaterThan(0);
    expect(own).toBeLessThan(0.3 * 40 * 5);
  });

  it("stands every word on the plinth", () => {
    const { ink } = compose(words[0], setOut(words[0]), 40, 20);
    expect(ink.subarray(0, 40 * PLINTH).every(Boolean)).toBe(true);
    expect(brace({ ink, width: 40, height: 20 })).toBe(0);
  });
});

/** How often each edge is walked, by its two ends, one way and the other. */
function edgesOf({ corners }: Skin) {
  const edges = new Map<string, number>();
  for (let i = 0; i < corners.length; i += 3)
    for (let k = 0; k < 3; k++) {
      const edge = `${corners[i + k]} ${corners[i + ((k + 1) % 3)]}`;
      edges.set(edge, (edges.get(edge) ?? 0) + 1);
    }
  return edges;
}

describe("the surface", () => {
  const { solid, side, height } = carve({ drawings: [T, U], thick: 1.5, base: 1 });
  const made = skin(solid, side, height);

  it("is closed, faces outwards and holds as much as the cells", () => {
    const { points, corners } = made;
    const edges = edgesOf(made);
    let volume = 0;
    for (let i = 0; i < corners.length; i += 3) {
      const at = [0, 1, 2].map((k) => corners[i + k]);
      const [a, b, c] = at.map((p) => points.subarray(3 * p, 3 * p + 3));
      volume +=
        (a[0] * (b[1] * c[2] - b[2] * c[1]) -
          a[1] * (b[0] * c[2] - b[2] * c[0]) +
          a[2] * (b[0] * c[1] - b[1] * c[0])) /
        6;
    }
    // Every edge belongs to two triangles, which walk it in opposite ways.
    for (const [edge, count] of edges) {
      expect(count).toBe(1);
      expect(edges.get(edge.split(" ").reverse().join(" "))).toBe(1);
    }
    const cells = solid.reduce((sum, v) => sum + v, 0);
    expect(volume / cells).toBeGreaterThan(0.8);
    expect(volume / cells).toBeLessThan(1.1);
  });

  it("casts the words, and its check sees what is missing or too much", () => {
    [T, U].forEach((word, k) => {
      const { lit, spilt } = check(made, facing(k, 2), word);
      // On letters two cells thick, a third of a cell counts.
      expect(lit).toBeLessThan(0.1);
      expect(spilt).toBeLessThan(0.2);
    });
    const holed = solid.map((v, cell) => (Math.floor(cell / side ** 2) === 3 ? 0 : v));
    const { lit } = check(made, 0, T);
    expect(check(skin(holed, side, height), 0, T).lit).toBeGreaterThan(lit + 0.04);
    expect(check(made, 0, X).spilt).toBeGreaterThan(0.2);
  });

  it("keeps posts apart that touch along an edge only", () => {
    const pointsOf = (...full: number[]) =>
      skin(
        Uint8Array.from({ length: 8 }, (_, i) => +full.includes(i)),
        2,
        2,
      ).points.length / 3;
    // Two cells across an edge or a corner have eight corners each, and share none.
    for (const other of [3, 5, 6, 7]) expect(pointsOf(0, other)).toBe(16);
    // Two that share a face have twelve between them, and all but one have the middle in it.
    expect(pointsOf(0, 1)).toBe(12);
    expect(pointsOf(0, 1, 2, 3, 4, 5, 6)).toBe(26);
  });

  it("never meets itself, even in a thicket for three words", () => {
    const words = [
      plain([0, 17], [0, 9], [3, 12], [0, 14]),
      plain([0, 12], [0, 17], [0, 7], [5, 17]),
      plain([0, 17], [4, 11], [0, 17], [0, 10]),
    ].map((word) => {
      const drawing = compose(word, setOut(word), 60, 30);
      brace(drawing);
      return drawing;
    });
    for (const thick of [0, 1.6]) {
      const { solid, side, height } = carve({ drawings: words, thick, base: PLINTH });
      const thicket = skin(solid, side, height);
      const twice = [...edgesOf(thicket).values()].filter((count) => count > 1);
      // Bare bone is as thin as can be, and may touch itself; flesh has room to join.
      if (thick) expect(twice.length).toBe(0);
      const rough = coarser(thicket, 2.5);
      expect(rough.corners.length).toBeLessThan(0.6 * thicket.corners.length);
      expect(Math.max(...rough.corners)).toBeLessThan(rough.points.length / 3);
      // It is the same thing, though: its shadow says so.
      const lit = (made: Skin) => check(made, 0, words[0], PLINTH).lit;
      if (thick) expect(lit(rough)).toBeLessThan(lit(thicket) + 0.12);
    }
  });

  it("casts all three words where they belong, not half a cell beside", () => {
    // Even and odd: the block is as wide as the first word needs, and a little more.
    for (const width of [30, 31]) {
      const words = [4, 9, 14].map((from) => {
        const row = (gap: boolean) =>
          Array.from({ length: width }, (_, x) => (gap && x >= from && x < from + 6 ? "." : "#"));
        return drawing(...Array.from({ length: 20 }, (_, z) => row(z < 12).join("")));
      });
      const { solid, side, height, missed } = carve({ drawings: words, thick: 2, base: 1 });
      expect((side - width) % 2).toBe(0);
      const made = skin(solid, side, height);
      words.forEach((word, k) => {
        const { lit, spilt } = check(made, facing(k, 3), word, 1);
        expect(lit - missed[k]).toBeLessThan(0.012);
        expect(spilt).toBeLessThan(0.05);
      });
    }
  });

  it("runs along the edge of a letter, not along the cells", () => {
    // The ends of these letters lie somewhere between two cells.
    const drawings = crossed.slice(0, 2).map((word) => compose(word, setOut(word), 40, 20));
    const { solid, side, height: high } = carve({ drawings, thick: 2, base: PLINTH });
    const off = (inside: Float32Array | null) => {
      const made = skin(solid, side, high, inside);
      return drawings.reduce((sum, word, k) => {
        const { lit, spilt } = check(made, facing(k, 2), word, PLINTH);
        return sum + lit + spilt;
      }, 0);
    };
    expect(off(insideOf(drawings, side))).toBeLessThan(0.6 * off(null));
  });

  it("becomes a file that a printer reads", () => {
    const file = new DataView(toStl(facesOf(made, 8, 100)));
    const count = file.getUint32(80, true);
    expect(count).toBe(made.corners.length / 3);
    expect(file.byteLength).toBe(84 + 50 * count);
    let widest = 0;
    for (let i = 0; i < count; i++)
      for (let k = 0; k < 3; k++)
        widest = Math.max(widest, file.getFloat32(84 + 50 * i + 12 + 12 * k, true));
    expect(widest).toBeGreaterThan(48);
    expect(widest).toBeLessThan(53);
  });
});

it("leaves a block room enough for every word", () => {
  for (const words of [2, 3]) {
    const side = sideOf(30, words);
    for (let k = 0; k < words; k++) {
      const met = new Set(columnsOf(side, 30, facing(k, words)));
      for (let column = 0; column < 30; column++) expect(met.has(column)).toBe(true);
    }
  }
  const full = drawing("#".repeat(12), "#".repeat(12));
  expect(hold([full, full, full], createBlock(3, 12, 3)).cells).toBeGreaterThan(3 * 100);
});

it("takes a word apart as people count letters, or not at all where they join", () => {
  expect(partsOf("Cafe\u0301")).toEqual(["C", "a", "f", "é"]);
  expect(partsOf("빛".normalize("NFD"))).toEqual(["빛"]);
  expect(partsOf("👩‍🚀A")).toEqual(["👩‍🚀", "A"]);
  expect(partsOf(" I AM ")).toEqual(["I", " ", "A", "M"]);
  for (const word of ["שלום", "سلام", "नमस्ते"]) expect(partsOf(word)).toEqual([word]);
});

describe("the plain way", () => {
  // The bar in the middle of the first hangs in the air, for nobody has built it a bridge.
  const words = [plain([0, 17], [12, 17], [0, 17]), plain([0, 17], [0, 9], [0, 17])];
  const size: Size = [60, 30];

  it("is measured by the same light, with what falls down and without", () => {
    const { loose, shadows, fallen, cells } = plainly(words, size);
    expect(loose).toBeGreaterThan(0);
    expect(shadows[0].lit).toBeLessThan(0.01);
    expect(fallen[0].lit).toBeGreaterThan(0.1);
    const drawings = words.map((word) => compose(word, setOut(word), ...size));
    for (const drawing of drawings) brace(drawing);
    const ours = carve({ drawings, thick: 1.6, base: PLINTH });
    expect(ours.missed).toEqual([0, 0]);
    expect(ours.cells).toBeLessThan(0.5 * cells);
  });

  it("stands on the table at once, as large as the real one", () => {
    const rough = roughly(words, size);
    const ends = (n: number) => {
      const along = rough.points.filter((_, i) => i % 3 === n);
      return [along.reduce((a, b) => Math.min(a, b)), along.reduce((a, b) => Math.max(a, b))];
    };
    const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1);
    for (const n of [0, 1]) ends(n).forEach((end, i) => near(end, i ? 30 : -30));
    near(ends(2)[1], 30);
    // And its shadow is the word, as far as it goes.
    words.forEach((word, k) => {
      const { lit, spilt } = check(
        rough,
        facing(k, 2),
        compose(word, setOut(word), ...size),
        PLINTH,
      );
      expect(lit + spilt).toBeLessThan(0.15);
    });
  });
});
