/**
 * One answer of a sheet as straight-line code.
 *
 * The formulas behind a cell are unrolled into a tape: a list of steps, each
 * reading earlier ones. The same tape is then read three ways. Forwards with
 * numbers it gives the answer; backwards it gives the slope of the answer
 * against every input in one sweep (reverse-mode differentiation); and forwards
 * with intervals (interval.ts) it bounds the answer over whole ranges of inputs.
 *
 * A test such as `lcp <= budget` leaves two steps: whether it holds (1 or 0),
 * and its margin, how far it is from changing. The margin turns a question about
 * words ("when does this say “over budget”?") into one about numbers.
 *
 * The backward sweep is reverse accumulation: S. Linnainmaa, "Taylor expansion of the accumulated
 * rounding error," BIT 16(2), 1976. The margin is the robustness of A. Donzé and O. Maler, "Robust
 * Satisfaction of Temporal Logic over Real-Valued Signals," FORMATS, 2010.
 */
import type { Node } from "./parser";
import type { Sheet } from "./sheet";

export type Op =
  | "input"
  | "const"
  | "add"
  | "sub"
  | "mul"
  | "div"
  | "mod"
  | "pow"
  | "neg"
  | "abs"
  | "min"
  | "max"
  | "sqrt"
  | "exp"
  | "ln"
  | "log"
  | "sin"
  | "cos"
  | "floor"
  | "ceil"
  | "round"
  | "le"
  | "lt"
  | "eq"
  | "both"
  | "either"
  | "flip"
  | "pick"
  | "cell";

export interface Step {
  op: Op;
  /** Earlier steps this one reads. */
  args: readonly number[];
  /** The value of a `const`; which input an `input` is. */
  k: number;
}

export interface Tape {
  steps: Step[];
  inputs: string[];
  /** The step that holds each cell's value. */
  cells: Map<string, number>;
  /** For a word: the step that is 1 where the cell says it. */
  holds?: number;
}

/** Thrown for a formula that numbers alone can't ask backwards. */
export class NotAsked extends Error {}

/** The margin of a word that a branch can never say, or always says. */
const FAR = Number.MAX_VALUE;

interface Truth {
  holds: number;
  /** Positive when the test holds, negative when it does not. */
  margin: number;
}

/**
 * Unrolls `name`. The cells in `inputs` stay open; every other number is fixed. With
 * `words`, the tape ends in the margin by which the cell says exactly that. Each of `leans` adds a
 * multiple of how far another cell has strayed from where it was.
 */
