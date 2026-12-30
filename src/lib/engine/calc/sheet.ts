/**
 * A reactive dependency graph of named formulas — the engine of a living document.
 *
 * Editing a cell recomputes exactly the cells downstream of it, each once, in
 * topological order (Kahn's algorithm over the affected subgraph). Cycles are
 * found with Tarjan's strongly-connected-components algorithm and reported
 * with their path, instead of overflowing the stack. Errors propagate:
 * a cell that reads a broken cell is broken too, and says which one.
 */
import { FormulaError, parse, references, type Node, type Span } from "./parser";

export type Value = number | string | boolean;

export interface CellError {
  kind: "syntax" | "reference" | "cycle" | "type" | "upstream";
  message: string;
  span?: Span;
}

export interface Cell {
  name: string;
  source: string;
  tree: Node | null;
  deps: string[];
  value: Value | null;
  error: CellError | null;
}

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  min: Math.min,
  max: Math.max,
  abs: Math.abs,
  sqrt: Math.sqrt,
  floor: Math.floor,
  ceil: Math.ceil,
  log: Math.log10,
  ln: Math.log,
  exp: Math.exp,
  sin: Math.sin,
  cos: Math.cos,
  round: (x, digits = 0) => Math.round(x * 10 ** digits) / 10 ** digits,
  clamp: (x, lo, hi) => Math.min(hi, Math.max(lo, x)),
  sum: (...xs) => xs.reduce((a, b) => a + b, 0),
  avg: (...xs) => xs.reduce((a, b) => a + b, 0) / Math.max(xs.length, 1),
};

export const builtins = Object.keys(FUNCTIONS);

class EvalError extends Error {
  constructor(readonly error: CellError) {
    super(error.message);
  }
}

/** Stops at the first step with no finite value, where the span still points at the culprit. */
function evaluate(node: Node, read: (name: string, span: Span) => Value): Value {
  const value = compute(node, read);
  if (typeof value === "number" && !Number.isFinite(value))
    throw new EvalError({ kind: "type", message: "The result is not a finite number", span: node });
  return value;
}

function asNumber(value: Value, span: Span): number {
  if (typeof value === "string")
    throw new EvalError({ kind: "type", message: `Expected a number, got “${value}”`, span });
  return Number(value);
}

function compute(node: Node, read: (name: string, span: Span) => Value): Value {
  const num = (n: Node) => asNumber(evaluate(n, read), n);
  const truthy = (n: Node) => {
    const value = evaluate(n, read);
    return typeof value === "string" ? value.length > 0 : !!value;
  };

  switch (node.type) {
    case "number":
    case "string":
      return node.value;
    case "name":
      return read(node.name, node);
    case "unary":
      return node.op === "not" ? !truthy(node.operand) : -num(node.operand);
    case "ternary":
      return truthy(node.test) ? evaluate(node.then, read) : evaluate(node.otherwise, read);
    case "call": {
      const fn = FUNCTIONS[node.callee];
      if (!fn)
        throw new EvalError({
          kind: "reference",
          message: `Unknown function “${node.callee}”`,
          span: node,
        });
      return fn(...node.args.map(num));
    }
    case "binary": {
      const { op, left, right } = node;
      if (op === "and") return truthy(left) && truthy(right);
      if (op === "or") return truthy(left) || truthy(right);
      if (op === "==" || op === "!=") {
        // As in arithmetic, a test counts as 1 or 0. Text equals only text.
        const plain = (value: Value) => (typeof value === "string" ? value : Number(value));
        const equal = plain(evaluate(left, read)) === plain(evaluate(right, read));
        return op === "==" ? equal : !equal;
      }
      const [one, other] = [evaluate(left, read), evaluate(right, read)];
      if (op === "+" && (typeof one === "string" || typeof other === "string"))
        return `${one}${other}`;
      const a = asNumber(one, left);
      const b = asNumber(other, right);
      switch (op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return a / b;
        case "%":
          return a % b;
        case "^":
          return a ** b;
        case "<":
          return a < b;
        case "<=":
          return a <= b;
        case ">":
          return a > b;
        case ">=":
          return a >= b;
      }
    }
  }
  throw new EvalError({ kind: "type", message: "Unsupported expression", span: node });
}

export interface RecomputeReport {
  /** Cells evaluated, in the order they were evaluated. */
  order: string[];
  /** Microseconds the recompute took. */
  micros: number;
}

export class Sheet {
  readonly cells = new Map<string, Cell>();
  /** name → the cells that read it. */
  #dependents = new Map<string, Set<string>>();
  last: RecomputeReport = { order: [], micros: 0 };

  constructor(definitions: Record<string, string> = {}) {
    for (const [name, source] of Object.entries(definitions)) this.#define(name, source);
    this.#recompute([...this.cells.keys()]);
  }

  get(name: string) {
    return this.cells.get(name)?.value ?? null;
  }

  /** Defines or redefines a cell and recomputes everything downstream of it. */
  set(name: string, source: string): RecomputeReport {
    this.#define(name, source);
    return this.#recompute([name]);
  }

  /** Redefines several cells at once, and recomputes what is downstream of any of them once. */
  assign(sources: Record<string, string>): RecomputeReport {
    for (const [name, source] of Object.entries(sources)) this.#define(name, source);
    return this.#recompute(Object.keys(sources));
  }

  delete(name: string) {
    const cell = this.cells.get(name);
    if (!cell) return this.last;
    for (const dep of cell.deps) this.#dependents.get(dep)?.delete(name);
    this.cells.delete(name);
    return this.#recompute([...(this.#dependents.get(name) ?? [])]);
  }

