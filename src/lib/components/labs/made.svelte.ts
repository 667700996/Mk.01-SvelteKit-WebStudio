/** What each lab made of a word on this visit, and what its check found. A reload clears it. */
import { clip, type Medium } from "./word";

interface Piece {
  /** As the lab had it, which may be less than was typed. */
  word: string;
  said: string;
}
const pieces = $state<Record<string, Piece>>({});
let newest = $state("");

/** Labs have room for eight letters, and some have no use for a space. */
const key = (medium: Medium["name"], word: string) =>
  `${medium} ${clip(word.normalize("NFC").trim(), 8).replace(/\s/g, "")}`;

/** A lab puts its work down here once it is checked. */
export function putDown(medium: Medium["name"], word: string, said: string) {
  if (!word.trim()) return;
  newest = word.trim();
  pieces[key(medium, word)] = { word: newest, said };
}

export const madeOf = (medium: Medium["name"], word: string): Piece | undefined =>
  pieces[key(medium, word)];

export const newestWord = () => newest;
