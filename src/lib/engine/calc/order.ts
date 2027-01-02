/**
 * Walks over a graph of names. A chain of cells can be longer than the call stack is deep, so
 * neither walk calls itself: each keeps its own list.
 */
type Next = (name: string) => Iterable<string>;

/** A name that is being followed, and where it leads that has not been looked at yet. */
interface Step {
  name: string;
  rest: Iterator<string>;
}

/** All that `roots` lead to, each name after everything it leads to itself. `loop` hears of a name
 * that leads back to itself. The walk then goes on without that step. */
export function after(roots: Iterable<string>, next: Next, loop?: (name: string) => void) {
  const out = new Set<string>();
  const within = new Set<string>();
  const way: Step[] = [];
  const enter = (name: string) => {
    if (within.has(name)) loop?.(name);
    else if (!out.has(name)) {
      within.add(name);
      way.push({ name, rest: next(name)[Symbol.iterator]() });
    }
  };
  for (const root of roots) {
    enter(root);
    while (way.length) {
      const { name, rest } = way[way.length - 1];
      const step = rest.next();
      if (!step.done) enter(step.value);
      else {
        way.pop();
        within.delete(name);
        out.add(name);
      }
    }
  }
  return [...out];
}

/** Every group of names that lead to each other, or a name that leads to itself (Tarjan, 1972). */
export function circles(names: Iterable<string>, next: Next): string[][] {
  const index = new Map<string, number>();
  /** The earliest name that each can get back to. */
  const low = new Map<string, number>();
  const stack: string[] = [];
  const waiting = new Set<string>();
  const way: Step[] = [];
  const out: string[][] = [];

  const reaches = (name: string, other: number) =>
    low.set(name, Math.min(low.get(name) ?? Infinity, other));
  const enter = (name: string) => {
    reaches(name, index.size);
    index.set(name, index.size);
    stack.push(name);
    waiting.add(name);
    way.push({ name, rest: next(name)[Symbol.iterator]() });
  };
  const leave = (name: string) => {
    way.pop();
    if (way.length) reaches(way[way.length - 1].name, low.get(name)!);
    if (low.get(name) !== index.get(name)) return;
    const group = stack.splice(stack.lastIndexOf(name));
    for (const member of group) waiting.delete(member);
    if (group.length > 1 || [...next(name)].includes(name)) out.push(group);
  };

  for (const root of names) {
    if (!index.has(root)) enter(root);
    while (way.length) {
      const { name, rest } = way[way.length - 1];
      const step = rest.next();
      if (step.done) leave(name);
      else if (!index.has(step.value)) enter(step.value);
      else if (waiting.has(step.value)) reaches(name, index.get(step.value)!);
    }
  }
  return out;
}
