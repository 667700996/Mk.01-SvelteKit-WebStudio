/** The sheet behind the document, as a page can show it: what it says now, and every way back. */
import { Sheet } from "$lib/engine/calc/sheet";
import { DEFINITIONS, show } from "./page";

type Sources = Readonly<Record<string, string>>;

/** Edits that can be taken back, one by one. */
const KEPT = 100;

export class Book {
  readonly sheet = new Sheet(DEFINITIONS);
  /** Counts the changes. Whatever reads the sheet has to read this first, to hear of the next. */
  version = $state(0);
  #past: { tag: string; sources: Sources }[] = $state.raw([]);

  constructor() {
    // Open on one edit's worth of work, not the full build, in the prerender and here alike.
    this.sheet.set("scripts", DEFINITIONS.scripts);
  }

  cells = $derived.by(() => {
    void this.version;
    return [...this.sheet.cells.values()].map((cell) => ({ ...cell }));
  });
  /** What the last change recomputed. */
  report = $derived.by(() => {
    void this.version;
    return this.sheet.last;
  });
  changed = $derived.by(() => {
    void this.version;
    return JSON.stringify(this.#sources()) !== JSON.stringify(DEFINITIONS);
  });
  canUndo = $derived(this.#past.length > 0);

  cell(name: string) {
    void this.version;
    return this.sheet.cells.get(name);
  }

  value(name: string) {
    void this.version;
    return this.sheet.get(name);
  }

  /** The value of a cell as the document writes it. */
  says(name: string) {
    const cell = this.cell(name);
    if (!cell || cell.error) return "⚠ error";
    return typeof cell.value === "number" ? show(name, cell.value) : String(cell.value);
  }

  readers(name: string) {
    return this.cells.filter((cell) => cell.deps.includes(name)).map((cell) => cell.name);
  }

  #sources = (): Sources =>
    Object.fromEntries([...this.sheet.cells].map(([name, { source }]) => [name, source]));

  /** Puts formulas in cells. Edits in a row with one `tag` are taken back as one; none without. */
  put(sources: Sources, tag: string | null = null) {
    if (tag && this.#past.at(-1)?.tag !== tag)
      this.#past = [...this.#past.slice(1 - KEPT), { tag, sources: this.#sources() }];
    this.sheet.assign(sources);
    this.version += 1;
  }

  /** The next edit is a new one, whatever its tag. */
  seal() {
    if (this.#past.length) this.#past = this.#past.with(-1, { ...this.#past.at(-1)!, tag: "" });
  }

  undo() {
    const last = this.#past.at(-1);
    if (!last) return;
    this.#past = this.#past.slice(0, -1);
    this.#return(last.sources);
  }

  /** Back to how the document opened. That can be taken back too. */
  reset() {
    this.#past = [...this.#past.slice(1 - KEPT), { tag: "", sources: this.#sources() }];
    this.#return(DEFINITIONS);
  }

  #return(sources: Sources) {
    for (const name of [...this.sheet.cells.keys()])
      if (!(name in sources)) this.sheet.delete(name);
    const now = this.#sources();
    const changed = Object.entries(sources).filter(([name, source]) => now[name] !== source);
    if (changed.length) this.sheet.assign(Object.fromEntries(changed));
    this.version += 1;
  }
}
