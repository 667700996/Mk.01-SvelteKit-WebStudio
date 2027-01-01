/** A question put to one answer of a sheet: which inputs may move, how far it can go, and what gets it there. */
import { solve } from "../ground/linear";
import { leastChange, tidy, type Goal } from "./ask";
import { enclose, reach, type Range, type Reach } from "./interval";
import { Sheet } from "./sheet";
import { choices, compile, NotAsked, run, slopes, sweep, type Tape } from "./tape";

export interface Input {
  name: string;
  min: number;
  max: number;
}

export interface Question {
  name: string;
  /** The inputs that may move, and what each was when the question was opened. */
  inputs: string[];
  start: number[];
  box: Range[];
  /** The answers that must stay where they were. */
  kept: (Goal & { name: string })[];
  /** Set for a number: the way to it, and how far it can go. */
  tape: Tape | null;
  reach: Reach | null;
  /** Set for a text: everything it could say, and whether it has been ruled out. */
  words: { text: string; possible: boolean }[];
}

/**
 * Opens a question, or says why the cell can't be asked. `keep` names the answers to keep, with how
 * far each may stray. An input that holds a formula is an answer, so it stays put.
 *
 * Proving how far an answer goes with others kept takes a while. `loose` puts that off, and gives
 * the ends as they are with nothing kept: true as well, only further out.
 */
export function open(
  sheet: Sheet,
  name: string,
  inputs: readonly Input[],
  held: ReadonlySet<string> = new Set(),
  keep: Readonly<Record<string, number>> = {},
  loose = false,
): Question | string {
  const cell = sheet.cells.get(name);
  if (!cell || cell.error) return `“${name}” has an error to put right first`;
  const free = inputs.filter((input) => {
    const type = sheet.cells.get(input.name)?.tree?.type;
    return type === "number" && !held.has(input.name);
  });
  const names = free.map((input) => input.name);
  const start = names.map((input) => sheet.get(input) as number);
  // A number typed past its range widens the range: it is already there.
  const box = free.map(
    ({ min, max }, i): Range => [Math.min(min, start[i]), Math.max(max, start[i])],
  );
  try {
    const kept = Object.entries(keep).map(([other, within]) => {
      const tape = compile(sheet, other, names);
      return { name: other, tape, want: slopes(tape, start).value, within };
    });
    const question: Question = {
      name,
      inputs: names,
      start,
      box,
      kept,
      tape: null,
      reach: null,
      words: [],
    };
    if (typeof cell.value === "number")
      return {
        ...question,
        tape: compile(sheet, name, names),
        reach: bounds(sheet, question, undefined, loose),
      };
    const words = typeof cell.value === "boolean" ? ["true", "false"] : choices(sheet, name);
    if (words.length < 2) return "This text is put together, not chosen";
    return {
      ...question,
      words: words.map((text) => ({
        text,
        possible: bounds(sheet, question, text, loose).high >= 0,
      })),
    };
  } catch (caught) {
    if (caught instanceof NotAsked) return caught.message;
    if (caught instanceof RangeError) return "These formulas run too deep to be asked";
    throw caught;
  }
}

/** A question by its parts, to be opened on another thread. */
export interface Inquiry {
  sources: Record<string, string>;
  name: string;
  inputs: Input[];
  held: string[];
  keep: Record<string, number>;
}

export type Proof = Pick<Question, "reach" | "words">;

/** The slow half of `open`: how far the answer goes with the others kept. */
export function* prove({ sources, name, inputs, held, keep }: Inquiry): Generator<Proof> {
  const question = open(new Sheet(sources), name, inputs, new Set(held), keep);
  if (typeof question === "string") return;
  const { reach, words } = question;
  yield { reach, words };
}

/**
 * How far the answer can go, proven. With answers to keep, the proof is Lagrange's: for any
 * multipliers m, the answer plus m · (how far the kept ones stray) is the answer itself wherever
 * they stay, so a bound on that sum, over every choice of inputs, bounds the answer. Any m gives a
 * true bound. The ones that balance the slopes at the furthest point found give a close one.
 */
