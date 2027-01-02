/**
 * The relay as the page keeps it. A worker does the turns, one after the other; where something is
 * changed, those before it are not asked again.
 */
import { createDesk, type Desk } from "$lib/engine/desk";
import type { Picture } from "$lib/engine/relay/picture";
import type { HandName } from "$lib/engine/relay/stations";
import type { Come, Leg, RelayJob, RelayNews } from "$lib/engine/relay/work";
import { openPrinter, type Printer } from "./printer";

/** A word can wear out, but this page is not to run for ever. */
export const MOST = 12;
/** How much of the ink a wipe without a pointer takes away, in rows to each side of its middle. */
const WIPE = 9;

/** What a hand did, and what would have come of the picture itself. */
type Done = Leg & { taken?: Come };

export class Line {
  order = $state<{ hand: HandName; out: boolean }[]>([]);
  legs = $state.raw<Partial<Record<HandName, Done>>>({});
  /** What goes in at the top: the printed word, or what came out of the lap before. */
  first = $state.raw<Picture | null>(null);
  busy = $state<HandName | null>(null);
  /** The reader looks at a picture before the first hand gets it. */
  waiting = $state(false);
  failed = $state(false);
  lap = $state(1);
  laps = $state<{ text: string | null; same: boolean }[]>([]);
  /** Lap after lap, until nobody can read it. */
  going = $state(false);
  readable = $state(true);
  /** The word that is on its way. */
  given = $state("");
  /** What the reader makes of it before anybody had it, if it is this word. */
  printed = $state<string | null>(null);
  /** Whose work a thumb went over. */
  wiped = $state<HandName[]>([]);
  ready = $state(false);

  hands = $derived(this.order.filter(({ out }) => !out).map(({ hand }) => hand));
  done = $derived(
    this.first !== null &&
      !this.busy &&
      !this.waiting &&
      this.hands.every((hand) => this.legs[hand]),
  );
  last = $derived(this.done ? this.legs[this.hands[this.hands.length - 1]] : undefined);
  /** Another lap can begin. */
  open = $derived(this.done && this.hands.length > 0 && this.lap < MOST);
  /** The last lap could still be read. */
  same = $derived(this.laps[this.lap - 1]?.same ?? false);

  #printer: Printer | null = null;
  #desk: Desk<RelayJob> | null = null;
  #running: HandName[] = [];
  #asked = 0;
  #gone = false;

  constructor(hands: HandName[]) {
    this.order = hands.map((hand) => ({ hand, out: false }));
  }

  /** Fetches what is needed, and says when a word can be given. */
  async openUp() {
    try {
      const printer = await openPrinter();
      if (this.#gone) return false;
      this.#printer = printer;
      this.#desk = createDesk<RelayJob, RelayNews>(
        () =>
          new Worker(new URL("../../../engine/relay/relay.worker.ts", import.meta.url), {
            type: "module",
          }),
        async () => (await import("$lib/engine/relay/work")).relay,
        {
          news: (news) => this.#hear(news),
          done: () => {
            // Where there are hands, the last of them has ended the lap already.
            if (!this.#running.length) this.#finish();
            if (this.going) this.again();
          },
          failed: () => {
            this.busy = null;
            this.going = false;
            this.failed = true;
          },
        },
      );
      this.ready = true;
    } catch {
      // No canvas, or no network for the rest of the page.
      this.failed = true;
    }
    return this.ready;
  }
  destroy() {
    this.#gone = true;
    this.#desk?.destroy();
    this.#desk = null;
  }

  /** Whether what was read is the word that was given. */
  isGiven = (text: string) => this.#printer?.same(text, this.given) ?? false;

  #hear(news: RelayNews) {
    if (news.type === "read") {
      // What the reader makes of a picture that no hand has just made.
      this.waiting = false;
      const hand = this.hands[this.hands.length - this.#running.length - 1];
      const leg = hand && this.legs[hand];
      if (!hand) this.printed = news.reading.text;
      else if (leg) this.legs = { ...this.legs, [hand]: { ...leg, reading: news.reading } };
      return;
    }
    const hand = this.#running[news.at];
    if (news.type === "busy") this.busy = hand;
    else if (news.type === "taken") {
      const leg = this.legs[hand];
      if (leg) this.legs = { ...this.legs, [hand]: { ...leg, taken: news.come } };
    } else {
      this.legs = { ...this.legs, [hand]: news.leg };
      if (news.at === this.#running.length - 1) this.#finish();
    }
  }

  /** Has the picture passed on from this hand. Those before it keep what they have. */
  #passFrom(at: number) {
    if (!this.#desk || !this.#printer || !this.first) return;
    const { hands } = this;
    const running = (this.#running = hands.slice(at));
    this.wiped = this.wiped.filter((hand) => !running.includes(hand));
    this.legs = Object.fromEntries(hands.slice(0, at).map((hand) => [hand, this.legs[hand]!]));
    this.failed = false;
    // What was just printed, or wiped over, has not been read yet.
    const before = at ? this.legs[hands[at - 1]]! : null;
    const reread =
      this.readable && (before ? !before.reading : this.lap === 1 && this.printed === null);
    this.busy = reread ? null : (running[0] ?? null);
    this.waiting = reread;
    if (!this.busy && !reread) {
      this.#desk.stop();
      return this.#finish();
    }
    this.#desk.start({
      picture: this.passedBy(at - 1) ?? this.first,
      order: [...running],
      reread,
      sizes: this.readable ? this.#printer.sizes : [],
      // While it goes round and round there is no time to look at it.
      taken: !this.going,
    });
  }
  #finish() {
    this.busy = null;
    if (!this.hands.length) return void (this.going = false);
    const text = this.legs[this.hands[this.hands.length - 1]]?.reading?.text ?? null;
    const same = text !== null && this.isGiven(text);
    this.laps = [...this.laps.slice(0, this.lap - 1), { text, same }];
    if (!same) this.going = false;
  }

