/** Every lab is its own chunk: visiting one never downloads the engine of another. */
import type { Component } from "svelte";

type Loader = () => Promise<{ default: Component }>;

export const experiments: Record<string, Loader> = {
  "caustic-lens": () => import("./experiments/CausticLens.svelte"),
  "hang-true": () => import("./experiments/HangTrue.svelte"),
  "one-cut": () => import("./experiments/OneCut.svelte"),
  "nine-points": () => import("./experiments/NinePoints.svelte"),
  "bone-script": () => import("./experiments/BoneScript.svelte"),
  "sonic-orbit": () => import("./experiments/SonicOrbit.svelte"),
  "holo-cascade": () => import("./experiments/HoloCascade.svelte"),
  "glyph-suite": () => import("./experiments/GlyphSuite.svelte"),
  "sense-grid": () => import("./experiments/SenseGrid.svelte"),
  "quantum-docs": () => import("./experiments/QuantumDocs.svelte"),
  "flicker-field": () => import("./experiments/FlickerField.svelte"),
};
