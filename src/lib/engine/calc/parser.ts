/**
 * A tokenizer and a Pratt parser ("Top Down Operator Precedence", POPL 1973) for the formulas.
 *
 * Every node carries its source span, so an error can point at its character. By binding power:
 *
 *   ternary      a ? b : c              right-assoc
 *   or / and     a or b, a and b
 *   equality     ==  !=
 *   comparison   <  <=  >  >=
 *   additive     +  -
 *   term         *  /  %
 *   unary        -a  not a
 *   power        a ^ b                  right-assoc, binds tighter than unary on its left
 *   postfix      f(x, …)
 *   primary      12.5  1e3  "text"  name  ( … )
 */

export interface Span {
  start: number;
  end: number;
}

export type Node =
  | ({ type: "number"; value: number } & Span)
  | ({ type: "string"; value: string } & Span)
  | ({ type: "name"; name: string } & Span)
  | ({ type: "unary"; op: "-" | "not"; operand: Node } & Span)
  | ({ type: "binary"; op: BinaryOp; left: Node; right: Node } & Span)
  | ({ type: "ternary"; test: Node; then: Node; otherwise: Node } & Span)
  | ({ type: "call"; callee: string; args: Node[] } & Span);

type BinaryOp =
  | "+"
  | "-"
  | "*"
  | "/"
  | "%"
  | "^"
  | "<"
  | "<="
  | ">"
  | ">="
  | "=="
  | "!="
  | "and"
  | "or";

export class FormulaError extends Error {
  constructor(
    message: string,
    readonly span: Span,
  ) {
    super(message);
    this.name = "FormulaError";
  }
}

// Tokens ---------------------------------------------------------------------

type TokenType = "number" | "string" | "name" | "op" | "eof";
interface Token extends Span {
  type: TokenType;
  text: string;
}

const OPERATORS = [
  "<=",
  ">=",
  "==",
  "!=",
  "+",
  "-",
  "*",
  "/",
  "%",
  "^",
  "<",
  ">",
  "(",
  ")",
  ",",
  "?",
  ":",
];
const WORD_OPERATORS = new Set(["and", "or", "not"]);
/** The most parts one formula can have. Its tree is walked by calls that call themselves. */
export const MOST = 1000;

export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    if (/\s/.test(char)) {
      i++;
      continue;
    }
    const start = i;
    const number = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(source.slice(i));
    if (number) {
      i += number[0].length;
      tokens.push({ type: "number", text: number[0], start, end: i });
      continue;
    }
    const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(source.slice(i));
    if (word) {
      i += word[0].length;
      tokens.push({
        type: WORD_OPERATORS.has(word[0]) ? "op" : "name",
        text: word[0],
        start,
        end: i,
      });
      continue;
    }
    if (char === '"') {
      const close = source.indexOf('"', i + 1);
      if (close === -1)
        throw new FormulaError("Unterminated string", { start, end: source.length });
      i = close + 1;
      tokens.push({ type: "string", text: source.slice(start + 1, close), start, end: i });
      continue;
    }
    const op = OPERATORS.find((candidate) => source.startsWith(candidate, i));
    if (!op) throw new FormulaError(`Unexpected character “${char}”`, { start, end: start + 1 });
    i += op.length;
    tokens.push({ type: "op", text: op, start, end: i });
  }
  tokens.push({ type: "eof", text: "", start: source.length, end: source.length });
  return tokens;
}

// Parser ---------------------------------------------------------------------

/** Left binding powers for infix operators. Higher binds tighter. */
const INFIX: Record<string, number> = {
  "?": 10,
  or: 20,
  and: 30,
  "==": 40,
  "!=": 40,
  "<": 50,
  "<=": 50,
  ">": 50,
  ">=": 50,
  "+": 60,
  "-": 60,
  "*": 70,
  "/": 70,
  "%": 70,
  "^": 90,
};
const UNARY = 80;
const RIGHT_ASSOCIATIVE = new Set(["^", "?"]);

