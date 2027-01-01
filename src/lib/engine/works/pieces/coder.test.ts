import { describe, expect, it } from "vitest";
import { mulberry32 } from "../../random";
import { chanceOf, logitOf, reading, writing, type Coder } from "./coder";
import { cells, count, numbers } from "./fields";

const wrote = (describeIt: (coder: Coder) => void) => {
  const coder = writing();
  describeIt(coder);
  return coder.end();
};

const gzip = async (row: Int32Array) => {
  const squeezed = new Blob([row.slice()]).stream().pipeThrough(new CompressionStream("gzip"));
  return (await new Response(squeezed).arrayBuffer()).byteLength;
};

describe("the coder", () => {
  it("has no table entry that two browsers could round differently", () => {
    const close = (v: number) => Math.abs(v - Math.floor(v) - 0.5);
    for (let i = -2815; i <= 2815; i++) expect(close(chanceOf(i))).toBeGreaterThan(1e-7);
    for (let i = 0; i < 4096; i++) expect(close(logitOf(i))).toBeGreaterThan(1e-7);
  });

  it("comes within 3% and fifteen bytes of Shannon's bound where nothing but the odds is known", () => {
    for (const odds of [0.5, 0.2, 0.03, 0.002]) {
      const random = mulberry32(7);
      const bits = Array.from({ length: 60_000 }, () => (random() < odds ? 1 : 0));
      const bytes = wrote((coder) => bits.forEach((bit) => coder.bit(bit, 0, 0)));
      const ones = bits.reduce<number>((a, b) => a + b, 0) / bits.length;
      const bound = (-ones * Math.log2(ones) - (1 - ones) * Math.log2(1 - ones)) * bits.length;
      expect(8 * bytes.length).toBeGreaterThan(0.99 * bound);
      expect(8 * bytes.length).toBeLessThan(1.03 * bound + 120);
      const back = reading(bytes);
      expect(bits.every((bit) => back.bit(0, 0, 0) === bit)).toBe(true);
    }
  });

  it("believes whoever turns out to know", () => {
    const random = mulberry32(3);
    const bits = Array.from({ length: 20_000 }, () => (random() < 0.5 ? 1 : 0));
    // One opinion has seen the bit three places back, which is what the next one is.
    const all = (coder: Coder) => {
      const said: number[] = [];
      for (let i = 0; i < 60_000; i++)
        said.push(
          coder.bit(
            i < 9 ? bits[i] : said[i - 9] ^ said[i - 3],
            1,
            1,
            i % 7,
            (said[i - 9] ?? 0) * 2 + (said[i - 3] ?? 0),
          ),
        );
      return said;
    };
    const coder = writing();
    const said = all(coder);
    const bytes = coder.end();
    expect(bytes.length).toBeLessThan(60_000 / 8 / 40);
    expect(bytes.length).toBeGreaterThan(4);
    const back = reading(bytes);
    const again: number[] = [];
    for (let i = 0; i < 60_000; i++)
      again.push(back.bit(0, 1, 1, i % 7, (again[i - 9] ?? 0) * 2 + (again[i - 3] ?? 0)));
    expect(again).toEqual(said);
  });

  it("carries through a run of bytes that are all ones", () => {
    const bytes = wrote((coder) => {
      for (let i = 0; i < 400; i++) coder.plain(2 ** 32 - 1, 32);
      coder.plain(0, 32);
      coder.plain(5, 3);
    });
    const back = reading(bytes);
    for (let i = 0; i < 400; i++) expect(back.plain(0, 32)).toBe(2 ** 32 - 1);
    expect([back.plain(0, 32), back.plain(0, 3)]).toEqual([0, 5]);
  });
});

describe("fields", () => {
  const rows: Record<string, { row: Int32Array; across?: number }> = {
    "a slow wave": {
      row: Int32Array.from({ length: 6000 }, (_, i) => Math.round(9e6 * Math.sin(i / 40))),
    },
    "three tones": {
      row: Int32Array.from({ length: 12_000 }, (_, i) =>
        Math.round(9000 * Math.sin(i * 0.9) + 6000 * Math.sin(i * 1.7) + 4000 * Math.cos(i * 0.31)),
      ),
    },
    "a hill": {
      row: Int32Array.from({ length: 96 * 64 }, (_, i) =>
        Math.round(1e6 * Math.exp(-(((i % 96) - 40) ** 2 + (Math.floor(i / 96) - 30) ** 2) / 400)),
      ),
      across: 96,
    },
    "the ends of the range": {
      row: Int32Array.from([0, 2 ** 31 - 1, -(2 ** 31), 2 ** 31 - 1, 1, -1, -(2 ** 31), 0]),
    },
    nothing: { row: new Int32Array(0) },
    "one number": { row: Int32Array.of(-77) },
  };

  it.each(Object.keys(rows))("%s comes back to the last digit", (name) => {
    const { row, across } = rows[name];
    const bytes = wrote((coder) => {
      count(coder, row.length);
      numbers(coder, row.slice(), across);
    });
    const back = reading(bytes);
    const length = count(back, 0);
    expect(numbers(back, new Int32Array(length), across)).toEqual(row);
  });

  it("takes less than half the room that gzip needs for a smooth field", async () => {
    for (const name of ["a slow wave", "three tones", "a hill"]) {
      const { row, across } = rows[name];
      const bytes = wrote((coder) => numbers(coder, row.slice(), across));
      const steps = row.map((v, i) => v - (row[i - 1] ?? 0));
      const usual = Math.min(await gzip(row), await gzip(steps));
      expect(bytes.length, name).toBeLessThan(usual / 2);
    }
  });

  it("keeps cells in rows and in layers", () => {
    const random = mulberry32(4);
    for (const [width, height, layers] of [
      [40, 30, 1],
      [24, 24, 20],
      [1, 9, 1],
    ]) {
      const ball = Uint8Array.from({ length: width * height * layers }, (_, i) => {
        const [x, y] = [i % width, Math.floor(i / width) % height];
        const z = Math.floor(i / width / height);
        const deep = Math.hypot(x - width / 2, y - height / 2, z - layers / 2) - 9;
        return deep + random() < 0 ? 1 : 0;
      });
      const bytes = wrote((coder) => cells(coder, ball.slice(), width, height));
      expect(cells(reading(bytes), new Uint8Array(ball.length), width, height)).toEqual(ball);
      expect(bytes.length).toBeLessThan(ball.length / 16 + 24);
    }
  });
});
