import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { AHEAD, createClock, eased } from "./clock";
import { columns, countPasts } from "./columns";
import { eden, fieldOf, grow, heightsOf, TALL, verify, type Growth, type Proof } from "./eden";
import { createHistory, NUMBERS } from "./history";
import { inOrder, sow } from "./letters";
import { past, plotsOf, ROOM, roomFor, within } from "./past";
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
    for (const narrow of [0, 11]) {
      const { line, none } = finish(past(goal, { far: 1, effort: 200_000, seed: 1, narrow }));
      expect(line).toHaveLength(1);
      expect(none).toBe(true);
    }
  });

  it("does not say that there is none when it has only run out of effort", () => {
    const [{ goal }] = plotsOf(sow("E", "", around));
    const { line, none } = finish(past(goal, { far: 1, effort: 0, seed: 1 }));
    expect(line).toHaveLength(1);
    expect(none).toBe(false);
  });
});

describe("all pasts at once", () => {
  /** What sixteen cells in the middle of a field become, and room for just those sixteen. */
  const room = { side: 2, end: 2 };
  const sixteen = (bits: number): Field => {
    const field = { width: 8, height: 8, cells: new Uint8Array(64) };
    for (let i = 0; i < 16; i++) field.cells[(2 + (i >> 2)) * 8 + 2 + (i % 4)] = (bits >> i) & 1;
    return field;
  };

  it("counts every one of them, and not one too many", () => {
    // The last one is a blinker at the edge of the room: what it becomes reaches out of it.
    const goals = [0x0660, 0x5a3c, 0x1f2b, 0x0111].map((bits) => step(sixteen(bits)));
    expect(goals[3].cells[3 * 8 + 1]).toBe(1);
    const ways = goals.map(() => 0);
    const same = (a: Field, b: Field) => a.cells.every((on, i) => on === b.cells[i]);
    for (let bits = 0; bits < 65536; bits++) {
      const next = step(sixteen(bits));
      goals.forEach((goal, k) => (ways[k] += same(goal, next) ? 1 : 0));
    }
    expect(ways.every((count) => count > 0)).toBe(true);
    expect(goals.map((goal) => countPasts(goal, room))).toEqual(ways);
  });

  it("draws pasts that become the pattern, many different ones, all within the room", () => {
    const [{ goal }] = plotsOf(sow("A", "", { x: 10, y: 10 }));
    expect(within(goal, 1)).toBe(true);
    const draw = finish(columns(goal, roomFor(1)))!;
    const random = mulberry32(4);
    const drawn = Array.from({ length: 20 }, () => draw(random));
    for (const field of drawn) {
      expect(step(field)).toEqual(goal);
      const { side, end } = roomFor(1);
      field.cells.forEach((on, i) => {
        if (!on) return;
        const [x, y] = [i % goal.width, Math.floor(i / goal.width)];
        expect(Math.min(x - side, goal.width - 1 - side - x)).toBeGreaterThanOrEqual(0);
        expect(Math.min(y - end, goal.height - 1 - end - y)).toBeGreaterThanOrEqual(0);
      });
    }
    expect(new Set(drawn.map(({ cells }) => cells.join(""))).size).toBeGreaterThan(15);
  });

  it("knows when there is none, as going through them one by one does", () => {
    // A lone cell in a corner of the room: what bore it would have borne others as well.
    const corner: Field = { width: 8, height: 8, cells: new Uint8Array(64) };
    for (const at of [18, 21, 42, 45, 27]) corner.cells[at] = 1;
    let some = 0;
    for (let bits = 0; bits < 65536; bits++)
      if (step(sixteen(bits)).cells.every((on, i) => on === corner.cells[i])) some += 1;
    expect(some).toBe(0);
    expect(countPasts(corner, room)).toBe(0);
    expect(finish(columns(corner, room))).toBeNull();
  });
});