export function compile(
  sheet: Sheet,
  name: string,
  inputs: string[],
  words?: string,
  leans: readonly { cell: string; by: number; from: number }[] = [],
): Tape {
  const steps: Step[] = [];
  const cells = new Map<string, number>();
  const push = (op: Op, args: number[] = [], k = 0) => steps.push({ op, args, k }) - 1;
  const constant = (k: number) => push("const", [], k);
  const fold = (op: Op, args: number[]) => args.reduce((a, b) => push(op, [a, b]));

  const treeOf = (cell: string): Node => {
    const tree = sheet.cells.get(cell)?.tree;
    if (!tree) throw new NotAsked(`“${cell}” has no formula to ask`);
    return tree;
  };

  // The sheet never looks at the branch not taken; the tape holds both, so a circle can hide here.
  const within = new Set<string>();
  /** Follows a name into the cell behind it, unless it is being followed already. */
  const follow = <T>(id: string, to: (tree: Node) => T): T => {
    if (within.has(id)) throw new NotAsked(`“${id}” can come to depend on itself`);
    within.add(id);
    const result = to(treeOf(id));
    within.delete(id);
    return result;
  };

  /** Whether a formula makes text. Only a name can lead to another cell. */
  const isText = (node: Node): boolean => {
    if (node.type === "string") return true;
    if (node.type === "name") return !inputs.includes(node.name) && follow(node.name, isText);
    if (node.type === "ternary") return isText(node.then) || isText(node.otherwise);
    return node.type === "binary" && node.op === "+" && (isText(node.left) || isText(node.right));
  };

  const cell = (id: string): number => {
    const known = cells.get(id);
    if (known !== undefined) return known;
    const at = inputs.indexOf(id);
    const step = at >= 0 ? push("input", [], at) : push("cell", [follow(id, number)]);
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
    if (node.type === "name" && !inputs.includes(node.name))
      return follow(node.name, (tree) => says(tree, wanted));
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

  const said = words === undefined ? null : follow(name, (tree) => says(tree, words));
  let end = said ? said.margin : cell(name);
  for (const lean of leans) {
    const strayed = push("sub", [cell(lean.cell), constant(lean.from)]);
    end = push("add", [end, push("mul", [constant(lean.by), strayed])]);
  }
  // The answer is read from the last step, whichever one was made first.
  if (end !== steps.length - 1) push("cell", [end]);
  return { steps, inputs, cells, holds: said?.holds };
}

const ARITHMETIC: Partial<Record<string, Op>> = {
  "+": "add",
  "-": "sub",
  "*": "mul",
  "/": "div",
  "%": "mod",
  "^": "pow",
};

/** Every text a formula can choose between, or none if it makes text any other way. */
export function choices(sheet: Sheet, name: string): string[] {
  const found = new Set<string>();
  const seen = new Set<string>();
  const walk = (node: Node | null | undefined): boolean => {
    if (node?.type === "string") found.add(node.value);
    else if (node?.type === "ternary") return walk(node.then) && walk(node.otherwise);
    else if (node?.type === "name" && !seen.has(node.name)) {
      seen.add(node.name);
      return walk(sheet.cells.get(node.name)?.tree);
    } else return false;
    return true;
  };
  return walk(sheet.cells.get(name)?.tree) ? [...found] : [];
}

const COMPUTE: Record<Op, (a: number, b: number, c: number) => number> = {
  input: () => NaN,
  const: () => NaN,
  add: (a, b) => a + b,
  sub: (a, b) => a - b,
  mul: (a, b) => a * b,
  div: (a, b) => a / b,
  mod: (a, b) => a % b,
  pow: (a, b) => (a === a ? a ** b : NaN),
  neg: (a) => -a,
  abs: Math.abs,
  min: (a, b) => Math.min(a, b),
  max: (a, b) => Math.max(a, b),
  sqrt: Math.sqrt,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
  sin: Math.sin,
  cos: Math.cos,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  // A test of something with no value has no answer either.
  le: (a, b) => (a <= b ? 1 : a > b ? 0 : NaN),
  lt: (a, b) => (a < b ? 1 : a >= b ? 0 : NaN),
  eq: (a, b) => (a === b ? 1 : a !== a || b !== b ? NaN : 0),
  both: (a, b) => (a === 0 ? 0 : a * b),
  either: (a, b) => (a === 0 ? b : a),
  flip: (a) => 1 - a,
  pick: (test, a, b) => (test === 0 ? b : test === 1 ? a : NaN),
  cell: (a) => a,
};

/**
 * Reads the tape forwards: the value of every step, the answer last. A step with no finite value
 * is an error in the sheet, so here it is not a number, nor is anything that reads it.
 */
export function run(tape: Tape, x: ArrayLike<number>): Float64Array {
  const v = new Float64Array(tape.steps.length);
  tape.steps.forEach(({ op, args, k }, i) => {
    if (op === "input") v[i] = x[k];
    else if (op === "const") v[i] = k;
    else {
      const value = COMPUTE[op](v[args[0]], v[args[1]], v[args[2]]);
      v[i] = Number.isFinite(value) ? value : NaN;
    }
  });
  return v;
}

export const answer = (tape: Tape, x: ArrayLike<number>) => run(tape, x)[tape.steps.length - 1];

/**
 * How a step answers to each thing it reads. `v` is its own value. At a corner (the kink of
 * `abs`, a tie in `min`) it takes one side. Tests have no slope, so a choice passes on only the
 * slope of the branch taken; rounding counts as no rounding, or no question could get through it.
 */
const SLOPES: Partial<Record<Op, (a: number, b: number, v: number) => [number, number?, number?]>> =
  {
    add: () => [1, 1],
    sub: () => [1, -1],
    mul: (a, b) => [b, a],
    div: (a, b) => [1 / b, -a / (b * b)],
    mod: (a, b) => [1, -Math.trunc(a / b)],
    pow: (a, b, v) => [b === 0 ? 0 : b * a ** (b - 1), a > 0 ? v * Math.log(a) : 0],
    neg: () => [-1],
    abs: (a) => [a < 0 ? -1 : 1],
    min: (a, b) => (a <= b ? [1, 0] : [0, 1]),
    max: (a, b) => (a >= b ? [1, 0] : [0, 1]),
    sqrt: (_a, _b, v) => [0.5 / v],
    exp: (_a, _b, v) => [v],
    ln: (a) => [1 / a],
    log: (a) => [1 / (a * Math.LN10)],
    sin: (a) => [Math.cos(a)],
    cos: (a) => [-Math.sin(a)],
    floor: () => [1],
    ceil: () => [1],
    round: () => [1],
    pick: (test) => (test ? [0, 1, 0] : [0, 0, 1]),
    cell: () => [1],
  };

/** Reads the tape backwards: the slope of the answer against every step, in one sweep. */
export function sweep(tape: Tape, v: Float64Array): Float64Array {
  const pull = new Float64Array(v.length);
  pull[v.length - 1] = 1;
  for (let i = v.length - 1; i >= 0; i--) {
    if (!pull[i]) continue;
    const { op, args } = tape.steps[i];
    const slopes = SLOPES[op]?.(v[args[0]], v[args[1]], v[i]);
    slopes?.forEach((slope, n) => {
      if (slope) pull[args[n]] += pull[i] * slope!;
    });
  }
  return pull;
}

/** The answer, and its slope against every input. */
export function slopes(tape: Tape, x: ArrayLike<number>) {
  const v = run(tape, x);
  const pull = sweep(tape, v);
  const slope = new Float64Array(tape.inputs.length);
  tape.steps.forEach(({ op, k }, i) => {
    if (op === "input") slope[k] += pull[i];
  });
  return { value: v[v.length - 1], slope };
}
