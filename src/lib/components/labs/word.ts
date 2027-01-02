/** One word, and everything the labs can make it out of. */
import { follow, fragment, say } from "./address";

export const media = [
  { name: "Light", slug: "caustic-lens" },
  { name: "Shadow", slug: "caustic-lens", mode: "shadow" },
  { name: "Hologram", slug: "caustic-lens", mode: "hologram" },
  { name: "Ink", slug: "holo-cascade" },
  { name: "Particles", slug: "glyph-suite" },
  { name: "Marbles", slug: "glyph-suite", mode: "marbles" },
  { name: "Drums", slug: "glyph-suite", mode: "drum" },
  { name: "Sound", slug: "sonic-orbit", mode: "sung" },
  { name: "Bone", slug: "bone-script" },
  { name: "Machine", slug: "bone-script", mode: "machine" },
  { name: "Paper", slug: "one-cut" },
  { name: "Gel", slug: "hang-true" },
  { name: "Cells", slug: "flicker-field" },
  { name: "Life", slug: "flicker-field", mode: "life" },
  { name: "Chemistry", slug: "flicker-field", mode: "chemistry" },
] as const;
export type Medium = (typeof media)[number];

const letters = new Intl.Segmenter();
/** Letters as people count them: a plain cut would split an accent or an emoji in two. */
const count = (text: string) => [...letters.segment(text)].map(({ segment }) => segment);

export const clip = (word: string, most: number) =>
  count(word.slice(0, 16 * most))
    .slice(0, most)
    .join("");

/** Text with its caret, less the letters before the caret that are too many: those just put in. */
export function fit(text: string, caret: number, most: number) {
  const tail = text.slice(caret);
  const room = Math.max(0, most - count(tail).length);
  const head = count(text.slice(0, caret)).slice(0, room).join("");
  return { text: head + tail, caret: head.length };
}

/** The last word given to a lab, in full. It comes along to the next one, however one gets there. */
let last = "";
let saying = 0;

export const lastWord = () => last;

/** The address takes the word a little later: browsers allow only so many changes in a row. */
export function giveWord(word: string, delay: number) {
  last = word.trim();
  clearTimeout(saying);
  saying = window.setTimeout(() => say({ word: last || undefined }), delay);
}

export const leaveWord = () => clearTimeout(saying);

export function forgetWord() {
  last = "";
  say({ word: undefined });
}

/** Hears the word in the address or, if it has none, the last one given. */
export const followWord = (hear: (word: string) => void) =>
  follow((said) => {
    const word = said.word?.trim() || last;
    if (!word) return;
    giveWord(word, 0);
    hear(word);
  });

/** What the address of a medium says after the #. */
export const saidOf = (medium: Medium, word: string) => {
  const mode = "mode" in medium ? medium.mode : null;
  const when = (name: typeof mode) => (mode === name ? "" : undefined);
  return {
    word: word.trim() || undefined,
    shadow: when("shadow"),
    // What goes with the word is each lab's own.
    second: undefined,
    third: undefined,
    hologram: when("hologram"),
    rest: undefined,
    marbles: when("marbles"),
    drum: when("drum"),
    sung: when("sung"),
    machine: when("machine"),
    // It has corners of its own instead of a word.
    outline: undefined,
    life: when("life"),
    chemistry: when("chemistry"),
  };
};

export const linkTo = (medium: Medium, word: string) =>
  `/labs/${medium.slug}${fragment(saidOf(medium, word))}`;
