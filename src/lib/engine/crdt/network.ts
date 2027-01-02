/**
 * A deterministic, adversarial network for watching CRDTs converge. Messages are late (and so out
 * of order), sometimes doubled or lost, and held half-way while the link is cut. Time is passed in,
 * never read, so that a test can drive it.
 */
import { mulberry32, type Random } from "../random";

export interface LinkConditions {
  /** Mean one-way latency, ms. Each message draws from [0.25×, 1.75×]. */
  latency: number;
  /** Probability a message is lost. */
  loss: number;
  /** Probability a message is delivered twice. */
  duplicate: number;
  partitioned: boolean;
}

export interface InFlight<M> {
  from: string;
  to: string;
  message: M;
  /** ms, on the network's clock. */
  sent: number;
  deliverAt: number;
  /** It sets out like any other, and never arrives. */
  lost: boolean;
}

export class Network<M> {
  conditions: LinkConditions;
  readonly inFlight: InFlight<M>[] = [];
  stats = { sent: 0, delivered: 0, dropped: 0, duplicated: 0 };
  #random: Random;
  #handlers = new Map<string, (message: M, from: string) => void>();

  constructor(conditions: LinkConditions, seed = 1) {
    this.conditions = conditions;
    this.#random = mulberry32(seed);
  }

  join(node: string, handler: (message: M, from: string) => void) {
    this.#handlers.set(node, handler);
  }

  broadcast(from: string, message: M, now: number) {
    for (const to of this.#handlers.keys()) if (to !== from) this.send(from, to, message, now);
  }

  send(from: string, to: string, message: M, now: number) {
    this.stats.sent += 1;
    const lost = this.#random() < this.conditions.loss;
    const copies = !lost && this.#random() < this.conditions.duplicate ? 2 : 1;
    if (copies === 2) this.stats.duplicated += 1;
    for (let i = 0; i < copies; i++) {
      const jitter = 0.25 + this.#random() * 1.5;
      this.inFlight.push({
        from,
        to,
        message,
        sent: now,
        deliverAt: now + this.conditions.latency * jitter,
        lost,
      });
    }
  }

  /** Delivers everything due by `now`, in arrival order. A partition holds every message. */
  tick(now: number) {
    if (this.conditions.partitioned) return 0;
    this.inFlight.sort((a, b) => a.deliverAt - b.deliverAt);
    let delivered = 0;
    while (this.inFlight.length && this.inFlight[0].deliverAt <= now) {
      const { from, to, message, lost } = this.inFlight.shift()!;
      if (lost) this.stats.dropped += 1;
      else {
        this.#handlers.get(to)?.(message, from);
        delivered += 1;
      }
    }
    this.stats.delivered += delivered;
    return delivered;
  }

  /** Healing a partition: what was held half-way goes on from there, at its own pace. */
  heal(now: number) {
    for (const flight of this.inFlight) {
      const half = (flight.deliverAt - flight.sent) / 2;
      if (now <= flight.sent + half) continue;
      flight.sent = now - half;
      flight.deliverAt = now + half;
    }
    this.conditions.partitioned = false;
  }

  /** Forgets everything that is under way, and what has been counted. */
  clear() {
    this.inFlight.length = 0;
    this.stats = { sent: 0, delivered: 0, dropped: 0, duplicated: 0 };
  }
}
