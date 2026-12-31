import { describe, expect, it } from "vitest";
import { ask, leanings, open, prove, type Question } from "./question";
import { Sheet } from "./sheet";

const inputs = [
  { name: "scripts", min: 0, max: 2000 },
  { name: "images", min: 0, max: 5000 },
  { name: "bandwidth", min: 0.5, max: 100 },
];
const page = () =>
  new Sheet({
    scripts: "180",
    images: "420",
    bandwidth: "9",
    weight: "scripts + images",
    download: "weight * 8 / bandwidth",
    lcp: "450 + download + scripts * 0.5",
    verdict: 'lcp <= 2500 ? "inside" : lcp <= 4000 ? "over" : "far over"',
    label: '"about " + lcp',
  });
const opened = (sheet: Sheet, name: string, held: string[] = [], keep = {}) =>
  open(sheet, name, inputs, new Set(held), keep) as Question;

describe("a question", () => {
  it("moves the inputs so that the sheet itself gives the answer", () => {
    const sheet = page();
    const before = sheet.get("lcp") as number;
    const question = opened(sheet, "lcp");
    for (const want of [700, 2000, 9000]) {
      const values = ask(sheet, question, want, 0.5);
      sheet.assign(values!);
      expect(Math.abs((sheet.get("lcp") as number) - want)).toBeLessThanOrEqual(0.5);
    }
    // Every question starts from the same place, so going back leaves no trace.
    sheet.assign(ask(sheet, question, before, 0.5)!);
    expect([sheet.get("scripts"), sheet.get("images"), sheet.get("bandwidth")]).toEqual([
      180, 420, 9,
    ]);
  });

  it("leaves held inputs and kept answers alone", () => {
    const sheet = page();
    const question = opened(sheet, "lcp", ["bandwidth"], { weight: 0.5 });
    const values = ask(sheet, question, 1000, 0.5);
    expect(values).not.toHaveProperty("bandwidth");
    sheet.assign(values!);
    expect(Math.abs((sheet.get("weight") as number) - 600)).toBeLessThanOrEqual(0.5);
    expect(sheet.get("scripts")).toBeLessThan(180);
    expect(sheet.get("images")).toBeGreaterThan(420);
  });

  it("proves how far it can go with an answer kept", () => {
    const sheet = page();
    // 600 KB at 9 Mbps, with none of it script or with all of it.
    const { low, high } = opened(sheet, "lcp", ["bandwidth"], { weight: 0.5 }).reach!;
    const least = 450 + 4800 / 9;
    expect(low).toBeLessThanOrEqual(least);
    expect(low).toBeGreaterThan(least - 2);
    expect(high).toBeGreaterThanOrEqual(least + 300);
    expect(high).toBeLessThan(least + 302);

    // Nothing is held here, so the speed can move too: the sum is no longer straight.
    const free = opened(sheet, "lcp", [], { weight: 0.5 }).reach!;
    expect(free.low).toBeLessThanOrEqual(450 + 48);
    expect(free.low).toBeGreaterThan(450 + 45);
    expect(free.high).toBeGreaterThanOrEqual(450 + 9600 + 300);
    expect(free.high).toBeLessThan((450 + 9600 + 300) * 1.02);
  });

  it("never proves too much: 40,000 points that keep an answer stay inside", () => {
    const names = ["x", "y", "z"].map((name) => ({ name, min: 1, max: 5 }));
    const sheet = new Sheet({ x: "2", y: "3", z: "2", keep: "x + y * z", f: "x * y - z ^ 2 / x" });
    const { low, high } = (open(sheet, "f", names, new Set(), { keep: 1e-9 }) as Question).reach!;
    let [least, most, seen] = [Infinity, -Infinity, 0];
    for (let i = 0; i < 400; i++)
      for (let j = 0; j < 400; j++) {
        const [y, z] = [1 + i / 99.75, 1 + j / 99.75];
        const x = 8 - y * z;
        if (x < 1 || x > 5) continue;
        seen++;
        least = Math.min(least, x * y - z ** 2 / x);
        most = Math.max(most, x * y - z ** 2 / x);
      }
    expect(seen).toBeGreaterThan(40_000);
    expect(low).toBeLessThanOrEqual(least);
    expect(high).toBeGreaterThanOrEqual(most);
    // And close enough to be worth saying: within a tenth of the span.
    expect(least - low + high - most).toBeLessThan((most - least) / 10);
  });

  it("says a word that is asked for, by as little as it can", () => {
    const sheet = page();
    for (const word of ["over", "far over", "inside"]) {
      sheet.assign(ask(sheet, opened(sheet, "verdict"), word)!);
      expect(sheet.get("verdict")).toBe(word);
    }
    // Coming down from “far over”, it stops just inside.
    expect(sheet.get("lcp")).toBeGreaterThan(2495);
  });

  it("proves what cannot be", () => {
    const sheet = page();
    const { reach } = opened(sheet, "lcp");
    expect(reach!.low).toBeCloseTo(450, 9);
    expect(reach!.high).toBeCloseTo(450 + (7000 * 8) / 0.5 + 1000, 6);
    expect(ask(sheet, opened(sheet, "lcp"), 440, 0.5)).toBeNull();

    // With the line held at 100, no page this small is ever far over.
    sheet.set("bandwidth", "100");
    const stuck = opened(sheet, "verdict", ["bandwidth"]);
    expect(stuck.words).toEqual([
      { text: "inside", possible: true },
      { text: "over", possible: false },
      { text: "far over", possible: false },
    ]);
    expect(ask(sheet, stuck, "far over")).toBeNull();
  });

  it("finds a step that no slope leads to, and a number that must be exact", () => {
    const sheet = page();
    sheet.set("penalty", "lcp > 3000 ? 100 : 0");
    sheet.set("exact", 'scripts == 200 ? "yes" : "no"');
    sheet.set("fine", "lcp <= 1000");
    sheet.assign(ask(sheet, opened(sheet, "penalty"), 100, 0.5)!);
    expect(sheet.get("lcp")).toBeGreaterThan(3000);
    sheet.assign(ask(sheet, opened(sheet, "exact"), "yes")!);
    expect(sheet.get("scripts")).toBe(200);
    // A test can be asked for too: it says true or false.
    sheet.assign(ask(sheet, opened(sheet, "fine"), "true")!);
    expect(sheet.get("fine")).toBe(true);
  });

  it("puts the slow proof off, and has it done elsewhere", () => {
    const sheet = page();
    const keep = { weight: 0.5 };
    const loose = open(sheet, "lcp", inputs, new Set(), keep, true) as Question;
    const tight = opened(sheet, "lcp", [], keep).reach!;
    expect(loose.reach).toEqual(opened(sheet, "lcp").reach);
    expect(tight.low).toBeGreaterThan(loose.reach!.low);
    expect(tight.high).toBeLessThan(loose.reach!.high);

    const sources = Object.fromEntries(
      [...sheet.cells].map(([name, { source }]) => [name, source]),
    );
    const asked = { sources, inputs, held: [], keep };
    expect([...prove({ ...asked, name: "lcp" })]).toEqual([{ reach: tight, words: [] }]);
    // What can't be asked is not proven either.
    expect([...prove({ ...asked, name: "label" })]).toEqual([]);
  });

  it("sees a circle in the branch that is not taken", () => {
    const sheet = page();
    sheet.set("a", "b");
    sheet.set("b", "a");
    sheet.set("c", "scripts > 0 ? 5 : a");
    expect(sheet.get("c")).toBe(5);
    expect(open(sheet, "c", inputs)).toMatch(/depend on itself/);
  });

  it("says why a cell can't be asked", () => {
    const sheet = page();
    expect(open(sheet, "label", inputs)).toMatch(/put together/);
    sheet.set("lcp", "download *");
    expect(open(sheet, "lcp", inputs)).toMatch(/error/);
  });

  it("treats an input that holds a formula as an answer", () => {
    const sheet = page();
    sheet.set("images", "scripts * 2");
    expect(opened(sheet, "lcp").inputs).toEqual(["scripts", "bandwidth"]);
  });

  it("knows what the answer leans on", () => {
    const sheet = page();
    const leans = leanings(opened(sheet, "lcp"), [180, 420, 9]);
    expect(leans.get("images")!.slope).toBeCloseTo(8 / 9, 12);
    expect(leans.get("scripts")!.slope).toBeCloseTo(8 / 9 + 0.5, 12);
    expect(leans.get("lcp")!.share).toBe(1);
  });
});
