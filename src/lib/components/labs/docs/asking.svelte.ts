/** One question to the document, as a page can show it: what is asked, what moved, what is proven. */
import { onDestroy, untrack } from "svelte";
import {
  ask,
  leanings,
  open,
  prove,
  type Inquiry,
  type Proof,
  type Question,
} from "$lib/engine/calc/question";
import { answer } from "$lib/engine/calc/tape";
import { choices } from "$lib/engine/calc/unroll";
import { createDesk, type Desk } from "$lib/engine/desk";
import type { Book } from "./book.svelte";
import { ASKED, INPUTS, round, show, signed, UNITS, within } from "./page";

/** ms without an edit before it is proven again how far an answer goes with others kept. */
const PAUSE = 160;
/** Above this ratio of its ends, a range is drawn by ratio and not by distance. */
const MANY_SIZES = 20;
/** What a full bar can stand for. The least of them that holds every change is used. */
const FULL_BARS = [0.1, 0.25, 0.5, 1, 2.5, 10, 100, Infinity];

type Found = { kind: "idle" | "found" | "none" | "never"; want: string };
const IDLE: Found = { kind: "idle", want: "" };

const toggle = (list: string[], name: string) =>
  list.includes(name) ? list.filter((other) => other !== name) : [...list, name];
const like = (one: Question, other: Question) =>
  one.name === other.name &&
  String(one.inputs) === String(other.inputs) &&
  String(one.kept.map(({ name }) => name)) === String(other.kept.map(({ name }) => name));

export class Asking {
  readonly #book: Book;
  name = $state(ASKED);
  held: string[] = $state.raw([]);
  keep: string[] = $state.raw([]);
  found: Found = $state.raw(IDLE);

  /** Counts the edits that a question has to start again from: every one but its own replies. */
  #edits = $state(0);
  /** The edit that the open question knows of. */
  #opened = $state(0);
  #reopening = 0;
  /** The inputs as they were before the first question since the last edit by hand. */
  #origin: Record<string, string> | null = $state.raw(null);
  /** What was last asked for, so that it can be asked again with something held or kept. */
  #wanted: number | string | null = null;
  #proven: ({ of: Question } & Proof) | null = $state.raw(null);
  #desk: Desk<Inquiry> | null = null;

