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
    slug: "caustic-lens",
    title: "Caustic Lens",
    summary:
      "Type a word, and the page shapes a pane of clear glass whose focused light is that word. Nothing is printed on it: only its relief carries the word.",
    status: "production",
    tech: ["Optimal transport", "Snell’s law", "WebGL2"],
    highlight:
      "Of all the ways to carry even light into a word, one moves it least, and that one never folds: so a single smooth surface can do it. The page finds that surface, checks it with two million rays, and saves it as a solid you can mill and polish.",
    links: getExperiment("caustic-lens")?.links ?? {},
  },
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
      "A living document whose numbers are formulas. Drag an input and the answers follow; drag an answer and the inputs move, by as little as will do.",
    status: "prototype",
    tech: ["Pratt parser", "Topological recompute", "Reverse-mode slopes", "Interval proofs"],
    highlight:
      "Ask for the answer you want. One sweep back through the formulas finds the slopes, the least change that does it moves the inputs, and interval arithmetic proves how far any answer can go.",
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
