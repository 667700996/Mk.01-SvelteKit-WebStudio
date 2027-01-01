/** Every flat part of a machine on one sheet, in millimetres, for a laser or a saw. */
import type { Point } from "./planar";

/** A part that is cut from a plate: its outline and its holes. */
export interface Part {
  title: string;
  points: readonly Point[];
  holes: readonly (readonly [middle: Point, radius: number])[];
  /** What else is cut out of it. */
  window?: readonly Point[];
  /** What else the workshop has to know about it. */
  note: string;
}

const WIDE = 400;
const EDGE = 10;
/** How many letters fit in a line of a note, and how much room a letter takes at most. */
const LETTERS = 34;
const LETTER = 1.7;

/** A note in lines that are not too long. */
function lines(note: string): string[] {
  const out = [""];
  for (const word of note.split(" ")) {
    const last = out[out.length - 1];
    if (last && last.length + word.length >= LETTERS) out.push(word);
    else out[out.length - 1] = last ? `${last} ${word}` : word;
  }
  return out;
}

/** Puts the parts side by side in rows, each with its name and its note under it. */
export function sheetOf(title: string, parts: readonly Part[], notes: readonly string[]): string {
  const safe = (text: string) => text.replace(/[&<>]/g, (sign) => `&#${sign.codePointAt(0)};`);
  const round = (v: number) => String(Math.round(v * 1e6) / 1e6);
  const write = (x: number, y: number, text: string) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${safe(text)}</text>`;
  const line = (points: readonly Point[]) =>
    `<path d="M${points.map(([u, v]) => `${round(u)} ${round(v)}`).join("L")}Z"/>`;
  let [x, y, row, width] = [EDGE, EDGE, 0, 0];
  const placed = parts.map(({ title, points, holes, window = [], note }) => {
    // On paper y runs down.
    const flat = points.map(([u, v]): Point => [u, -v]);
    const [us, vs] = [flat.map(([u]) => u), flat.map(([, v]) => v)];
    const [left, top] = [Math.min(...us), Math.min(...vs)];
    const [w, h] = [Math.max(...us) - left, Math.max(...vs) - top];
    const text = [title, ...lines(note)];
    const wide = Math.max(w, LETTER * Math.max(...text.map(({ length }) => length)));
    if (x > EDGE && x + wide > WIDE) [x, y, row] = [EDGE, y + row + 8, 0];
    const cut =
      line(flat) +
      (window.length ? line(window.map(([u, v]) => [u, -v])) : "") +
      holes.map(([[u, v], r]) => `<circle cx="${round(u)}" cy="${round(-v)}" r="${r}"/>`).join("");
    const at = `<g><title>${safe(title)}</title><g transform="translate(${round(x - left)} ${round(y - top)})">${cut}</g>${text.map((each, i) => write(x, y + h + 6 + 4 * i, each)).join("")}</g>`;
    x += wide + 8;
    row = Math.max(row, h + 6 + 4 * text.length);
    width = Math.max(width, x);
    return at;
  });
  const low = y + row + 8;
  const size = [
    Math.max(width, EDGE + LETTER * Math.max(0, ...notes.map(({ length }) => length))),
    low + 5 * notes.length + 4,
  ].map((v) => v.toFixed(1));
  const last = notes.map((note, i) => write(EDGE, low + 5 * i, note));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size[0]}mm" height="${size[1]}mm" viewBox="0 0 ${size.join(" ")}"><title>${safe(title)}</title><g fill="none" stroke="#000" stroke-width="0.1">${placed.join("")}${last.join("")}</g><style>text{font:3px sans-serif;fill:#d00;stroke:none}</style></svg>`;
}
