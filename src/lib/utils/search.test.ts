import { describe, expect, it } from "vitest";
import { fuzzyMatch, highlight, search, type SearchEntry } from "./search";

describe("fuzzy search", () => {
  it("ranks whole-substring matches above word and subsequence matches", () => {
    const whole = fuzzyMatch("play", "Launch Playbook")!;
    const words = fuzzyMatch("launch book", "Launch Playbook")!;
    const subsequence = fuzzyMatch("lpb", "Launch Playbook");
    expect(whole.score).toBeGreaterThan(words.score);
    expect(subsequence === null || words.score > subsequence.score).toBe(true);
  });

  it("matches acronyms and rejects scattered noise", () => {
    expect(fuzzyMatch("dsh", "Design Systems for Humans")).not.toBeNull();
    expect(fuzzyMatch("zq", "Design Systems")).toBeNull();
    expect(fuzzyMatch("aeo", "Atlas Labs: Experience Operations")).not.toBeNull();
  });

  it("highlights matched characters as runs", () => {
    const { indices } = fuzzyMatch("aeth", "Aether")!;
    expect(highlight("Aether", indices)).toEqual([
      { text: "Aeth", match: true },
      { text: "er", match: false },
    ]);
  });

  it("falls back to descriptions and keywords without highlighting", () => {
    const entries: SearchEntry[] = [
      { id: "1", group: "Labs", label: "Sense Grid", keywords: ["crdt"] },
      { id: "2", group: "Labs", label: "Sonic Orbit", description: "WebAudio synth" },
    ];
    expect(search(entries, "crdt").map((m) => m.entry.id)).toEqual(["1"]);
    expect(search(entries, "webaudio")[0]).toMatchObject({ entry: { id: "2" }, indices: [] });
  });
});