export function parse(source: string): Node {
  const tokens = tokenize(source);
  if (tokens.length > MOST)
    throw new FormulaError(`A formula can't have more than ${MOST} parts`, tokens[MOST]);
  let position = 0;

  const peek = () => tokens[position];
  const next = () => tokens[position++];
  const expect = (text: string) => {
    const token = next();
    if (token.text !== text) {
      throw new FormulaError(
        token.type === "eof"
          ? `Expected “${text}” before the end`
          : `Expected “${text}”, found “${token.text}”`,
        token,
      );
    }
    return token;
  };

  function expression(minPower = 0): Node {
    let left = prefix();
    for (;;) {
      const token = peek();
      const power = token.type === "op" ? INFIX[token.text] : undefined;
      if (power === undefined || power <= minPower) break;
      next();
      // Right-associative operators recurse at one less, so `a ^ b ^ c` = `a ^ (b ^ c)`.
      const rightPower = RIGHT_ASSOCIATIVE.has(token.text) ? power - 1 : power;
      if (token.text === "?") {
        const then = expression(0);
        expect(":");
        const otherwise = expression(rightPower);
        left = {
          type: "ternary",
          test: left,
          then,
          otherwise,
          start: left.start,
          end: otherwise.end,
        };
      } else {
        const right = expression(rightPower);
        left = {
          type: "binary",
          op: token.text as BinaryOp,
          left,
          right,
          start: left.start,
          end: right.end,
        };
      }
    }
    return left;
  }

  function prefix(): Node {
    const token = next();
    switch (token.type) {
      case "number":
        return { type: "number", value: Number(token.text), start: token.start, end: token.end };
      case "string":
        return { type: "string", value: token.text, start: token.start, end: token.end };
      case "name": {
        if (peek().text !== "(")
          return { type: "name", name: token.text, start: token.start, end: token.end };
        next();
        const args: Node[] = [];
        if (peek().text !== ")") {
          do args.push(expression(0));
          while (peek().text === "," && next());
        }
        const close = expect(")");
        return { type: "call", callee: token.text, args, start: token.start, end: close.end };
      }
      case "op":
        if (token.text === "(") {
          const inner = expression(0);
          expect(")");
          return inner;
        }
        if (token.text === "-" || token.text === "not") {
          const operand = expression(UNARY);
          return { type: "unary", op: token.text, operand, start: token.start, end: operand.end };
        }
        if (token.text === "+") return expression(UNARY);
        break;
      case "eof":
        throw new FormulaError("Expected a value", token);
    }
    throw new FormulaError(`Unexpected “${token.text}”`, token);
  }

  const tree = expression(0);
  const rest = peek();
  if (rest.type !== "eof") throw new FormulaError(`Unexpected “${rest.text}”`, rest);
  return tree;
}

/** Every name the formula reads, in first-use order: its dependencies. */
export function references(node: Node, out = new Set<string>()): Set<string> {
  switch (node.type) {
    case "name":
      out.add(node.name);
      break;
    case "unary":
      references(node.operand, out);
      break;
    case "binary":
      references(node.left, out);
      references(node.right, out);
      break;
    case "ternary":
      references(node.test, out);
      references(node.then, out);
      references(node.otherwise, out);
      break;
    case "call":
      for (const arg of node.args) references(arg, out);
      break;
  }
  return out;
}

/** Prints a tree back as fully parenthesised source: the parser's own proof of precedence. */
export function print(node: Node): string {
  switch (node.type) {
    case "number":
      return String(node.value);
    case "string":
      return JSON.stringify(node.value);
    case "name":
      return node.name;
    case "unary":
      return node.op === "not" ? `(not ${print(node.operand)})` : `(-${print(node.operand)})`;
    case "binary":
      return `(${print(node.left)} ${node.op} ${print(node.right)})`;
    case "ternary":
      return `(${print(node.test)} ? ${print(node.then)} : ${print(node.otherwise)})`;
    case "call":
      return `${node.callee}(${node.args.map(print).join(", ")})`;
  }
}