  /** Topological depth of every cell (inputs are 0): the layout of the dependency graph. */
  layers(): Map<string, number> {
    const depth = new Map<string, number>();
    const visit = (name: string, trail: Set<string>): number => {
      if (depth.has(name)) return depth.get(name)!;
      if (trail.has(name)) return 0;
      trail.add(name);
      const cell = this.cells.get(name);
      const d = cell?.deps.length
        ? 1 +
          Math.max(
            ...cell.deps.filter((dep) => this.cells.has(dep)).map((dep) => visit(dep, trail)),
            -1,
          )
        : 0;
      trail.delete(name);
      depth.set(name, d);
      return d;
    };
    for (const name of this.cells.keys()) visit(name, new Set());
    return depth;
  }

  #define(name: string, source: string) {
    const previous = this.cells.get(name);
    for (const dep of previous?.deps ?? []) this.#dependents.get(dep)?.delete(name);

    let tree: Node | null = null;
    let error: CellError | null = null;
    try {
      tree = parse(source);
    } catch (caught) {
      if (!(caught instanceof FormulaError)) throw caught;
      error = { kind: "syntax", message: caught.message, span: caught.span };
    }
    const deps = tree ? [...references(tree)] : [];
    for (const dep of deps) {
      if (!this.#dependents.has(dep)) this.#dependents.set(dep, new Set());
      this.#dependents.get(dep)!.add(name);
    }
    this.cells.set(name, { name, source, tree, deps, value: null, error });
  }

  /** Every cell reachable downstream from `roots`, roots included. */
  #affected(roots: string[]) {
    const seen = new Set<string>();
    const stack = [...roots].reverse();
    while (stack.length) {
      const name = stack.pop()!;
      if (seen.has(name)) continue;
      seen.add(name);
      for (const dependent of this.#dependents.get(name) ?? []) stack.push(dependent);
    }
    return seen;
  }

  /** Tarjan's SCC over a subgraph: every component with a cycle in it. */
  #cycles(nodes: Set<string>) {
    let index = 0;
    const indices = new Map<string, number>();
    const low = new Map<string, number>();
    const onStack = new Set<string>();
    const stack: string[] = [];
    const cycles: string[][] = [];

    const strongConnect = (v: string) => {
      indices.set(v, index);
      low.set(v, index++);
      stack.push(v);
      onStack.add(v);
      for (const w of this.cells.get(v)?.deps ?? []) {
        if (!nodes.has(w) || !this.cells.has(w)) continue;
        if (!indices.has(w)) {
          strongConnect(w);
          low.set(v, Math.min(low.get(v)!, low.get(w)!));
        } else if (onStack.has(w)) {
          low.set(v, Math.min(low.get(v)!, indices.get(w)!));
        }
      }
      if (low.get(v) === indices.get(v)) {
        const component: string[] = [];
        let w: string;
        do {
          w = stack.pop()!;
          onStack.delete(w);
          component.push(w);
        } while (w !== v);
        const selfLoop = this.cells.get(v)?.deps.includes(v);
        if (component.length > 1 || selfLoop) cycles.push(component.reverse());
      }
    };

    for (const v of nodes) if (!indices.has(v)) strongConnect(v);
    return cycles;
  }

  #recompute(roots: string[]): RecomputeReport {
    const started = performance.now();
    const affected = this.#affected(roots.filter((r) => this.cells.has(r)));
    for (const name of [...affected]) if (!this.cells.has(name)) affected.delete(name);

    // Cells caught in a cycle get a cycle error naming the loop; they're then settled.
    const settled = new Set<string>();
    for (const cycle of this.#cycles(affected)) {
      const path = [...cycle, cycle[0]].join(" → ");
      for (const name of cycle) {
        const cell = this.cells.get(name)!;
        cell.value = null;
        cell.error = { kind: "cycle", message: `Circular reference: ${path}` };
        settled.add(name);
      }
    }

    // Kahn's algorithm on the affected subgraph: in-degree counts only affected deps.
    const inDegree = new Map<string, number>();
    for (const name of affected) {
      if (settled.has(name)) continue;
      const deps = this.cells.get(name)!.deps.filter((d) => affected.has(d) && !settled.has(d));
      inDegree.set(name, deps.length);
    }
    // `order` is its own queue: cells join it as their last dependency settles. With the
    // cycles taken out the rest is acyclic, so every cell gets in, exactly once.
    const order = [...inDegree].filter(([, d]) => d === 0).map(([name]) => name);
    for (const name of order) {
      this.#evaluate(this.cells.get(name)!);
      for (const dependent of this.#dependents.get(name) ?? []) {
        if (!inDegree.has(dependent)) continue;
        const d = inDegree.get(dependent)! - 1;
        inDegree.set(dependent, d);
        if (d === 0) order.push(dependent);
      }
    }

    this.last = { order, micros: (performance.now() - started) * 1000 };
    return this.last;
  }

  #evaluate(cell: Cell) {
    if (!cell.tree) {
      cell.value = null;
      return;
    }
    try {
      cell.value = evaluate(cell.tree, (name, span) => {
        const dep = this.cells.get(name);
        if (!dep)
          throw new EvalError({ kind: "reference", message: `Nothing is called “${name}”`, span });
        if (dep.error || dep.value === null) {
          throw new EvalError({ kind: "upstream", message: `“${name}” has an error`, span });
        }
        return dep.value;
      });
      cell.error = null;
    } catch (caught) {
      if (!(caught instanceof EvalError)) throw caught;
      cell.value = null;
      cell.error = caught.error;
    }
  }
}
