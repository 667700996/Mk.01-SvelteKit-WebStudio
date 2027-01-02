/**
 * Words for the shadows: a browser draws the whole word, with its own spacing, and it is cut apart
 * wherever a column has no ink. So writing whose letters join stays joined.
 */

export interface Letter {
  /** Ink from 0 to 255, FINE cells wide and `tall` high, row 0 at the bottom. */
  ink: Uint8Array;
  /** How wide it is meant to be, and how far from the one before it. */
  wide: number;
  gap: number;
  /** It is no letter, but stands beside the word for the sake of the others. */
  post?: true;
}
export interface Lettering {
  letters: Letter[];
  tall: number;
  /** How much of the width the word takes. A short one is not pulled out of shape to fill it. */
  share: number;
}

/** Columns a letter is drawn with. It is stretched to its place later. */
export const FINE = 96;
/** The size of the type that is measured, and points of it to a cell of a letter, each way. */
const PX = 200;
const FINER = 4;
/** How much wider than drawn a word may get. */
const STRETCH = 1.6;
/** Ink lower than this share of the size, such as a dash, is not blown up: it keeps its place in the line. */
const FLAT = 0.35;
/** The height of a capital, which such a word is measured by, and how far a round letter reaches below the line. */
const CAPITAL = 0.7;
const ROUND = 0.05;

/** What of a word has ink: from left to right, from top to bottom, with the line at 0. */
interface Piece {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The pieces of a word with empty columns between them, found by drawing it: the box a font states may be too large. */
function piecesOf(g: CanvasRenderingContext2D, word: string, font: string): Piece[] {
  const { canvas } = g;
  const reach = 2 * PX;
  g.font = font;
  canvas.width = Math.ceil(g.measureText(word).width) + 2 * reach;
  canvas.height = 2 * reach;
  g.font = font;
  g.fillText(word, reach, reach);
  const { data, width, height } = g.getImageData(0, 0, canvas.width, canvas.height);
  const pieces: Piece[] = [];
  let piece: Piece | null = null;
  for (let x = 0; x < width; x++) {
    let [top, bottom] = [Infinity, -Infinity];
    for (let y = 0; y < height; y++)
      if (data[4 * (y * width + x) + 3] > 127) {
        top = Math.min(top, y - reach);
        bottom = y + 1 - reach;
      }
    if (bottom < top) {
      piece = null;
      continue;
    }
    if (!piece) pieces.push((piece = { left: x - reach, right: 0, top, bottom }));
    piece.right = x + 1 - reach;
    piece.top = Math.min(piece.top, top);
    piece.bottom = Math.max(piece.bottom, bottom);
  }
  return pieces;
}

/** From where to where the word reaches. Round letters go a little below the line, and here all
 * stand on it. Every word fills the height, for what is empty in one is lost to all. */
function spanOf(pieces: Piece[]) {
  const ends = pieces.map(({ bottom }) => bottom);
  const deepest = Math.max(...ends);
  const near = ROUND * PX;
  const line = Math.min(...ends.filter((y) => y > -near));
  const bottom = line < Infinity && deepest - line < near ? line : deepest;
  const top = Math.min(...pieces.map((piece) => piece.top));
  return bottom - top < FLAT * PX
    ? { top: Math.min(-CAPITAL * PX, top), bottom: Math.max(0, bottom) }
    : { top, bottom };
}

/** The word for a drawing `across` cells wide, with `tall` rows for the letters. */
export function lettering(word: string, tall: number, across: number, family: string): Lettering {
  const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const { canvas } = g;
  const font = `800 ${PX}px ${family}`;
  const pieces = piecesOf(g, word, font);
  if (!pieces.length) return { letters: [], tall, share: 0 };
  const { top, bottom } = spanOf(pieces);

  canvas.width = FINE * FINER;
  canvas.height = tall * FINER;
  g.font = font;
  const letters = pieces.map(({ left, right }, n) => {
    const wide = right - left;
    const [sx, sy] = [canvas.width / wide, canvas.height / (bottom - top)];
    g.resetTransform();
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.setTransform(sx, 0, 0, sy, -left * sx, -top * sy);
    g.fillText(word, 0, 0);
    const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
    const ink = new Uint8Array(FINE * tall);
    for (let y = 0; y < tall; y++)
      for (let x = 0; x < FINE; x++) {
        let sum = 0;
        for (let dy = 0; dy < FINER; dy++)
          for (let dx = 0; dx < FINER; dx++)
            sum += data[4 * ((y * FINER + dy) * canvas.width + x * FINER + dx) + 3];
        ink[(tall - 1 - y) * FINE + x] = Math.round(sum / FINER ** 2);
      }
    return { ink, wide, gap: n ? left - pieces[n - 1].right : 0 };
  });
  const natural = (pieces.at(-1)!.right - pieces[0].left) / (bottom - top);
  return { letters, tall, share: Math.min(1, (STRETCH * natural * tall) / across) };
}
