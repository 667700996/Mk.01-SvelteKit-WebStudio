/**
 * Unrolls the formulas behind one cell into a tape (tape.ts).
 *
 * A test such as `lcp <= budget` leaves two steps: whether it holds (1 or 0), and its margin, how
 * far it is from changing, so a question about words is one about numbers. It is the robustness of
 * A. Donzé and O. Maler, "Robust Satisfaction of Temporal Logic over Real-Valued Signals" (2010).
 */
import { after } from "./order";
import { references, type Node } from "./parser";
import type { Sheet } from "./sheet";
import type { Op, Step, Tape } from "./tape";

/** Thrown for a formula that numbers alone can't ask backwards. */
export class NotAsked extends Error {}

/** The margin of a word that a branch can never say, or always says. */
const FAR = Number.MAX_VALUE;

interface Truth {
  holds: number;
  /** Positive when the test holds, negative when it does not. */
  margin: number;
}

/** Unrolls `name`. The cells in `inputs` stay open; every other number is fixed. With `words`, the
 * tape ends in the margin by which the cell says exactly that. Each of `leans` adds a multiple of
 * how far another cell has strayed from where it was. */
export function compile(
  sheet: Sheet,
  name: string,
  inputs: string[],
  words?: string,
  leans: readonly { cell: string; by: number; from: number }[] = [],
): Tape {
  const open = new Map(inputs.map((input, i) => [input, i]));
  const steps: Step[] = [];
  const cells = new Map<string, number>();
  /** Which of the cells behind the answer make text. */
  const texts = new Map<string, boolean>();
  /** The truth of “this cell says this word”, for every pair that was needed. */
  const sayings = new Map<string, Truth>();
  const push = (op: Op, args: number[] = [], k = 0) => steps.push({ op, args, k }) - 1;
  const constant = (k: number) => push("const", [], k);
  const fold = (op: Op, args: number[]) => args.reduce((a, b) => push(op, [a, b]));

  const treeOf = (cell: string): Node => {
    const tree = sheet.cells.get(cell)?.tree;
    if (!tree) throw new NotAsked(`“${cell}” has no formula to ask`);
    return tree;
  };

  /** Cells in the order in which each can be unrolled: none has to call on another that is not. */
  const line = (from: string[], next: (tree: Node) => string[]) =>
    after(
      from,
      (id) => (open.has(id) ? [] : next(treeOf(id))),
      // The sheet never looks at the branch not taken. The tape holds both, so a circle can hide.
      (id) => {
        throw new NotAsked(`“${id}” can come to depend on itself`);
      },
    ).filter((id) => !open.has(id));

  const isText = (node: Node): boolean => {
    if (node.type === "string") return true;
    if (node.type === "name") return texts.get(node.name) ?? false;
    if (node.type === "ternary") return isText(node.then) || isText(node.otherwise);
    return node.type === "binary" && node.op === "+" && (isText(node.left) || isText(node.right));
  };

  const cell = (id: string): number => {
    const known = cells.get(id);
    if (known !== undefined) return known;
    const at = open.get(id);
    const step = at !== undefined ? push("input", [], at) : push("cell", [number(treeOf(id))]);
    cells.set(id, step);
    return step;
  };

  const number = (node: Node): number => {
    switch (node.type) {
      case "number":
        return constant(node.value);
      case "string":
        throw new NotAsked("Text can't be asked for as a number");
      case "name":
        return cell(node.name);
      case "ternary": {
        const { holds } = truth(node.test);
        return push("pick", [holds, number(node.then), number(node.otherwise)]);
      }
      case "unary":
        return node.op === "-" ? push("neg", [number(node.operand)]) : truth(node).holds;
      case "call":
        return call(node.callee, node.args.map(number));
      case "binary": {
        const op = ARITHMETIC[node.op];
        return op ? push(op, [number(node.left), number(node.right)]) : truth(node).holds;
      }
    }
  };

  const call = (name: string, args: number[]): number => {
    if (!args.length) throw new NotAsked(`“${name}” needs a number`);
    const [x] = args;
    switch (name) {
      case "min":
      case "max":
        return fold(name, args);
      case "sum":
        return fold("add", args);
      case "avg":
        return push("div", [fold("add", args), constant(args.length)]);
      case "clamp":
        if (args.length < 3) break;
        return push("min", [args[2], push("max", [args[1], x])]);
      case "round": {
        if (args.length < 2) return push("round", [x]);
        const unit = push("pow", [constant(10), args[1]]);
        return push("div", [push("round", [push("mul", [x, unit])]), unit]);
      }
      case "abs":
      case "sqrt":
      case "floor":
      case "ceil":
      case "log":
      case "ln":
      case "exp":
      case "sin":
      case "cos":
        return push(name, [x]);
    }
    throw new NotAsked(`“${name}” can't be asked backwards`);
  };

  const truth = (node: Node): Truth => {
    if (node.type === "unary" && node.op === "not") {
      const inner = truth(node.operand);
      return { holds: push("flip", [inner.holds]), margin: push("neg", [inner.margin]) };
    }
    if (node.type === "binary") {
      const { op, left, right } = node;
      if (op === "and" || op === "or") {
        const [a, b] = [truth(left), truth(right)];
        return {
          holds: push(op === "and" ? "both" : "either", [a.holds, b.holds]),
          margin: push(op === "and" ? "min" : "max", [a.margin, b.margin]),
        };
      }
      if (op === "==" || op === "!=") {
        const [text, other] = left.type === "string" ? [left, right] : [right, left];
        const same =
          text.type === "string" && isText(other)
            ? says(other, text.value)
            : equal(number(left), number(right));
        return op === "=="
          ? same
          : { holds: push("flip", [same.holds]), margin: push("neg", [same.margin]) };
      }
      if (op === "<" || op === "<=" || op === ">" || op === ">=") {
        const [a, b] = [number(left), number(right)];
        const [low, high] = op[0] === "<" ? [a, b] : [b, a];
        return {
          holds: push(op.length === 1 ? "lt" : "le", [low, high]),
          margin: push("sub", [high, low]),
        };
      }
    }
    // Any other number is true when it is not zero.
    const zero = equal(number(node), constant(0));
    return { holds: push("flip", [zero.holds]), margin: push("neg", [zero.margin]) };
  };

  const equal = (a: number, b: number): Truth => ({
    holds: push("eq", [a, b]),
    margin: push("neg", [push("abs", [push("sub", [a, b])])]),
  });

  /** The truth of “this formula says `wanted`”, followed down through the branches. */
  const says = (node: Node, wanted: string): Truth => {
    if (node.type === "string") {
      const same = node.value === wanted;
      return { holds: constant(+same), margin: constant(same ? FAR : -FAR) };
    }
    if (node.type === "name" && !open.has(node.name)) return said(node.name, wanted);
    if (node.type !== "ternary") {
      if (isText(node)) throw new NotAsked("This text is put together, not chosen");
      // A test says “true” or “false”.
      const test = truth(node);
      if (wanted === "true") return test;
      if (wanted !== "false") throw new NotAsked("Only a word can be asked for here");
      return { holds: push("flip", [test.holds]), margin: push("neg", [test.margin]) };
    }
    const test = truth(node.test);
    const [then, otherwise] = [says(node.then, wanted), says(node.otherwise, wanted)];
    return {
      holds: push("pick", [test.holds, then.holds, otherwise.holds]),
      margin: push("max", [
        push("min", [test.margin, then.margin]),
        push("min", [push("neg", [test.margin]), otherwise.margin]),
      ]),
    };
  };

  /** The same of a cell, which may only pass on what another says, and that one another. */
  const said = (id: string, wanted: string): Truth => {
    const key = (cell: string) => `${cell} ${wanted}`;
    const passes = (tree: Node) =>
      ends(tree).flatMap((end) =>
        end.type === "name" && !sayings.has(key(end.name)) ? [end.name] : [],
      );
    if (!sayings.has(key(id)))
      for (const cell of line([id], passes)) sayings.set(key(cell), says(treeOf(cell), wanted));
    return sayings.get(key(id))!;
  };

  for (const id of line([name, ...leans.map((lean) => lean.cell)], (tree) => [
    ...references(tree),
  ])) {
    texts.set(id, isText(treeOf(id)));
    if (!texts.get(id) && !(id === name && words !== undefined)) cell(id);
  }
  const answer = words === undefined ? null : said(name, words);
  let end = answer ? answer.margin : cell(name);
  for (const lean of leans) {
    const strayed = push("sub", [cell(lean.cell), constant(lean.from)]);
    end = push("add", [end, push("mul", [constant(lean.by), strayed])]);
  }
  // The answer is read from the last step, whichever one was made first.
  if (end !== steps.length - 1) push("cell", [end]);
  return { steps, inputs, cells, holds: answer?.holds };
}

const ARITHMETIC: Partial<Record<string, Op>> = {
  "+": "add",
  "-": "sub",
  "*": "mul",
  "/": "div",
  "%": "mod",
  "^": "pow",
};

/** What a formula can come out as: itself, or the ends of its branches. */
const ends = (node: Node): Node[] =>
  node.type === "ternary" ? [...ends(node.then), ...ends(node.otherwise)] : [node];

/** Every text a formula can choose between, or none if it makes text any other way. */
export function choices(sheet: Sheet, name: string): string[] {
  const found = new Set<string>();
  // It grows while it is read: a name leads on to what its own cell can say.
  const from = new Set([name]);
  for (const id of from) {
    const tree = sheet.cells.get(id)?.tree;
    for (const end of tree ? ends(tree) : [null]) {
      if (end?.type === "string") found.add(end.value);
      else if (end?.type === "name") from.add(end.name);
      else return [];
    }
  }
  return [...found];
}
