/**
 * Who may use whom. The engines stand on common ground, the pages stand on the engines, and nothing
 * leans the other way. An engine that needs another one says so here, by name.
 */
import { describe, expect, it } from "vitest";

const sources = import.meta.glob<string>("./**/*.{ts,svelte}", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** Mathematics and colours: no page, no canvas, no other folder. */
const GROUND = ["color", "random", "ground"];
/** How things run, last and are drawn. */
const WORKS = ["desk", "stage", "surface", "view", "word", "gl", "works"];
/** Engines that use what other engines know, and what they use. */
const CONTRACTS: Record<string, string[]> = {
  bone: ["glyph"],
  relay: ["audio", "gas", "glyph", "life", "optics", "shadow", "writer"],
  commission: ["gas", "life", "optics", "relay", "shadow", "writer"],
};

/** The folder of a module inside src/lib/engine, or the module itself if it lies there by itself. */
const partOf = (path: string) => path.match(/^\.\/lib\/engine\/([^/.]+)/)?.[1];

function resolve(from: string, to: string) {
  if (to.startsWith("$lib/")) return `./lib/${to.slice(5)}`;
  if (to.startsWith("$modules")) return `./modules${to.slice(8)}`;
  if (!to.startsWith(".")) return to;
  const at = from.split("/").slice(0, -1);
  for (const step of to.split("/")) {
    if (step === "..") at.pop();
    else if (step !== ".") at.push(step);
  }
  return at.join("/");
}
const uses = Object.entries(sources)
  .filter(([path]) => !path.includes(".test."))
  .flatMap(([path, text]) =>
    [...text.matchAll(/(?:from|import\(|import|new URL\()\s*["']([^"']+)["']/g)].map(([, to]) => ({
      path,
      to: resolve(path, to),
    })),
  );
const engines = uses.filter(({ path }) => partOf(path));

describe("the layers", () => {
  it("finds the uses that it is to judge", () => {
    expect(uses.length).toBeGreaterThan(300);
    expect(uses).toContainEqual({
      path: "./lib/engine/relay/hands/glass.ts",
      to: "./lib/engine/optics/lens",
    });
  });

  it("keeps every engine off the pages, and off Svelte", () => {
    const wrong = engines.filter(
      ({ to }) => /^(svelte|\$app)/.test(to) || (to.startsWith("./") && !partOf(to)),
    );
    expect(wrong).toEqual([]);
  });

  it("lets nobody use an engine that has not been promised to them", () => {
    const wrong = engines.filter(({ path, to }) => {
      const [own, other] = [partOf(path)!, partOf(to)];
      if (!other || own === other || GROUND.includes(other)) return false;
      if (GROUND.includes(own)) return true;
      if (WORKS.includes(other)) return false;
      return !CONTRACTS[own]?.includes(other);
    });
    expect(wrong).toEqual([]);
  });

  it("promises nothing that is not needed", () => {
    const idle = Object.entries(CONTRACTS).flatMap(([own, others]) =>
      others
        .filter((other) => !engines.some((u) => partOf(u.path) === own && partOf(u.to) === other))
        .map((other) => `${own} → ${other}`),
    );
    expect(idle).toEqual([]);
  });

  it("has no engines that need each other", () => {
    const visit = (part: string, way: string[]): string[] =>
      way.includes(part)
        ? [[...way, part].join(" → ")]
        : (CONTRACTS[part] ?? []).flatMap((next) => visit(next, [...way, part]));
    expect(Object.keys(CONTRACTS).flatMap((part) => visit(part, []))).toEqual([]);
  });

  it("loads engines only where a visitor asks for one", () => {
    // Whatever the front page, the frame of every page and the lists import directly, all visitors get.
    const front = [
      "./routes/+layout.svelte",
      "./routes/+page.svelte",
      "./routes/labs/+page.svelte",
    ];
    const heavy = uses.filter(({ path, to }) => {
      const part = partOf(to);
      return front.includes(path) && part && ![...GROUND, "surface"].includes(part);
    });
    expect(heavy).toEqual([]);
  });
});