function bounds(sheet: Sheet, question: Question, word?: string, loose = false): Reach {
  const { name, inputs, start, kept } = question;
  const tape = compile(sheet, name, inputs, word);
  const all = reach(tape, question.box);
  if (loose || !kept.length) return all;

  const box = shave(kept, question.box);
  const sizes = sizesOf(question);
  const here = slopes(tape, start).value;
  let boxes = all.boxes;
  const furthest = (end: number, side: 0 | 1) => {
    // The furthest point that keeps them, by halving the way to the end.
    let x = start;
    let [near, far] = [here, end];
    for (let i = 0; i < 24 && Number.isFinite(far); i++) {
      const want = i ? (near + far) / 2 : far;
      const goal = { tape, want, within: Math.abs(want - here) * 1e-6 + 1e-9 };
      const change = leastChange([...kept, goal], x, box, sizes, 2);
      if (change) [near, x] = [want, change.x];
      else far = want;
      if (near === far) break;
    }
    const free = box.map(([low, high], i) => {
      const edge = 1e-6 * (high - low);
      return x[i] > low + edge && x[i] < high - edge;
    });
    const dot = (a: Float64Array, b: Float64Array) =>
      a.reduce((s, v, i) => (free[i] ? s + v * b[i] : s), 0);
    const pull = slopes(tape, x).slope;
    const pulls = kept.map((goal) => slopes(goal.tape, x).slope);
    const balance = solve(
      pulls.map((a, j) => pulls.map((b, k) => dot(a, b) + (j === k ? 1e-9 : 0))),
      pulls.map((a) => -dot(a, pull)),
    );
    const leans = kept.map((goal, j) => ({ cell: goal.name, by: balance[j], from: goal.want }));
    const slack = kept.reduce((s, goal, j) => s + Math.abs(balance[j]) * goal.within, 0);
    const leaning = compile(sheet, name, inputs, word, leans);
    // Two proofs of the same thing, and the better of them: one that pins each input it can to an
    // end, and one that drops the boxes where nothing is kept.
    const proofs = [
      all,
      reach(leaning, box),
      reach(
        leaning,
        box,
        { ruledOut: breaks(kept), found: [near, near], at: [[...x], [...x]] },
        800,
      ),
    ];
    boxes += proofs[1].boxes + proofs[2].boxes;
    return {
      bound: side
        ? Math.min(...proofs.map((proof, i) => proof.high + (i && slack)))
        : Math.max(...proofs.map((proof, i) => proof.low - (i && slack))),
      found: near,
      at: [...x],
    };
  };
  // How far a word is from being said matters only on one side.
  const low =
    word === undefined
      ? furthest(all.found[0], 0)
      : { bound: all.low, found: all.found[0], at: all.at[0] };
  const high = furthest(all.found[1], 1);
  return {
    low: low.bound,
    high: high.bound,
    found: [low.found, high.found],
    at: [low.at, high.at],
    boxes,
  };
}

/** Whether no point of a box leaves the kept answers where they were. */
const breaks = (kept: readonly Goal[]) => (box: readonly Range[]) =>
  kept.some(({ tape, want, within }) => {
    const { v } = enclose(tape, box);
    const [low, high] = v[v.length - 1];
    return low > want + within || high < want - within;
  });

/** The box less every slice, at either end of an input, in which a kept answer can't stay. */
function shave(kept: readonly Goal[], box: readonly Range[]): Range[] {
  const empty = breaks(kept);
  const left = [...box];
  for (let round = 0; round < 2; round++)
    left.forEach((_, i) => {
      for (const side of [0, 1])
        for (let share = 0.5; share > 1e-3; share /= 2) {
          const [low, high] = left[i];
          const cut = side ? high - share * (high - low) : low + share * (high - low);
          if (!empty(left.with(i, side ? [cut, high] : [low, cut]))) continue;
          left[i] = side ? [low, cut] : [cut, high];
        }
    });
  return left;
}

/** What counts as a whole of each input: what it was, or a hundredth of its range if that is more. */
const sizesOf = ({ start, box }: Question) =>
  start.map((v, i) => Math.max(Math.abs(v), (box[i][1] - box[i][0]) / 100));

/**
 * What to set the inputs to so that the answer is `want`, to within `within`: the least change from
 * the start that does it and keeps what is kept. Null if none was found.
 */
export function ask(
  sheet: Sheet,
  question: Question,
  want: number | string,
  within = 0,
): Record<string, string> | null {
  const { name, inputs, start, box, kept, reach } = question;
  const attempt = (goal: Goal, seeds: number[][] = []) => {
    const goals = [...kept, goal];
    const change = leastChange(goals, start, box, sizesOf(question), 12, seeds);
    if (!change) return null;
    const x = tidy(goals, start, change.x);
    if (goal.met && !goal.met(x)) return null;
    return Object.fromEntries(inputs.map((input, i) => [input, String(x[i])]));
  };
  if (typeof want === "number")
    return attempt({ tape: compile(sheet, name, inputs), want, within }, reach?.at);

  const tape = compile(sheet, name, inputs, want);
  const met = (x: readonly number[]) => run(tape, x)[tape.holds!] === 1;
  if (met(start)) return Object.fromEntries(inputs.map((input, i) => [input, String(start[i])]));
  const margin = Math.abs(slopes(tape, start).value);
  // Just inside, so that rounding can't put it back outside. An `==` has no inside: only its edge.
  const inside = Math.max(1e-9, margin * 5e-4);
  return (
    attempt({ tape, want: inside, within: inside * 0.9, met }) ??
    attempt({ tape, want: 0, within: margin * 1e-9 + 1e-12, met })
  );
}

/** How the answer leans on each cell: its slope, and the share it moves for a change of one share. */
export function leanings({ tape }: Question, now: readonly number[]) {
  const found = new Map<string, { slope: number; share: number }>();
  if (!tape) return found;
  const v = run(tape, now);
  const pull = sweep(tape, v);
  const value = v[v.length - 1];
  for (const [cell, step] of tape.cells)
    found.set(cell, { slope: pull[step], share: value ? (pull[step] * v[step]) / value : 0 });
  return found;
}
