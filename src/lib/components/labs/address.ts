/**
 * What the address says of a lab, after the #: `#word=LIGHT`, `#shadow`, `#marbles`, `#drum`, `#sung`,
 * `#machine`, `#hologram`, `#word=SUN&hologram&rest=MOON%0A…` (one line for each word), `#outline`, `#outline=4_4-20_4-12_21.5`, `#points=-58_-20*-30_-19*…`, `#life`, `#life=eden-7`, `#chemistry`, `#orders`, or `#word=SUN&shadow&second=MOON&third=STARS`.
 * A link can carry it, a reload keeps it, and no server is sent it.
 */
import { replaceState } from "$app/navigation";
import { onMount } from "svelte";

const NAMES = [
  "word",
  "shadow",
  "second",
  "third",
  "hologram",
  "rest",
  "marbles",
  "drum",
  "sung",
  "machine",
  "outline",
  "points",
  "life",
  "chemistry",
  "orders",
] as const;
type Said = Partial<Record<(typeof NAMES)[number], string>>;

function read(): Said {
  const said = new URLSearchParams(location.hash.slice(1));
  return Object.fromEntries(
    NAMES.flatMap((name) => (said.has(name) ? [[name, said.get(name)!]] : [])),
  );
}

const hearers = new Set<(said: Said, first: boolean) => void>();

/** The part of an address that says this, # and all. */
export function fragment(said: Said) {
  const kept = NAMES.flatMap((name) => (said[name] === undefined ? [] : [[name, said[name]]]));
  const hash = new URLSearchParams(kept).toString().replace(/=(?=&|$)/g, "");
  return hash && `#${hash}`;
}

/** Adds to the address or, for undefined, takes away from it. The history stays as it is. */
export function say(changes: Said) {
  const next = fragment({ ...read(), ...changes });
  if (next === location.hash) return;
  try {
    replaceState(`${location.pathname}${location.search}${next}`, {});
  } catch {
    // The router is still starting: a visitor was quicker.
    setTimeout(() => say(changes), 100);
  }
}

/** Says it, and has the page follow, as a link would. */
export function turn(changes: Said) {
  say(changes);
  for (const hear of hearers) hear(read(), false);
}

/** Hears the address once the page is live, and again whenever it changes. The first time, silence
 * means nothing: a visitor may have been quicker than the page and chosen already. */
export function follow(hear: (said: Said, first: boolean) => void) {
  onMount(() => {
    const listen = () => {
      // A link to a place on the page, such as “Skip to content”, says nothing of the lab.
      if (!document.getElementById(location.hash.slice(1))) hear(read(), false);
    };
    hear(read(), true);
    hearers.add(hear);
    addEventListener("hashchange", listen);
    return () => {
      hearers.delete(hear);
      removeEventListener("hashchange", listen);
    };
  });
}
