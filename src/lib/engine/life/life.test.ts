import { describe, expect, it } from "vitest";
import { eden, fieldOf, grow, verify, type Growth, type Proof } from "./eden";
import { inOrder, sow } from "./letters";
import { past, plotsOf, ROOM } from "./past";
import { clausesFor, lives, step, type Field } from "./rule";
import { finish } from "../../../unit";

const drawn = (...rows: string[]): Field => ({
  width: rows[0].length,
  height: rows.length,
  cells: Uint8Array.from(rows.join(""), (sign) => (sign === "#" ? 1 : 0)),
});
const alive = ({ cells }: Field) => cells.reduce((sum, on) => sum + on, 0);

describe("the rule", () => {
  it("turns a blinker, and leaves a block alone", () => {
    const blinker = drawn(".....", "..#..", "..#..", "..#..", ".....");
    expect(step(blinker)).toEqual(drawn(".....", ".....", ".###.", ".....", "....."));
    expect(step(step(blinker))).toEqual(blinker);
    const block = drawn("....", ".##.", ".##.", "....");
    expect(step(block)).toEqual(block);
  });

  it("reads the same as clauses, for every one of the 512 neighbourhoods", () => {
    const clauses = [clausesFor(0), clausesFor(1)];
    for (let states = 0; states < 512; states++) {
      const on = (place: number) => (states >> place) & 1;
      const around = [0, 1, 2, 3, 4, 5, 6, 7].reduce((sum, place) => sum + on(place), 0);
      const next = lives(on(8), around) ? 1 : 0;
      const holds = (alive: number) =>
        clauses[alive].every((terms) => terms.some(([place, wanted]) => on(place) === wanted));
      expect(holds(next)).toBe(true);
      expect(holds(1 - next)).toBe(false);
    }
  });
});

describe("the past", () => {
  const around = { x: 10, y: 10 };

  it("goes back three generations, and every one becomes the next to the cell", () => {
    for (const { goal } of plotsOf(sow("L7", "", around))) {
      const { line } = finish(past(goal, { far: 3, effort: 60_000, seed: 1 }));
      expect(line).toHaveLength(4);
      expect(line[0]).toEqual(goal);
      for (let back = 1; back < line.length; back++) {
        expect(step(line[back])).toEqual(line[back - 1]);
        expect(line[back]).not.toEqual(line[back - 1]);
      }
    }
  });

  it("finds the same past for the same seed", () => {
    const [{ goal }] = plotsOf(sow("I", "", around));
    const once = () => finish(past(goal, { far: 2, effort: 20_000, seed: 5 }));
    expect(once()).toEqual(once());
  });

  it("solves letters one by one, and their pasts together become the word", () => {
    const word = sow("H-1", "", around);
    const plots = plotsOf(word);
    expect(plots).toHaveLength(3);
    const whole = new Uint8Array(word.cells.length);
    for (const { x, y, goal } of plots) {
      const { line } = finish(past(goal, { far: 2, effort: 60_000, seed: 1 }));
      expect(line).toHaveLength(3);
      line[2].cells.forEach((on, i) => {
        if (on) whole[(y + Math.floor(i / goal.width)) * word.width + x + (i % goal.width)] = 1;
      });
    }
    expect(step(step({ ...word, cells: whole }))).toEqual(word);
  });

  it("takes what stands too near for one plot, and loses no cell", () => {
    const wide = 2 * ROOM.x + 2;
    const pair = (gap: number) => {
      const field: Field = { width: 40, height: 20, cells: new Uint8Array(800) };
      for (const x of [10, 11 + gap]) for (const y of [8, 9]) field.cells[y * 40 + x] = 1;
      return field;
    };
    // So many dead cells between them, and no cell sees the past of both.
    expect(plotsOf(pair(wide))).toHaveLength(2);
    expect(plotsOf(pair(wide - 1))).toHaveLength(1);
    const word = sow("Mk.01?", "", around);
    expect(plotsOf(word).reduce((sum, { goal }) => sum + alive(goal), 0)).toBe(alive(word));
  });

  it("says no when there is none within the room, instead of giving something else", () => {
    // A garden of Eden has no past at all, so none in a plot either.
    const garden = fieldOf(finishGarden());
    const goal: Field = {
      width: garden.width + 2,
      height: garden.height + 2,
      cells: new Uint8Array((garden.width + 2) * (garden.height + 2)),
    };
    garden.cells.forEach((on, i) => {
      goal.cells[(1 + Math.floor(i / garden.width)) * goal.width + 1 + (i % garden.width)] = on;
    });
    const { line } = finish(past(goal, { far: 1, effort: 200_000, seed: 1 }));
    expect(line).toHaveLength(1);
  });
});

