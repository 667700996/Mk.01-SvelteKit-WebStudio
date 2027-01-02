import { describe, expect, it } from "vitest";
import { FormulaError, parse, print, references, tokenize } from "./parser";
import { Sheet } from "./sheet";
import { choices } from "./unroll";

describe("Pratt parser", () => {
  it.each([
    ["1 + 2 * 3", "(1 + (2 * 3))"],
    ["(1 + 2) * 3", "((1 + 2) * 3)"],
    ["2 ^ 3 ^ 2", "(2 ^ (3 ^ 2))"], // right-associative
    ["-2 ^ 2", "(-(2 ^ 2))"], // power binds tighter than negation
    ["2 ^ -1", "(2 ^ (-1))"],
    ["a - b - c", "((a - b) - c)"], // left-associative
    ["a < b and b < c or d", "(((a < b) and (b < c)) or d)"],
    [
      'x > 1 ? "big" : x > 0 ? "small" : "none"',
      '((x > 1) ? "big" : ((x > 0) ? "small" : "none"))',
    ],
    ["max(a, b * 2, round(c, 1))", "max(a, (b * 2), round(c, 1))"],
    ["not a == b", "((not a) == b)"],
    ["1e3 + .5", "(1000 + 0.5)"],
  ])("%s  →  %s", (source, expected) => {
    expect(print(parse(source))).toBe(expected);
  });

  it("records source spans on every node", () => {
    const tree = parse("price * (1 + tax)");
    expect(tree).toMatchObject({ type: "binary", start: 0, end: 16 });
  });

  it.each([
    ["1 +", "Expected a value", 3],
    ["(1 + 2", "Expected “)” before the end", 6],
    ["1 $ 2", "Unexpected character “$”", 2],
    ["f(1,", "Expected a value", 4],
    ["1 2", "Unexpected “2”", 2],
    ['"open', "Unterminated string", 0],
  ])("rejects %j with a positioned error", (source, message, start) => {
    try {
      parse(source);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(FormulaError);
      expect((error as FormulaError).message).toBe(message);
      expect((error as FormulaError).span.start).toBe(start);
    }
  });

  it("tokenizes word operators distinctly from names", () => {
    expect(tokenize("a and band").map((t) => `${t.type}:${t.text}`)).toEqual([
      "name:a",
      "op:and",
      "name:band",
      "eof:",
    ]);
  });

  it("finds every referenced name", () => {
    expect([...references(parse("a + f(b, c ? d : a)"))]).toEqual(["a", "b", "c", "d"]);
  });
});

describe("reactive sheet", () => {
  const sheet = () =>
    new Sheet({
      a: "2",
      b: "a * 10",
      c: "b + 1",
      d: "a + c",
      unrelated: "100",
      label: '"total: " + d',
    });

  it("evaluates everything on construction", () => {
    const s = sheet();
    expect(s.get("d")).toBe(23);
    expect(s.get("label")).toBe("total: 23");
  });

  it("recomputes only what is downstream, each cell once, in topological order", () => {
    const s = sheet();
    const { order } = s.set("a", "3");
    expect(order).toEqual(["a", "b", "c", "d", "label"]);
    expect(order).not.toContain("unrelated");
    expect(s.get("d")).toBe(34);

    expect(s.set("c", "b + 2").order).toEqual(["c", "d", "label"]);
  });

  it("takes several edits as one", () => {
    const s = sheet();
    expect(s.assign({ a: "3", unrelated: "7" }).order).toEqual([
      "a",
      "unrelated",
      "b",
      "c",
      "d",
      "label",
    ]);
    expect(s.get("d")).toBe(34);
  });

  it("names a cycle instead of overflowing, and recovers when it is broken", () => {
    const s = sheet();
    s.set("a", "d");
    for (const name of ["a", "b", "c", "d"]) {
      expect(s.cells.get(name)!.error?.kind).toBe("cycle");
    }
    expect(s.cells.get("a")!.error!.message).toMatch(/Circular reference: .*a.* → /);
    expect(s.cells.get("label")!.error?.kind).toBe("upstream");

    s.set("a", "1");
    expect(s.cells.get("d")!.error).toBeNull();
    expect(s.get("d")).toBe(12);
  });

  it("settles every affected cell once, even behind a cycle", () => {
    const s = new Sheet({
      a: "1",
      loop: "a + back",
      back: "loop",
      left: "loop + a",
      end: "left + a",
    });
    const { order } = s.set("a", "2");
    expect(order).toEqual(["a", "left", "end"]);
    for (const name of ["left", "end"]) expect(s.cells.get(name)!.error?.kind).toBe("upstream");

    s.set("back", "10");
    expect(s.get("end")).toBe(16); // (2 + 10) + 2 + 2
  });

  it("catches a cell that reads itself", () => {
    const s = new Sheet({ x: "x + 1" });
    expect(s.cells.get("x")!.error?.kind).toBe("cycle");
  });

  it("propagates errors with their cause", () => {
    const s = sheet();
    s.set("b", "a *");
    expect(s.cells.get("b")!.error).toMatchObject({ kind: "syntax", span: { start: 3 } });
    expect(s.cells.get("c")!.error).toMatchObject({
      kind: "upstream",
      message: "“b” has an error",
    });

    s.set("b", "missing + 1");
    expect(s.cells.get("b")!.error?.kind).toBe("reference");

    s.set("missing", "5");
    expect(s.get("c")).toBe(7); // defining the name heals its readers
  });

  it("rejects non-finite results and wrong types", () => {
    expect(new Sheet({ x: "1 / 0" }).cells.get("x")!.error?.kind).toBe("type");
    expect(new Sheet({ x: "2 > 0 / 0 ? 1 : 2" }).cells.get("x")!.error?.span?.start).toBe(4);
    expect(new Sheet({ x: '"a" * 2' }).cells.get("x")!.error?.kind).toBe("type");
  });

  it("counts a test as 1 or 0 wherever a number is wanted", () => {
    const s = new Sheet({ a: "(2 > 1) + 1", b: "(2 > 1) == 1", c: '(2 > 1) == "true"' });
    expect([s.get("a"), s.get("b"), s.get("c")]).toEqual([2, true, false]);
  });

  it("reads each side of a sum once, however long it is", () => {
    const reads = Array.from({ length: 200 }, () => "a").join(" + ");
    // Two readings of each side would be 2²⁰⁰ in all: no machine would ever answer.
    expect(new Sheet({ a: "1", total: reads }).get("total")).toBe(200);
  });

  it("gives a choice of one word twice as one word", () => {
    const s = new Sheet({ a: '"yes"', b: "1 > 0 ? a : a" });
    expect(choices(s, "b")).toEqual(["yes"]);
  });

  it("supports the built-in functions", () => {
    const s = new Sheet({ v: "clamp(round(sum(1.26, 2, avg(3, 5)), 1), 0, 7)" });
    expect(s.get("v")).toBe(7);
  });

  it("lays cells out by dependency depth", () => {
    const layers = sheet().layers();
    expect(layers.get("a")).toBe(0);
    expect(layers.get("b")).toBe(1);
    expect(layers.get("d")).toBe(3);
    expect(layers.get("label")).toBe(4);
  });
});
