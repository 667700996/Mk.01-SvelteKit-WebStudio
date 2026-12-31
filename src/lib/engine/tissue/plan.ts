/**
 * What is to grow: a word at a fixed size of letter, and one cell to begin each piece of it.
 *
 * The cell a piece begins with is all it is given. It holds the genes of its letter, the same
 * wherever that letter turns up: an A is an A in any word.
 */
import { rasteriseWord } from "../word";
import { firstCell } from "./rule";

/** Cells upwards, and the size of the type, in cells. */
export const HEIGHT = 30;
export const TYPE = 26;
const NARROWEST = 48;
const WIDEST = 208;

export interface Seed {
  x: number;
  y: number;
  /** What the cell holds, its genes included. */
  holds: number[];
}

export interface Plan {
  word: string;
  width: number;
  height: number;
  /** How solid each cell should become, row 0 at the bottom. */
  target: Float32Array;
  seeds: Seed[];
  /** The sum of the squares of the target: what a blank dish is off by. */
  power: number;
}

/** Pieces of ink that touch, corners included. Each is a list of cells. */
export function piecesOf(target: ArrayLike<number>, width: number, height: number) {
  const seen = new Uint8Array(width * height);
  const pieces: number[][] = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || target[start] < 0.5) continue;
    seen[start] = 1;
    const piece = [start];
    for (const cell of piece) {
      const [x, y] = [cell % width, Math.floor(cell / width)];
      for (let v = Math.max(0, y - 1); v <= Math.min(height - 1, y + 1); v++)
        for (let u = Math.max(0, x - 1); u <= Math.min(width - 1, x + 1); u++) {
          const next = v * width + u;
          if (seen[next] || target[next] < 0.5) continue;
          seen[next] = 1;
          piece.push(next);
        }
    }
    pieces.push(piece.sort((a, b) => a - b));
  }
  return pieces;
}

/** Two letters that touch, as in TT, are cut where the least ink joins them: each has its seed. */
function apart(
  piece: number[],
  target: ArrayLike<number>,
  width: number,
  middles: readonly number[],
): number[][] {
  const columns = piece.map((cell) => cell % width);
  const [left, right] = [Math.min(...columns), Math.max(...columns)];
  const inside = middles.filter((x) => x > left && x < right).sort((a, b) => a - b);
  if (inside.length < 2) return [piece];
  const ink = new Float64Array(width);
  for (const cell of piece) ink[cell % width] += target[cell];
  let least = Math.ceil(inside[0]);
  for (let x = least; x <= inside[1]; x++) if (ink[x] < ink[least]) least = x;
  return [
    piece.filter((cell) => cell % width < least),
    ...apart(
      piece.filter((cell) => cell % width >= least),
      target,
      width,
      middles.filter((x) => x >= least),
    ),
  ].filter((part) => part.length);
}

/**
 * One seed for each piece: half-way up, in the middle of the stroke there that is nearest to the
 * middle of the piece. Where two are as near, as on either side of an O, it is always the left
 * one. A letter has to begin at the same place of itself wherever it stands, or it grows beside
 * its drawing: so the place is worked out in fractions of a cell, and rounded last.
 */
export function sow(
  target: ArrayLike<number>,
  width: number,
  height: number,
  letters: readonly string[],
  middles: readonly number[],
): Seed[] {
  const parts = new Map<number, number>();
  const pieces = piecesOf(target, width, height).flatMap((piece) =>
    apart(piece, target, width, middles),
  );
  return pieces.map((piece) => {
    let [ink, mx, my] = [0, 0, 0];
    for (const cell of piece) {
      ink += target[cell];
      mx += target[cell] * (cell % width);
      my += target[cell] * Math.floor(cell / width);
    }
    [mx, my] = [mx / ink, my / ink];
    // The middles of the strokes that each row of the piece has.
    const strokes: { x: number; y: number }[] = [];
    for (let i = 0; i < piece.length; ) {
      const y = Math.floor(piece[i] / width);
      let [weight, sum, last] = [0, 0, piece[i]];
      for (; i < piece.length && piece[i] - last < 2 && Math.floor(piece[i] / width) === y; i++) {
        last = piece[i];
        weight += target[last];
        sum += target[last] * (last % width);
      }
      strokes.push({ x: sum / weight, y });
    }
    const far = ({ x, y }: { x: number; y: number }) =>
      Math.hypot(x > mx + 0.5 ? 1.5 * (x - mx) : x - mx, 4 * (y - my));
    const best = strokes.reduce((least, stroke) => (far(stroke) < far(least) ? stroke : least));
    const letter = middles.reduce(
      (near, middle, i) => (Math.abs(middle - mx) < Math.abs(middles[near] - mx) ? i : near),
      0,
    );
    const part = parts.get(letter) ?? 0;
    parts.set(letter, part + 1);
    const holds = firstCell(`${letters[letter] ?? ""}${part}`);
    return { x: Math.round(best.x), y: best.y, holds };
  });
}

/** Lays a word out for growing. A long word gets a wider dish, a very long one smaller letters. */
export function planWord(word: string, family: string, width?: number): Plan {
  const font = (px: number) => `800 ${px}px ${family}`;
  const g = document.createElement("canvas").getContext("2d")!;
  g.font = font(100);
  const wide = (g.measureText(word).width / 100) * TYPE + word.length;
  const across = width ?? Math.min(WIDEST, Math.max(NARROWEST, 8 * Math.ceil((wide + 14) / 8)));
  // The raster asks for type of its own size, a share of the height.
  const share = TYPE / HEIGHT / 0.62;
  const shape = rasteriseWord(word, across, HEIGHT, (px) => font(px * share), 4);
  const target = shape.coverage;
  return {
    word,
    width: across,
    height: HEIGHT,
    target,
    seeds: sow(target, across, HEIGHT, [...word], shape.middles),
    power: target.reduce((sum, t) => sum + t * t, 0),
  };
}
