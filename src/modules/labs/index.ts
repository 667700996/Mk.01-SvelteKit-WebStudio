import { getExperiment, type ExperimentContent } from "$content";

interface LabExperiment extends ExperimentContent {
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
    "Neither the glass nor the solid nor the hologram knows a word: light does. All three are worked out backwards from it, then checked forwards: by two million rays, by the triangles of the finished solid, or by adding up every wave that leaves the pane. And each can be saved for a workshop.",
  ],
  [
    "hang-true",
    "Type a word, and the page looks for its moulds: shapes so wrong that their own weight puts them right. Then it lets go. What was cast falls, swings, and comes to rest as the word you typed. On Earth, that is: turn gravity down to that of the Moon, and it reads something else.",
  ],
  [
    "one-cut",
    "The folds are not a drawing from a book. The page works out every one of them for your word, and the order of a hundred layers and more, and then a second program checks that no paper goes through paper. You can save the folds and print them.",
  ],
  [
    "nine-points",
    "Nine are as many as four bars can take, and how many machines there are for them was worked out in 1992. The page leads all of them to your points, runs each one, and tells those that could be built from those that exist only on paper. Or it counts them again, from nothing, on your device.",
  ],
  [
    "bone-script",
    "Drag the weight, and the bone grows after it, with a proof of how little any shape at all could do with. Or have the word written: the page finds its strokes, the smallest cams that can carry a pen along them, and what those cams really write.",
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
    "The marbles are moved in whole numbers, so time can run backwards without losing a bit: that is how the page finds a gas that becomes the word. The drums solve an equation on the outline of each letter, and a second method counts the pitches, to check that none was missed.",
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
    "No cell can see the word. Each sees eight neighbours, and all share one rule of 3,864 numbers. The page carries what went wrong back through 48 steps of growing, on your GPU, and moves the rule until the word stands. Conway's rule is far smaller and has no way back, so there a solver looks for what became the word.",
  ],
];

export const labExperiments: LabExperiment[] = highlights.flatMap(([slug, highlight]) => {
  const content = getExperiment(slug);
  return content ? [{ ...content, highlight }] : [];
});
