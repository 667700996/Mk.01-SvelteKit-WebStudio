/** The document of Quantum Docs: its sentences, the formulas behind them, and how its numbers read. */
import type { Input } from "$lib/engine/calc/question";

interface Dial extends Input {
  step: number;
  unit: string;
}

export const INPUTS: readonly Dial[] = [
  { name: "scripts", min: 0, max: 2000, step: 5, unit: "KB" },
  { name: "images", min: 0, max: 5000, step: 10, unit: "KB" },
  { name: "fonts", min: 0, max: 400, step: 5, unit: "KB" },
  { name: "bandwidth", min: 0.5, max: 100, step: 0.5, unit: "Mbps" },
  { name: "rtt", min: 5, max: 600, step: 5, unit: "ms" },
];

export const DEFINITIONS: Readonly<Record<string, string>> = {
  scripts: "180",
  images: "420",
  fonts: "60",
  bandwidth: "9",
  rtt: "150",
  weight: "scripts + images + fonts",
  handshake: "rtt * 3",
  download: "weight * 8 / bandwidth",
  parse: "scripts * 1.2",
  lcp: "handshake + download + parse * 0.4",
  budget: "2500",
  verdict: 'lcp <= budget ? "inside the budget" : lcp <= 4000 ? "over budget" : "far over budget"',
  headroom: "abs(budget - lcp)",
};

/** The answer that is asked first. */
export const ASKED = "lcp";

const PROSE = [
  "A page ships [scripts] of JavaScript, [images] of images and [fonts] of web fonts — [weight] in all. Over a [bandwidth] connection with [rtt] round trips, connecting takes [handshake], the bytes take [download], and a mid-range phone spends [parse] compiling script.",
  "The largest paint lands near [lcp] — [verdict], by [headroom].",
];

interface Word {
  text: string;
  /** The cell whose value stands here, with `text` right after it. */
  cell?: string;
}

/** The sentences, word by word: a number, its unit and its comma are one word, and never part. */
export const PARAGRAPHS: readonly (readonly Word[])[] = PROSE.map((paragraph) =>
  paragraph.split(" ").map((word) => {
    const [, cell, text] = /^\[(\w+)\](.*)$/.exec(word) ?? [];
    return cell ? { cell, text } : { text: word };
  }),
);

/** What the answers in the sentences are measured in. */
export const UNITS: Readonly<Record<string, "ms" | "KB">> = {
  weight: "KB",
  handshake: "ms",
  download: "ms",
  parse: "ms",
  lcp: "ms",
  headroom: "ms",
};

/** Three figures, or every whole one there is. */
const figures = (v: number) => (Math.abs(v) >= 99.95 ? String(Math.round(v)) : v.toPrecision(3));

/** A value of this cell, as the document writes it. */
export function show(name: string, v: number) {
  const unit = UNITS[name];
  if (unit === "KB") return `${(Math.round(v) || 0).toLocaleString("en")} KB`;
  if (unit === "ms")
    return Math.abs(v) >= 999.5 ? `${figures(v / 1000)} s` : `${Math.round(v) || 0} ms`;
  return String(+v.toPrecision(3));
}

/** Half of the last figure that is shown. */
export const within = (name: string, v: number) =>
  UNITS[name] && Math.abs(v) < 1000
    ? 0.5
    : 10 ** (Math.floor(Math.log10(Math.abs(v) || 1)) - 2) / 2;

/** The nearest number of four figures at most, for an answer that is dragged. */
export const round = (v: number) => {
  const unit = 10 ** Math.max(-2, Math.floor(Math.log10(Math.abs(v) || 1)) - 3);
  return Math.round(v / unit) * unit;
};

export const signed = (v: number, digits: number) =>
  `${v < 0 ? "−" : "+"}${Math.abs(v).toLocaleString("en", { maximumFractionDigits: digits })}`;
