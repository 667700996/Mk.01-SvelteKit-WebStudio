/** The score as a visitor has it: its settings, and every cell of its four rhythms. */
import {
  patternsFor,
  VOICES,
  type EngineSettings,
  type Patterns,
  type Voice,
} from "$lib/engine/audio/engine";

type ScoreSettings = Omit<EngineSettings, "band">;
const defaults: ScoreSettings = {
  tempo: 112,
  scale: "lydian",
  density: 0.45,
  seed: 0x2a,
  swing: 0.08,
};
const asOpened = patternsFor(defaults.density, defaults.seed);

export class Score {
  settings = $state<ScoreSettings>({ ...defaults });
  patterns = $state<Patterns>(patternsFor(defaults.density, defaults.seed));
  /** As it was when the page opened, to the last cell. */
  untouched = $derived(
    (Object.keys(defaults) as (keyof ScoreSettings)[]).every(
      (key) => this.settings[key] === defaults[key],
    ) && VOICES.every((voice) => this.patterns[voice].every((on, i) => on === asOpened[voice][i])),
  );

  /** A new density or seed writes the rhythms anew. Cells that were set by hand go. */
  rewrite(change: Partial<Pick<ScoreSettings, "density" | "seed">>) {
    Object.assign(this.settings, change);
    this.patterns = patternsFor(this.settings.density, this.settings.seed);
  }

  flip(voice: Voice, step: number) {
    this.patterns[voice][step] = !this.patterns[voice][step];
  }

  reset() {
    Object.assign(this.settings, defaults);
    this.rewrite({});
  }
}
