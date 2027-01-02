import { describe, expect, it } from "vitest";
import { enclose, encloseSlopes } from "./interval";
import { after, circles } from "./order";
import { MOST, parse } from "./parser";
import { ask, open } from "./question";
import { Sheet } from "./sheet";
import { slopes } from "./tape";
import { choices, compile } from "./unroll";

/** More cells in a row than the call stack of any browser is deep. */
const LONG = 20_000;

/** c0 is open, and every other cell is the one before it and 1 more. */
const chain = (length: number, step = (before: string) => `${before} + 1`) =>
  Object.fromEntries(
    Array.from({ length }, (_, i) => [`c${i}`, i ? step(`c${i - 1}`) : "5"] as const),
  );
const last = `c${LONG - 1}`;

describe("a sheet with a chain of 20,000 cells", () => {
  const sheet = new Sheet(chain(LONG));

  it("calculates it, and again from the top", () => {
    expect(sheet.get(last)).toBe(5 + LONG - 1);
    expect(sheet.set("c0", "7").order).toHaveLength(LONG);
    expect(sheet.get(last)).toBe(7 + LONG - 1);
    sheet.set("c0", "5");
  });

  it("knows how deep each cell lies", () => {
    expect(sheet.layers().get(last)).toBe(LONG - 1);
  });

  it("names a circle of them all, and recovers", () => {
    const round = new Sheet({ ...chain(LONG), c0: last });
    expect(round.cells.get("c10")!.error?.kind).toBe("cycle");
    round.set("c0", "5");
    expect(round.get(last)).toBe(5 + LONG - 1);
  });

  it("reads the slope back through it, and proves its range", () => {
    const tape = compile(sheet, last, ["c0"]);
    expect(slopes(tape, [5])).toEqual({ value: 5 + LONG - 1, slope: new Float64Array([1]) });
    const { v } = enclose(tape, [[0, 10]]);
    expect(v[v.length - 1][0]).toBeCloseTo(LONG - 1, 6);
    expect(v[v.length - 1][1]).toBeCloseTo(LONG + 9, 6);
    expect(encloseSlopes(tape, v)[0][0]).toBeCloseTo(1, 6);
  });

  it("is asked backwards, proof and all", () => {
    const question = open(sheet, last, [{ name: "c0", min: 0, max: 10 }]);
    if (typeof question === "string") throw new Error(question);
    expect(question.reach!.found).toEqual([LONG - 1, LONG + 9]);
    expect(ask(sheet, question, LONG + 1, 1e-6)).toEqual({ c0: "2" });
  });

  it("passes a word on through it", () => {
    const words = new Sheet({ ...chain(LONG, (before) => before), c1: 'c0 > 9 ? "high" : "low"' });
    expect(choices(words, last)).toEqual(["high", "low"]);
    const question = open(words, last, [{ name: "c0", min: 0, max: 20 }]);
    if (typeof question === "string") throw new Error(question);
    expect(Number(ask(words, question, "high")!.c0)).toBeGreaterThan(9);
  });
});

describe("a long formula", () => {
  it("is calculated up to the most parts, however it is nested, and refused above", () => {
    const nested = (depth: number) => "(".repeat(depth) + "1" + " + 1)".repeat(depth);
    const deep = Math.floor((MOST - 2) / 4);
    expect(new Sheet({ x: nested(deep) }).get("x")).toBe(deep + 1);
    const minuses = new Sheet({ x: "-".repeat(MOST - 2) + "1" });
    expect(minuses.get("x")).toBe(1);
    expect(slopes(compile(minuses, "x", []), []).value).toBe(1);
    expect(() => parse("-".repeat(MOST - 1) + "1")).toThrow(`more than ${MOST} parts`);
    // The page is told, like of any other mistake, and goes on.
    expect(new Sheet({ x: nested(LONG) }).cells.get("x")!.error?.kind).toBe("syntax");
  });
});

describe("the walks", () => {
  const graph: Record<string, string[]> = {
    a: ["b", "c"],
    b: ["d"],
    c: ["d"],
    d: [],
    e: ["f"],
    f: ["g"],
    g: ["e", "a"],
    h: ["h"],
  };
  const next = (name: string) => graph[name];

  it("put every name after what it leads to, once", () => {
    expect(after(["a", "d"], next)).toEqual(["d", "b", "c", "a"]);
  });

  it("hear of a way back, and go on", () => {
    const loops: string[] = [];
    expect(after(["e"], next, (name) => loops.push(name))).toEqual([
      "d",
      "b",
      "c",
      "a",
      "g",
      "f",
      "e",
    ]);
    expect(loops).toEqual(["e"]);
  });

  it("find every circle, and nothing that only leads to one", () => {
    expect(circles(Object.keys(graph), next)).toEqual([["e", "f", "g"], ["h"]]);
  });
});
