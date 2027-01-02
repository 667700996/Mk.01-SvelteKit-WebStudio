/**
 * How a lab that plays by itself notices a visitor: a press, a key, or the keyboard coming to a
 * control. Scrolling past does not count, nor does what is marked with `data-plays`.
 */
import type { Attachment } from "svelte/attachments";

/** Keys that do nothing alone. Somebody who takes a screenshot has not taken over. */
const PASSING = ["Shift", "Control", "Alt", "Meta", "Escape"];
/** Not `input`: a control that is put back before it has told its new value never tells it. */
const KINDS = ["pointerdown", "keydown", "focusin"];

/** Calls back before the lab itself hears of it, so that it finds everything at rest. */
export const onVisitor =
  (taken: () => void): Attachment<HTMLElement> =>
  (node) => {
    const hear = (event: Event) => {
      if (event instanceof KeyboardEvent && PASSING.includes(event.key)) return;
      if (!(event.target as Element).closest("[data-plays]")) taken();
    };
    for (const kind of KINDS) node.addEventListener(kind, hear, true);
    return () => {
      for (const kind of KINDS) node.removeEventListener(kind, hear, true);
    };
  };
