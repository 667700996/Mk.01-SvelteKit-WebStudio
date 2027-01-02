/**
 * What is left of the pane, square by square, and how deep it came out. It can be broken, and a hand
 * can paint it black. A hand does so more often than anybody looks, so the graphics card hears of it
 * only when it asks.
 */
import type { Point } from "../ground/planar";
import { mulberry32 } from "../random";

/** What is left of the pane. Where glass is missing the mount is black, or the lamps would shine straight
 * through and outshine every word. `cut` is a pane that somebody has painted black in places. */
export type Left = "whole" | "half" | "quarter" | "cut";
export type Broken = Exclude<Left, "cut">;

/** A hand on the magnifier covers so much of the pane. */
export const HAND = 0.05;

/** The edge of a broken pane is where the crack went. It goes the same way every time. */
function broken(many: number, left: Broken) {
  const random = mulberry32(7);
  const cracks = [0, 1].map(() => {
    let at = 0;
    return Array.from({ length: many }, (_, i) => {
      at += (random() - 0.5) * 0.012 * many - 0.02 * at;
      return many / 2 + at + (i / many - 0.5) * 0.12 * many;
    });
  });
  return Uint8Array.from({ length: many * many }, (_, i) => {
    const [x, y] = [i % many, Math.floor(i / many)];
    if (left === "whole") return 1;
    if (x > cracks[0][y]) return 0;
    return left === "half" || y > cracks[1][x] ? 1 : 0;
  });
}

export function createGlass(etched: number) {
  let many = 0;
  /** By square, row by row from the bottom: 1 where there is glass. */
  let squares = new Uint8Array();
  let changed = false;

  const spot = (x: number, y: number, reach: number) => {
    for (let row = Math.max(0, Math.ceil(y - reach)); row < Math.min(many, y + reach); row++)
      for (let col = Math.max(0, Math.ceil(x - reach)); col < Math.min(many, x + reach); col++)
        if (Math.hypot(col - x, row - y) < reach) squares[row * many + col] = 0;
  };
  const take = (left: Broken) => {
    squares = broken(many, left);
    changed = true;
  };
  return {
    get many() {
      return many;
    },
    /** How deep it came out, of how deep it was to be. */
    get etched() {
      return etched;
    },
    etch(deep: number) {
      const news = deep !== etched;
      etched = deep;
      return news;
    },
    begin(squaresAlong: number) {
      many = squaresAlong;
      take("whole");
    },
    /** Starts from a whole pane, and keeps this much of it. */
    take,
    /** Paints it black under a hand, all the way from where it was before. Sides go from 0 to 1. */
    paint(from: Point, to: Point) {
      const reach = HAND * many;
      const way = [0, 1].map((k) => many * (to[k] - from[k]));
      const stops = Math.ceil((2 * Math.hypot(way[0], way[1])) / reach) + 1;
      for (let i = 1; i <= stops; i++) {
        const [x, y] = way.map((by, k) => many * from[k] + (i / stops) * by);
        spot(x, y, reach);
      }
      changed = true;
    },
    /** Its squares in the reds of a picture, and how much glass is there, unless nothing has changed
     * since somebody last asked. */
    news() {
      if (!changed) return null;
      changed = false;
      const texels = new Uint8Array(4 * many * many);
      let there = 0;
      squares.forEach((glass, i) => {
        texels[4 * i] = 255 * glass;
        there += glass;
      });
      return { texels, share: there / many ** 2 };
    },
  };
}
export type Glass = ReturnType<typeof createGlass>;
