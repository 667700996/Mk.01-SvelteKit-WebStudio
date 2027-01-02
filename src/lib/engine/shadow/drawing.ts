/** A word as a shadow has it: cells of ink over a plinth, all of them in one piece. */

/** Row 0 is at the bottom. The first rows are dark all across: the plinth. */
export interface Drawing {
  /** 1 where it is dark, 0 where not. */
  ink: Uint8Array;
  width: number;
  height: number;
  /** How much of every cell is ink, from 0 to 255, where that is known. It tells where in a cell the edge
   * of a letter runs. */
  tone?: Uint8Array;
  /** 1 where the ink is no part of the word, but stands there for the sake of the others. */
  aside?: Uint8Array;
}

/** Cells of ink that hang together with the lowest row. */
function heldOf({ ink, width, height }: Drawing) {
  const held = new Uint8Array(ink.length);
  const stack: number[] = [];
  const visit = (i: number) => {
    if (!ink[i] || held[i]) return;
    held[i] = 1;
    stack.push(i);
  };
  for (let x = 0; x < width; x++) visit(x);
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % width;
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i < width * (height - 1)) visit(i + width);
  }
  return held;
}

/** The shortest way straight down from ink that hangs in the air to ink that is held. */
function shortest({ ink, width, height }: Drawing, held: Uint8Array) {
  let best: { x: number; from: number; to: number } | null = null;
  for (let x = 0; x < width; x++) {
    let below = -1;
    for (let y = 0; y < height; y++) {
      const i = y * width + x;
      if (!ink[i]) continue;
      if (held[i]) below = y;
      else if (!best || y - below < best.to - best.from) best = { x, from: below, to: y };
    }
  }
  return best;
}

/** Joins the pieces of a drawing that would hang in the air: the dot of an i needs a bridge, as a
 * solid in one piece casts a shadow in one piece. Returns how many it took. */
export function brace(drawing: Drawing, wide = 2) {
  const { ink, tone, width } = drawing;
  for (let bridges = 0; ; bridges++) {
    const best = shortest(drawing, heldOf(drawing));
    if (!best) return bridges;
    const left = Math.max(0, Math.min(width - wide, best.x - (wide >> 1)));
    for (let y = Math.max(0, best.from); y <= best.to; y++) {
      const from = y * width + left;
      ink.fill(1, from, from + wide);
      tone?.fill(255, from, from + wide);
    }
  }
}
