import { VERSION as kitVersion } from "@sveltejs/kit";
import { VERSION as svelteVersion } from "svelte/compiler";

import pkg from "../../../package.json";
import { buildSeo } from "$lib/utils/seo";

const ENGINES: Record<string, { name: string; lab: string; technique: string }> = {
  optics: {
    name: "Optics",
    lab: "caustic-lens",
    technique: "Optimal transport, exact refraction",
  },
  shadow: {
    name: "Shadow",
    lab: "caustic-lens",
    technique: "Voxel carving, simulated annealing",
  },
  hologram: {
    name: "Hologram",
    lab: "caustic-lens",
    technique: "Fourier optics, and the same sum in full",
  },
  bone: {
    name: "Bone",
    lab: "bone-script",
    technique: "Topology optimisation, multigrid",
  },
  writer: {
    name: "Writer",
    lab: "bone-script",
    technique: "Cam synthesis, route inspection",
  },
  fluid: {
    name: "Fluid",
    lab: "holo-cascade",
    technique: "Stable Fluids and their discrete adjoint",
  },
  soft: {
    name: "Soft",
    lab: "hang-true",
    technique: "Inverse elasticity, implicit dynamics",
  },
  fold: { name: "Fold", lab: "one-cut", technique: "Straight skeleton, layers by proof" },
  linkage: {
    name: "Linkage",
    lab: "nine-points",
    technique: "Homotopy continuation, monodromy",
  },
  tissue: { name: "Tissue", lab: "flicker-field", technique: "Neural cellular automaton, taught" },
  life: { name: "Life", lab: "flicker-field", technique: "SAT solver, checked proofs" },
  reaction: {
    name: "Reaction",
    lab: "flicker-field",
    technique: "Gray–Scott, and its adjoint to find the seeds",
  },
  audio: { name: "Audio", lab: "sonic-orbit", technique: "Phase retrieval, look-ahead scheduler" },
  gas: { name: "Gas", lab: "glyph-suite", technique: "Reversible dynamics in whole numbers" },
  glyph: { name: "Glyph", lab: "glyph-suite", technique: "Drum equation" },
  swarm: { name: "Swarm", lab: "glyph-suite", technique: "Assignment by auction, with a proof" },
  relay: { name: "Relay", lab: "relay", technique: "Six engines in a row, and a blind reader" },
  commission: {
    name: "Commission",
    lab: "pieces",
    technique: "One question for six engines, and their stages",
  },
  works: { name: "Works", lab: "pieces", technique: "Context mixing, arithmetic coding, seals" },
  crdt: { name: "CRDT", lab: "sense-grid", technique: "HLC + LWW-Map, anti-entropy" },
  calc: { name: "Calc", lab: "quantum-docs", technique: "Pratt parser, Kahn + Tarjan" },
  gl: { name: "GL", lab: "", technique: "WebGL2 passes, targets, diagnostics" },
  ground: { name: "Ground", lab: "", technique: "Planar maps, SAT, sparse equations" },
  core: { name: "Core", lab: "", technique: "Canvas lifecycle, OKLab colour, seeded PRNG" },
};

/** Lines of code, GLSL programs and test cases per engine, counted from the source itself. */
function engineStats() {
  const sources = import.meta.glob<string>("/src/lib/engine/**/*.ts", {
    query: "?raw",
    import: "default",
    eager: true,
  });
  const zero = () => ({ lines: 0, shaders: 0, tests: 0 });
  const stats = new Map<string, ReturnType<typeof zero>>();
  for (const [path, source] of Object.entries(sources)) {
    const folder = /\/engine\/([^/]+)\//.exec(path)?.[1] ?? "core";
    const entry = stats.get(folder) ?? zero();
    if (path.endsWith(".test.ts")) {
      entry.tests += (source.match(/^\s*it(?:\.each\([\s\S]*?\))?\(/gm) ?? []).length;
    } else {
      entry.lines += source.split("\n").filter((line) => line.trim()).length;
      // One entry point per shader stage, whether or not it shares a header.
      entry.shaders += (source.match(/void main\(\)/g) ?? []).length;
    }
    stats.set(folder, entry);
  }
  const total = zero();
  for (const entry of stats.values()) {
    total.lines += entry.lines;
    total.shaders += entry.shaders;
    total.tests += entry.tests;
  }
  const unnamed = [...stats.keys()].filter((folder) => !(folder in ENGINES));
  if (unnamed.length) throw new Error(`The colophon does not name ${unnamed.join(", ")}`);
  const engines = Object.entries(ENGINES).map(([folder, meta]) => ({
    ...meta,
    folder,
    ...(stats.get(folder) ?? zero()),
  }));
  return { engines, total };
}

// Facts about the build, read from source at prerender time — never typed by hand.
export const load = () => {
  const runtime = Object.keys(
    (pkg as { dependencies?: Record<string, string> }).dependencies ?? {},
  );
  const routes = Object.keys(import.meta.glob("/src/routes/**/+page.svelte"));

  return {
    build: {
      svelte: svelteVersion,
      kit: kitVersion,
      runtimeDependencies: runtime.length,
      routes: routes.length,
      builtAt: new Date().toISOString(),
    },
    engines: engineStats(),
    seo: buildSeo({
      title: "Colophon — How this site is built",
      description:
        "The system behind MK.01, with performance measured live in your browser: Web Vitals, contrast ratios, the fluid type scale, and the grid.",
      path: "/colophon",
    }),
  };
};
