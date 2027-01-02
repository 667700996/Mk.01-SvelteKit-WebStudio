/**
 * One answer of a sheet as straight-line code: a list of steps, each reading earlier ones, made by
 * unroll.ts. Forwards with numbers it gives the answer, backwards the slope against every input in
 * one sweep, and forwards with intervals (interval.ts) the bounds over whole ranges.
 *
 * Backwards is reverse accumulation: S. Linnainmaa, "Taylor expansion of the accumulated rounding
 * error," BIT 16(2), 1976.
 */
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

/** Reads the tape forwards: the value of every step, the answer last. A step with no finite value
 * is an error in the sheet, so here it is not a number, nor is anything that reads it. */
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
