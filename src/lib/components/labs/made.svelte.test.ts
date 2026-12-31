import { describe, expect, it, vi } from "vitest";

vi.mock("$app/navigation", () => ({ replaceState: () => {} }));
const { madeOf, newestWord, putDown } = await import("./made.svelte");

describe("the work of a visit", () => {
  it("is kept by medium and word, and a newer word does not take an older one's place", () => {
    expect(madeOf("Light", "SUN")).toBeUndefined();
    putDown("Light", "SUN", "first");
    putDown("Light", "MOON", "second");
    putDown("Light", "MOON", "third");
    expect(madeOf("Light", " SUN ")).toEqual({ word: "SUN", said: "first" });
    expect(madeOf("Light", "MOON")!.said).toBe("third");
    expect(madeOf("Bone", "MOON")).toBeUndefined();
    expect(newestWord()).toBe("MOON");
  });

  it("knows a word again that a lab cut short, set without its spaces or composed anew", () => {
    putDown("Cells", "LIGHTHOU", "a");
    expect(madeOf("Cells", "LIGHTHOUSES")!.word).toBe("LIGHTHOU");
    putDown("Drums", "AB", "b");
    expect(madeOf("Drums", "A B")!.said).toBe("b");
    putDown("Sound", "É".normalize("NFC"), "c");
    expect(madeOf("Sound", "É".normalize("NFD"))!.said).toBe("c");
  });

  it("has nothing to say of a blank", () => {
    putDown("Bone", "  ", "nothing");
    expect(madeOf("Bone", "")).toBeUndefined();
  });
});