  /** What a hand passes on: its own work, or what it was given if it could do nothing. */
  passedBy(at: number): Picture | null {
    for (let k = at; k >= 0; k--) {
      const out = this.legs[this.hands[k]]?.work?.out;
      if (out) return out;
    }
    return this.first;
  }

  /** Prints a word, and sends it round. */
  async begin(word: string) {
    if (!this.#printer || (this.first && word === this.given)) return;
    const mine = ++this.#asked;
    this.going = false;
    this.#desk?.stop();
    const { typeReady } = await import("$lib/engine/word");
    await typeReady(document.body, word, 680);
    if (mine !== this.#asked || this.#gone) return;
    const { print, family } = this.#printer;
    this.given = word;
    this.readable = print.knows(word);
    this.first = word ? print.printed(word, family) : null;
    this.lap = 1;
    this.laps = [];
    this.legs = {};
    this.printed = null;
    this.busy = null;
    this.waiting = false;
    this.#passFrom(0);
  }
  again() {
    const end = this.passedBy(this.hands.length - 1);
    if (!this.open || !end) return void (this.going = false);
    this.first = end;
    this.lap += 1;
    this.#passFrom(0);
  }
  /** Goes on as long as the word can be read, or stops after this lap. */
  toggle() {
    if (this.going) this.going = false;
    else if (this.open && this.same) {
      this.going = true;
      this.again();
    }
  }

  /** Another order, or somebody less. Whoever stands before the change is not asked again. */
  change(to: Line["order"]) {
    const before = this.hands;
    this.going = false;
    this.order = to;
    if (!this.first) return;
    const now = this.hands;
    let same = 0;
    while (same < now.length && now[same] === before[same] && this.legs[now[same]]) same += 1;
    this.laps = this.laps.slice(0, this.lap - 1);
    this.#passFrom(same);
  }

  /** A thumb went over what this hand passed on. */
  spoil(hand: HandName, out: Picture) {
    const leg = this.legs[hand];
    if (!leg?.work) return;
    this.going = false;
    this.legs = { ...this.legs, [hand]: { ...leg, work: { ...leg.work, out }, reading: null } };
    this.wiped = [...this.wiped.filter((one) => one !== hand), hand];
    this.laps = this.laps.slice(0, this.lap - 1);
    this.#passFrom(this.hands.indexOf(hand) + 1);
  }
  /** The same without a pointer: a band across the middle of the ink. */
  wipeMiddle(hand: HandName) {
    const out = this.legs[hand]?.work?.out;
    if (!out) return;
    const { width, height } = out;
    const ink = out.ink.slice();
    const rows = Array.from({ length: height }, (_, y) => y).filter((y) =>
      ink.subarray(y * width, (y + 1) * width).some((v) => v > 0.6),
    );
    const middle = rows[Math.floor(rows.length / 2)] ?? height / 2;
    ink.fill(0, Math.max(0, middle - WIPE) * width, (middle + WIPE) * width);
    this.spoil(hand, { width, height, ink });
  }
}