describe("the clock", () => {
  const TICK = 1 / 60;

  it("lets the word stand for three seconds whenever it has come", () => {
    const clock = createClock();
    clock.play(4);
    /** How long it stood at the word, each time, and where it came from. */
    const stays: { from: number; seconds: number }[] = [{ from: 0, seconds: 0 }];
    const seen = new Set<number>();
    for (let t = 0, before = 0; t < 60; t += TICK) {
      clock.tick(TICK);
      if (clock.time === 0 && before !== 0) stays.push({ from: Math.sign(before), seconds: 0 });
      if (clock.time === 0) stays[stays.length - 1].seconds += TICK;
      seen.add(clock.time);
      before = clock.time;
    }
    const arrivals = stays.slice(0, -1).filter(({ from }) => from <= 0);
    expect(arrivals.length).toBeGreaterThan(2);
    for (const { seconds } of arrivals) expect(seconds).toBeGreaterThan(3);
    // No generation is left out on the way, on either side.
    for (let time = -4; time <= AHEAD; time++) expect(seen.has(time)).toBe(true);
  });

  it("does not make anybody wait who has read the word already", () => {
    const clock = createClock();
    clock.play(4);
    for (let t = 0; t < 3; t += TICK) clock.tick(TICK);
    clock.pause();
    clock.play(4);
    for (let t = 0; t < 0.5; t += TICK) clock.tick(TICK);
    expect(clock.time).toBeLessThan(0);
  });

  it("stands at whole generations before the word, and never runs backwards between them", () => {
    let last = -3;
    for (let time = -3; time <= 0; time += 0.01) {
      const now = eased(time);
      expect(now).toBeGreaterThanOrEqual(last - 1e-9);
      last = now;
    }
    expect([-2, -1, 0, 7.5].map(eased)).toEqual([-2, -1, 0, 7.5]);
    expect(eased(-1.3)).toBe(-1);
  });
});

describe("what the picture is told of a cell", () => {
  const AGE = 3;
  const [AROUND_NOW, AROUND_NEXT, HEIGHT] = [4, 5, 6];

  it("is how long it has lived and who stands around it, now and next", () => {
    const history = createHistory();
    history.load([drawn(".....", "..#..", "..#..", "..#..", ".....")], -1);
    history.follow(1);
    expect([history.first, history.last]).toEqual([-1, 1]);
    const at = (generation: number, x: number, y: number) => {
      for (let i = history.at(generation); i < history.at(generation + 1); i++) {
        const cell = history.cells.slice(i * NUMBERS, (i + 1) * NUMBERS);
        if (cell[0] === x && cell[1] === y) return cell;
      }
      return null;
    };
    // The middle of a blinker stays, its arms are new each time.
    expect([-1, 0, 1].map((time) => at(time, 2, 2)![AGE])).toEqual([0, 1, 2]);
    expect(at(0, 1, 2)![AGE]).toBe(0);
    expect(at(0, 2, 1)).toBeNull();
    const ring = (bits: number) => bits.toString(2).replaceAll("0", "").length;
    expect(ring(at(0, 2, 2)![AROUND_NOW])).toBe(2);
    expect(ring(at(0, 1, 2)![AROUND_NOW])).toBe(1);
    // Two arms to come, in front of where two are now: none of them in the same place.
    expect(at(0, 2, 2)![AROUND_NEXT] & at(0, 2, 2)![AROUND_NOW]).toBe(0);
    expect(ring(at(0, 2, 2)![AROUND_NEXT])).toBe(2);
    // With more neighbours it stands out further.
    expect(at(0, 2, 2)![HEIGHT]).toBeGreaterThan(at(0, 1, 2)![HEIGHT]);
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

  it("is another for another number, and the same for the same", () => {
    const early = (seed: number) => {
      let last: Growth | undefined;
      const growing = grow(seed);
      for (let cell = 0; cell < 50; cell++) last = growing.next().value as Growth;
      return last!.cells.join("");
    };
    expect(early(1)).toBe(early(1));
    expect(early(1)).not.toBe(early(2));
  });

  it("slopes down to where nothing is possible", () => {
    const { cells } = heightsOf(finishGarden(), 100);
    const { width } = fieldOf(finishGarden());
    const column = (x: number) => cells.filter((_, i) => i % width === x);
    const mean = (x: number) => column(x).reduce((sum, v) => sum + v, 0) / TALL;
    expect(mean(0)).toBeGreaterThan(80);
    expect(mean(0)).toBeLessThanOrEqual(100);
    expect(mean(Math.floor(width / 2))).toBeLessThan(mean(0));
    expect(mean(width - 2)).toBeLessThan(0.6 * mean(0));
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
