/**
 * Hybrid Logical Clock (Kulkarni et al., 2014).
 *
 * A timestamp that tracks wall-clock time when clocks agree, and still orders
 * events causally when they don't: if A happened-before B, then hlc(A) < hlc(B),
 * whatever any machine's clock says. Stamps are totally ordered by
 * (wall, counter, node), so two replicas never tie.
 */

export interface Stamp {
  /** Milliseconds: the largest physical time this node has seen. */
  wall: number;
  /** Logical counter: orders events within the same millisecond. */
  counter: number;
  /** Tie-breaker: the replica that issued the stamp. */
  node: string;
}

export const ZERO: Stamp = { wall: 0, counter: 0, node: "" };

export function compare(a: Stamp, b: Stamp): number {
  return (
    a.wall - b.wall || a.counter - b.counter || (a.node < b.node ? -1 : a.node > b.node ? 1 : 0)
  );
}

/** Sortable string form: lexicographic order equals causal order. */
export function encode({ wall, counter, node }: Stamp) {
  return `${wall.toString(36).padStart(9, "0")}:${counter.toString(36).padStart(4, "0")}:${node}`;
}

export function decode(text: string): Stamp {
  const [wall, counter, ...node] = text.split(":");
  return { wall: parseInt(wall, 36), counter: parseInt(counter, 36), node: node.join(":") };
}

export class Clock {
  #last: Stamp;

  constructor(
    readonly node: string,
    private readonly now: () => number = Date.now,
  ) {
    this.#last = { wall: 0, counter: 0, node };
  }

  get last(): Stamp {
    return this.#last;
  }

  /** A stamp for a local event. */
  tick(): Stamp {
    const physical = this.now();
    const { wall, counter } = this.#last;
    this.#last =
      physical > wall
        ? { wall: physical, counter: 0, node: this.node }
        : { wall, counter: counter + 1, node: this.node };
    return this.#last;
  }

  /** Folds in a remote stamp, so our next tick is ordered after it. */
  receive(remote: Stamp): Stamp {
    const physical = this.now();
    const local = this.#last;
    const wall = Math.max(physical, local.wall, remote.wall);
    const counter =
      wall === local.wall && wall === remote.wall
        ? Math.max(local.counter, remote.counter) + 1
        : wall === local.wall
          ? local.counter + 1
          : wall === remote.wall
            ? remote.counter + 1
            : 0;
    this.#last = { wall, counter, node: this.node };
    return this.#last;
  }
}
