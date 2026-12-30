import { getExperiment } from "$content";

export interface LabExperiment {
  slug: string;
  title: string;
  summary: string;
  status: "prototype" | "production" | "archived";
  tech: string[];
  highlight: string;
  links: {
    demo?: string;
    source?: string;
  };
}

export const statusLabel: Record<LabExperiment["status"], string> = {
  prototype: "Prototype",
  production: "Complete",
  archived: "Archived",
};

export const labExperiments: LabExperiment[] = [
  {
    slug: "sonic-orbit",
    title: "Sonic Orbit",
    summary:
      "A generative synthesiser whose live spectrum steers 16,384 GPU-instanced particles on orbital shells.",
    status: "production",
    tech: ["Web Audio API", "WebGL2 instancing", "Euclidean rhythms"],
    highlight:
      "Every sound is synthesised at runtime — FM bells, a filtered bass, a procedural reverb — and scheduled against the audio clock, so the groove holds even when the main thread stalls.",
    links: getExperiment("sonic-orbit")?.links ?? {},
  },
  {
    slug: "holo-cascade",
    title: "Holo Cascade",
    summary:
      "Type a word, and a bar of ink flows into it. Nothing is morphed: your GPU traces each miss back through the flow to find the forces.",
    status: "production",
    tech: ["WebGL2", "Adjoint method", "Stable Fluids"],
    highlight:
      "A hand-derived adjoint gives the slope for up to 270,000 forces at once, for about the price of two runs of the fluid. Drag through the word and it plans again, from your mess.",
    links: getExperiment("holo-cascade")?.links ?? {},
  },
  {
    slug: "glyph-suite",
    title: "Glyph Suite",
    summary:
      "A word of thousands of particles, drawn off the main thread. Or a drum: every letter rings with the pitches its own shape allows.",
    status: "production",
    tech: ["Web Workers", "Eigenvalues", "OffscreenCanvas"],
    highlight:
      "The page solves the drum equation on the outline of each letter when you stop typing, and a second method counts the pitches, to check that none was missed. Twins are two different shapes with the same pitches.",
    links: getExperiment("glyph-suite")?.links ?? {},
  },
  {
    slug: "sense-grid",
    title: "Sense Grid",
    summary:
      "Two replicas of a CRDT, joined by a network you can break: latency, loss, duplication and partitions.",
    status: "prototype",
    tech: ["LWW-Map CRDT", "Hybrid logical clocks", "BroadcastChannel"],
    highlight:
      "Merge is a join on a semilattice — commutative, associative, idempotent — so the replicas converge however badly the network behaves. Open a second tab and they sync across tabs too.",
    links: getExperiment("sense-grid")?.links ?? {},
  },
  {
    slug: "quantum-docs",
    title: "Quantum Docs",
    summary:
      "A living document whose numbers are formulas, recomputed incrementally through a reactive dependency graph.",
    status: "prototype",
    tech: ["Pratt parser", "Topological recompute", "Tarjan SCC"],
    highlight:
      "Drag any input and exactly the cells downstream of it recompute, each once, in topological order; circular references are caught and named instead of overflowing the stack.",
    links: getExperiment("quantum-docs")?.links ?? {},
  },
  {
    slug: "flicker-field",
    title: "Flicker Field",
    summary:
      "Gray–Scott reaction–diffusion integrated on the GPU, growing coral, mitosis and labyrinths out of the wordmark.",
    status: "production",
    tech: ["WebGL2", "RG32F ping-pong", "9-point Laplacian"],
    highlight:
      "Two virtual chemicals, one feed rate and one kill rate. Cross Pearson's map from one region to the next and watch a different kind of life take over.",
    links: getExperiment("flicker-field")?.links ?? {},
  },
];