/** Grown once for all tests here: it takes some seconds. */
let grown: Growth[] = [];
function finishGarden(): Growth {
  if (!grown.length) grown = [...grow()];
  return grown[grown.length - 1];
}

describe("a garden of Eden", () => {
  it("grows until no past is left", () => {
    const last = finishGarden();
    expect(last.left).toBe(0);
    expect(last.cells.length).toBeGreaterThan(100);
    // Before that there was always one, and in the end there are fewer than at first.
    expect(grown.slice(0, -1).every(({ left }) => left > 0)).toBe(true);
    expect(grown[Math.floor(0.9 * grown.length)].left).toBeLessThan(grown[0].left / 20);
  });

  it("counts as many pasts for its first cells as there are", () => {
    // The first column and a cell: all 2^20 ways to fill what they see, gone through one by one.
    const first = grow().next().value as Growth;
    const [cell] = first.cells;
    let ways = 0;
    for (let states = 0; states < 512; states++) {
      const on = (place: number) => (states >> place) & 1;
      const sum = [0, 1, 2, 3, 5, 6, 7, 8].reduce((all, place) => all + on(place), 0);
      if (lives(on(4), sum) === (cell === 1)) ways += 1;
    }
    // One of the nine cells has gone out of sight, so two ways may look the same from here on.
    expect(first.left).toBeLessThanOrEqual(ways * 2 ** 12);
    expect(first.left).toBeGreaterThanOrEqual((ways * 2 ** 12) / 2);
  });

  it("has a proof that a second program accepts, and no other field has it", () => {
    const field = fieldOf(finishGarden());
    const proof = finish(eden(field, 400_000))!;
    expect(proof).not.toBeNull();
    expect(finish(verify(proof))).toBe(true);

    // Without the last tenth of it, it does not reach its end.
    const cut: Proof = { field, lemmas: proof.lemmas.slice(0, lengthOf(proof.lemmas, 0.9)) };
    expect(finish(verify(cut))).toBe(false);
    // Nor may a step claim what does not follow: that a cell was dead, or that all is said.
    for (const claim of [[1, 1], [0]])
      expect(finish(verify({ field, lemmas: Int32Array.from([...claim, ...proof.lemmas]) }))).toBe(
        false,
      );
    // The same steps say nothing of a field that does have a past.
    const empty: Field = { ...field, cells: new Uint8Array(field.cells.length) };
    expect(finish(verify({ field: empty, lemmas: proof.lemmas }))).toBe(false);
  });

  it("finds no proof for a pattern that has a past", () => {
    expect(finish(eden(drawn("###", "#.#", "###"), 100_000))).toBeNull();
  });
});

/** Where a lemma ends, about this far into a proof. */
function lengthOf(lemmas: Int32Array, share: number) {
  let at = 0;
  while (at < share * lemmas.length) at += 1 + lemmas[at];
  return at;
}

describe("the letters of a word", () => {
  it("stand from left to right, whichever way the word is read", () => {
    expect(inOrder("Mk.01")).toEqual(["M", "k", ".", "0", "1"]);
    expect(inOrder("שלום").join("")).toBe([..."שלום"].reverse().join(""));
    // Digits run from left to right in any word, and the first letter says which side comes first.
    expect(inOrder("של12")).toEqual(["1", "2", "ל", "ש"]);
    expect(inOrder("A של")).toEqual(["A", " ", "ל", "ש"]);
  });

  it("are one sign where the script joins them", () => {
    expect(inOrder("سلام")).toEqual(["سلام"]);
    expect(inOrder("हिन्दी")).toEqual(["हिन्दी"]);
    expect(inOrder("빛나")).toEqual(["빛", "나"]);
  });
});
