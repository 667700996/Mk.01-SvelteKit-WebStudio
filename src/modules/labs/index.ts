import { getExperiment, type ExperimentContent } from "$content";

export interface LabExperiment extends ExperimentContent {
  highlight: string;
}

export const statusLabel: Record<LabExperiment["status"], string> = {
  prototype: "Prototype",
  production: "Complete",
  archived: "Archived",
};

/** The labs in their order, and the line under each. All else about them is in their content. */
const highlights: [slug: string, highlight: string][] = [
  [
    "caustic-lens",
    "Neither the glass nor the solid knows the word: rays do. Both are worked out backwards from the light, then checked forwards, by two million rays or by the triangles of the finished solid, and either can be saved for a workshop.",
  ],
  [
    "bone-script",
    "Drag the weight, and the bone grows after it. The finished plate is solved again on a finer grid, and a proof from the other side says how little bone any shape at all could do with.",
  ],
  [
    "sonic-orbit",
    "No sound can fill a letter: where its picture is even, it has a hole for every cell. Left to itself the search puts most of them on triangles, as whirls stand in a superconductor.",
  ],
  [
    "holo-cascade",
    "A hand-derived adjoint gives the slope for up to 270,000 forces at once, for about the price of two runs of the fluid. Drag through the word and it plans again, from your mess.",
  ],
  [
    "glyph-suite",
    "The page solves the drum equation on the outline of each letter when you stop typing, and a second method counts the pitches, to check that none was missed. Ask for a chord, and it works backwards: the slope of every pitch against every point of the outline shows which way to move it.",
  ],
  [
    "sense-grid",
    "Three rules make the replicas agree. Take one away, and a search through every schedule finds the shortest way for things to go wrong, then plays it on live replicas.",
  ],
  [
    "quantum-docs",
    "Ask for the answer you want. One sweep back through the formulas finds the slopes, the least change that does it moves the inputs, and interval arithmetic proves how far any answer can go.",
  ],
  [
    "flicker-field",
    "No cell can see the word. Each sees eight neighbours, and all share one rule of 3,864 numbers. The page carries what went wrong back through 48 steps of growing, on your GPU, and moves the rule until the word stands. The Game of Life has a rule as small and no way back, so there a solver looks for what became the word.",
  ],
];

export const labExperiments: LabExperiment[] = highlights.flatMap(([slug, highlight]) => {
  const content = getExperiment(slug);
  return content ? [{ ...content, highlight }] : [];
});