  constructor(book: Book) {
    this.#book = book;
    onDestroy(() => {
      clearTimeout(this.#reopening);
      this.#desk?.destroy();
    });
    $effect(() => {
      const question = this.question;
      if (typeof question === "string" || !question.kept.length) return this.#desk?.stop();
      untrack(() => this.#prove());
    });
  }

  /** Every answer: a cell that reads others, and that a question can be put to. */
  answers = $derived.by(() => {
    void this.#edits;
    return [...this.#book.sheet.cells.values()]
      .filter((cell) => cell.deps.length)
      .map((cell) => cell.name);
  });
  keepable = $derived.by(() => {
    void this.#edits;
    return this.answers.filter(
      (name) => name !== this.name && typeof this.#book.sheet.get(name) === "number",
    );
  });
  /** The answers that say one of a few words. */
  words = $derived.by(() => {
    void this.#edits;
    return new Set(this.answers.filter((name) => choices(this.#book.sheet, name).length > 1));
  });
  reaches = $derived.by(() => {
    void this.#edits;
    const found = new Map<string, Question["reach"]>();
    for (const name of Object.keys(UNITS)) {
      const other = open(this.#book.sheet, name, INPUTS, new Set(this.held));
      if (typeof other !== "string") found.set(name, other.reach);
    }
    return found;
  });

  question = $derived.by(() => {
    void this.#opened;
    return open(this.#book.sheet, this.name, INPUTS, new Set(this.held), this.#margins(), true);
  });
  proving = $derived(
    typeof this.question !== "string" &&
      this.question.kept.length > 0 &&
      (this.#proven?.of !== this.question || this.#opened !== this.#edits),
  );
  /** The question with the best ends known. While new ones are proven, the last ones stand in. */
  live = $derived.by((): Question | null => {
    const { question } = this;
    if (typeof question === "string") return null;
    if (!question.kept.length || !this.#proven || !like(this.#proven.of, question)) return question;
    const words = this.proving ? question.words : this.#proven.words;
    return { ...question, reach: this.#proven.reach, words };
  });

  /** How far each of the answers that are kept may stray. */
  #margins() {
    const kept = this.keep.filter((name) => this.keepable.includes(name));
    return Object.fromEntries(
      kept.map((name) => [name, within(name, Number(this.#book.sheet.get(name)))]),
    );
  }

  /** With answers kept, how far this one can go is proven off the main thread. */
  #prove() {
    this.#desk ??= createDesk<Inquiry, Proof>(
      () =>
        new Worker(new URL("$lib/engine/calc/prove.worker.ts", import.meta.url), {
          type: "module",
        }),
      async () => prove,
      {
        news: (proof) => this.#settled(proof),
        // No closer ends were found, and the ones at hand hold.
        done: () => {
          if (typeof this.question !== "string" && this.#proven?.of !== this.question)
            this.#settled(this.question);
        },
        failed: (reason) => {
          console.error(reason);
          if (typeof this.question !== "string") this.#settled(this.question);
        },
      },
    );
    this.#desk.start({
      sources: Object.fromEntries(
        [...this.#book.sheet.cells].map(([name, { source }]) => [name, source]),
      ),
      name: this.name,
      inputs: [...INPUTS],
      held: this.held,
      keep: this.#margins(),
    });
  }

  #settled(proof: Proof) {
    if (typeof this.question === "string") return;
    this.#proven = { of: this.question, ...proof };
    // The search failed without knowing the furthest points. Now it does.
    if (this.found.kind === "none" && this.#wanted !== null) this.pull(this.#wanted);
  }

  /** The document was edited. The proof takes time with others kept, so a drag has to pause first. */
  #edited(now = false) {
    this.#edits += 1;
    clearTimeout(this.#reopening);
    if (now || !this.keep.length) this.#opened = this.#edits;
    else this.#reopening = window.setTimeout(() => (this.#opened = this.#edits), PAUSE);
  }

  /** After an edit by hand, what was asked before says nothing any more. */
  restart(now = false) {
    this.#edited(now);
    this.#origin = null;
    this.#wanted = null;
    this.found = IDLE;
    if (!this.#book.sheet.cells.has(this.name)) this.name = ASKED;
  }

  /** Nothing held, nothing kept, and the first answer asked: as it opened. */
  untouched = $derived(!this.held.length && !this.keep.length && this.name === ASKED);
  reset() {
    this.held = [];
    this.keep = [];
    this.name = ASKED;
    this.restart(true);
  }

  choose(name: string) {
    if (name === this.name) return;
    this.name = name;
    this.#wanted = null;
    this.found = IDLE;
    this.#edited(true);
  }

  /** Asks for it. `tag` names it among the edits that can be taken back; null for none of them. */
  pull(want: number | string, tag: string | null = `ask ${this.name}`) {
    clearTimeout(this.#reopening);
    this.#opened = this.#edits;
    const { live, name } = this;
    if (!live) return;
    this.#wanted = want;
    const never = this.#ruledOut(live, want);
    // Closer than the last figure shown, or a short step of the slider could get lost.
    const reply = never ? null : ask(this.#book.sheet, live, want, within(name, +want) / 5);
    this.found = {
      kind: reply ? "found" : never ? "never" : "none",
      want: typeof want === "number" ? show(name, want) : `“${want}”`,
    };
    if (!reply) return;
    const { cells } = this.#book.sheet;
    this.#origin ??= Object.fromEntries(
      INPUTS.map((input) => [input.name, cells.get(input.name)!.source]),
    );
    this.#book.put(reply, tag);
  }

  /** Whether it is proven that no choice of inputs gives this. */
  #ruledOut({ reach, words }: Question, want: number | string) {
    if (typeof want === "string") return !words.find((word) => word.text === want)?.possible;
    const near = within(this.name, want);
    return !!reach && (want + near < reach.low || want - near > reach.high);
  }

  /** Holds an input or keeps an answer, as it was before the question. That is then asked again. */
  #pin(change: () => void) {
    const { live } = this;
    if (live && this.#wanted !== null)
      this.#book.put(
        Object.fromEntries(live.inputs.map((name, i) => [name, String(live.start[i])])),
        `ask ${this.name}`,
      );
    change();
    this.#edited(true);
    if (this.#wanted !== null) this.pull(this.#wanted);
  }
  toggleHeld = (name: string) => this.#pin(() => (this.held = toggle(this.held, name)));
  toggleKept = (name: string) => this.#pin(() => (this.keep = toggle(this.keep, name)));

  canPutBack = $derived(this.#origin !== null);
  putBack(tag: string | null = "put back") {
    if (this.#origin) this.#book.put(this.#origin, tag);
    this.restart(true);
  }

  // What the page says of it ---------------------------------------------------

  outcome = $derived.by(() => {
    const { kind, want } = this.found;
    if (kind === "found")
      return `The smallest change found that makes ${this.name} ${want}. Run forwards again, the document gives ${this.#book.says(this.name)}.`;
    if (kind === "never")
      return this.live?.words.length
        ? `${this.name} can't say ${want}: every choice of inputs is ruled out.`
        : `${this.name} can't be ${want}.`;
    if (kind === "none")
      return `No way found to make ${this.name} ${want} with the rest kept. That is not a proof that there is none.`;
    return "Say what an answer should be, and the inputs move as little as the search can manage, each counted as a share of what it was.";
  });

  /** Whether nothing that may move makes a difference. */
  fixed = $derived(!!this.live?.reach && this.live.reach.found[0] === this.live.reach.found[1]);

  proof = $derived.by(() => {
    if (this.proving) return "Proving how far, with the rest kept";
    const { low, high } = this.live?.reach ?? { low: -Infinity, high: Infinity };
    const [least, most] = [low, high].map((v) => show(this.name, v));
    if (least === most) return `Proven: it can only be ${least}`;
    const ends = [
      Number.isFinite(low) ? `below ${least}` : "",
      Number.isFinite(high) ? `above ${most}` : "",
    ].filter(Boolean);
    return ends.length ? `Proven: nothing ${ends.join(" or ")}` : "No limit either way";
  });

  leans = $derived.by(() => {
    const { live } = this;
    return live
      ? leanings(
          live,
          live.inputs.map((name) => Number(this.#book.value(name))),
        )
      : new Map<string, { slope: number; share: number }>();
  });

  /** What one more of an input would do to the answer: run forwards, not read off a slope. */
  #oneMore(name: string) {
    const { live } = this;
    const i = live?.inputs.indexOf(name) ?? -1;
    if (i < 0 || !live?.tape) return "—";
    const now = live.inputs.map((other) => Number(this.#book.value(other)));
    const more = answer(live.tape, now.with(i, now[i] + 1)) - answer(live.tape, now);
    return Number.isFinite(more) ? `${signed(more, 2)} ${UNITS[this.name] ?? ""}` : "—";
  }

  /** What has moved since the question was put, each as a share of what it was. */
  moves = $derived.by(() =>
    INPUTS.map(({ name, unit, min, max }) => {
      const at = this.live?.inputs.indexOf(name) ?? -1;
      const now = Number(this.#book.value(name));
      const was = at < 0 ? now : this.live!.start[at];
      const share = was ? now / was - 1 : now ? 1 : 0;
      const end = now !== was && (now <= min || now >= max);
      return { name, unit, now, share, end, free: at >= 0, more: this.#oneMore(name) };
    }),
  );
  /** The share that a full bar stands for. */
  full = $derived(
    FULL_BARS.find((share) => this.moves.every((move) => Math.abs(move.share) <= share))!,
  );

  // The slider -----------------------------------------------------------------

  /** Between the furthest answers that were reached. The proof may lie a little further out. */
  #scale = $derived.by(() => {
    const [low, high] = this.live?.reach?.found ?? [0, 1];
    const ratio = low > 0 && high / low > MANY_SIZES;
    return {
      to: (v: number) => {
        if (high <= low) return 0;
        return ratio ? Math.log(v / low) / Math.log(high / low) : (v - low) / (high - low);
      },
      from: (t: number) => (ratio ? low * (high / low) ** t : low + t * (high - low)),
    };
  });
  /** Where it stands, on one of its own steps, so that the browser has nothing to correct. */
  at = $derived.by(() => +this.#scale.to(Number(this.#book.value(this.name))).toFixed(3));
  slide(t: number) {
    const reach = this.live?.reach;
    if (!reach || t === this.at) return;
    this.pull(t <= 0 ? reach.found[0] : t >= 1 ? reach.found[1] : round(this.#scale.from(t)));
  }
}
