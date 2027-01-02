/**
 * Two copies of one picture, and the network between them. A stroke goes to one and travels to the
 * other as a message; now and then each sends all that it has, which mends what was lost.
 */
import { PICTURE } from "./duet";
import { Network, type LinkConditions } from "./network";
import { RULES } from "./hlc";
import { Replica, type SyncMessage } from "./replica";

/** A bad line, but one that a person could still work over. */
export const LINE: LinkConditions = {
  latency: 450,
  loss: 0.1,
  duplicate: 0.05,
  partitioned: false,
};
/** ms between two times that a copy sends all it has. */
const GOSSIP = 1_500;

/** Older than any stroke. So a tab that opens late never paints over what another has drawn. */
const START = { wall: 0, counter: 0, node: "" };
const OPENING = Object.fromEntries(
  [...PICTURE].map(([key, value]) => [key, { value, stamp: START }]),
);

export type Message = SyncMessage<number>;
/** When a cell last changed, and whether that came with a message. */
interface Change {
  at: number;
  came: boolean;
}

export class Copies {
  readonly replicas: readonly [Replica<number>, Replica<number>];
  readonly network: Network<Message>;
  /** For each copy, the cells that have changed. Whoever draws them takes them out again. */
  readonly changes = [new Map<string, Change>(), new Map<string, Change>()] as const;
  #gossiped: number;

  /** Hears whatever the first copy sends, to pass it on to other tabs. */
  tell: (message: Message) => void = () => {};

  /** `now` is for the network, in ms from anywhere. `clock` is for the stamps: other tabs go by it too. */
  constructor(
    tag: string,
    private readonly now: () => number,
    { seed = 7, clock = Date.now }: { seed?: number; clock?: () => number } = {},
  ) {
    const [one, other] = [`A-${tag}`, `B-${tag}`];
    this.replicas = [
      new Replica(one, clock, RULES, { last: { ...START, node: one }, state: OPENING }),
      new Replica(other, clock, RULES, { last: { ...START, node: other }, state: OPENING }),
    ];
    this.network = new Network({ ...LINE }, seed);
    this.replicas.forEach(({ id }, who) =>
      this.network.join(id, (message) => this.#receive(who, message)),
    );
    this.#gossiped = now();
  }

  /** How many cells look different. */
  get differing() {
    return this.replicas[0].map.differing(this.replicas[1].map);
  }

  cut() {
    this.network.conditions.partitioned = true;
  }

  heal() {
    this.network.heal(this.now());
  }

  write(who: 0 | 1, key: string, ink: number | null) {
    const message = this.replicas[who].write(key, ink);
    if (!message) return;
    this.changes[who].set(key, { at: this.now(), came: false });
    this.#send(who, message);
  }

  /** From outside, such as another tab, straight to the first copy. */
  hear(message: Message) {
    this.#receive(0, message);
  }

  tick() {
    const now = this.now();
    if (now - this.#gossiped > GOSSIP) {
      this.#gossiped = now;
      this.replicas.forEach((replica, who) => this.#send(who, replica.snapshot()));
    }
    this.network.tick(now);
  }

  /** The picture as it was, on a line as it was. That is written like anything else, so it spreads. */
  reset() {
    Object.assign(this.network.conditions, LINE);
    this.network.clear();
    const [first, second] = this.replicas;
    // The first has to know all that the second has done, or its strokes could come out older.
    first.receive(second.snapshot());
    for (const key of Object.keys(first.map.state())) this.#put(key, PICTURE.get(key) ?? null);
    second.receive(first.snapshot());
  }

  #put(key: string, ink: number | null) {
    const message = this.replicas[0].write(key, ink);
    if (message) this.tell(message);
  }

  #send(who: number, message: Message) {
    this.network.broadcast(this.replicas[who].id, message, this.now());
    if (who === 0) this.tell(message);
  }

  #receive(who: number, message: Message) {
    for (const key of this.replicas[who].receive(message))
      this.changes[who].set(key, { at: this.now(), came: true });
  }
}
