/**
 * How far inside the gel every place of a word is, as a map for the shader, which rounds the edges
 * by it. Outside it is below nought, so that the rim is right between two dots of the map.
 */
import { type GLContext, newTexture } from "../gl";
import { awayFrom, type Mesh, type Point } from "../ground/mesh";

/** Dots for each millimetre, and how many a side of the map has at most. */
const FINE = 2;
const WIDEST = 4096;
/** What is deeper than this, in millimetres, is flat. What is as far outside is not near the letter. */
const ROUND = 6;
/** The map reaches so far below the line that letters stand on, and so high above it. */
const LOW = -60;
const HIGH = 200;
/** A side of a triangle on the rim is a curve, and is followed in so many steps. */
const STEPS = 4;

/** The sides of the rim as short lines, with the gel on their left. At the top of a letter the gel goes on
 * into the clamp, so there the rim is farther away. */
function linesOf({ points: written, rim }: Mesh): [Point, Point][] {
  const top = Math.max(...written.map(([, y]) => y));
  const points = written.map(([x, y]): Point => [x, y > top - 1e-6 ? y + ROUND : y]);
  return rim.flatMap(([a, middle, b]) => {
    const along = (t: number): Point => {
      const shares = [(1 - t) * (1 - 2 * t), 4 * t * (1 - t), t * (2 * t - 1)];
      const sum = (i: number) =>
        [a, middle, b].reduce((all, p, k) => all + shares[k] * points[p][i], 0);
      return [sum(0), sum(1)];
    };
    return Array.from({ length: STEPS }, (_, k): [Point, Point] => [
      along(k / STEPS),
      along((k + 1) / STEPS),
    ]);
  });
}

/** Enters a letter: every dot learns how deep it lies, or how far outside. Where a notch is sharp,
 * two sides are equally near to what lies before it, and might not agree whether that is inside. So
 * it is counted how many sides are to the left of a dot. */
export function entered(
  mesh: Mesh,
  into: Float32Array,
  { left, low, across, each }: { left: number; low: number; across: number; each: number },
) {
  const rows = into.length / across;
  const lines = linesOf(mesh);
  const span = (axis: 0 | 1, ends: readonly Point[], from: number, most: number) => {
    const all = ends.map((p) => p[axis]);
    return [
      Math.max(0, Math.floor((Math.min(...all) - ROUND - from) * each)),
      Math.min(most, Math.ceil((Math.max(...all) + ROUND - from) * each) + 1),
    ];
  };
  const [i0, i1] = span(0, mesh.points, left, across);
  const [j0, j1] = span(1, mesh.points, low, rows);
  const wide = i1 - i0;
  const placeOf = (i: number, j: number): Point => [
    left + (i + 0.5) / each,
    low + (j + 0.5) / each,
  ];
  const off = new Float32Array(wide * (j1 - j0)).fill(ROUND);
  for (const [a, b] of lines) {
    const [from, to] = span(0, [a, b], left, across);
    const [under, over] = span(1, [a, b], low, rows);
    for (let j = under; j < over; j++)
      for (let i = from; i < to; i++) {
        const at = (j - j0) * wide + i - i0;
        off[at] = Math.min(off[at], awayFrom(placeOf(i, j), a, b));
      }
  }
  for (let j = j0; j < j1; j++) {
    const [, y] = placeOf(0, j);
    const crossed = lines
      .filter(([[, ay], [, by]]) => ay > y !== by > y)
      .map(([[ax, ay], [bx, by]]) => ax + ((y - ay) * (bx - ax)) / (by - ay))
      .sort((a, b) => a - b);
    let passed = 0;
    for (let i = i0; i < i1; i++) {
      while (crossed[passed] < placeOf(i, j)[0]) passed += 1;
      const deep = off[(j - j0) * wide + i - i0] * (passed % 2 ? 1 : -1);
      into[j * across + i] = Math.max(into[j * across + i], deep);
    }
  }
}

/** What lies so deep in a letter, in millimetres, can be taken by a finger. */
const HOLD = 6;
/** The lowest point of a letter that is not at its rim. */
export function footOf({ points, rim }: Mesh) {
  const deep = points.map((p) =>
    rim.reduce(
      (least, [a, middle, b]) =>
        Math.min(
          least,
          awayFrom(p, points[a], points[middle]),
          awayFrom(p, points[middle], points[b]),
        ),
      HOLD,
    ),
  );
  const most = Math.max(...deep);
  return points.reduce(
    (low, [, y], p) => (deep[p] === most && (low < 0 || y < points[low][1]) ? p : low),
    -1,
  );
}

export function createDepths(ctx: GLContext) {
  const { gl } = ctx;
  const texture = newTexture(gl);
  ctx.track(() => gl.deleteTexture(texture));

  let known = new Set<Mesh>();
  let place = { left: 0, low: LOW, across: 1, each: FINE };
  let dots = new Float32Array(1);
  return {
    texture,
    /** Left, low, wide and high, in millimetres. */
    get map() {
      const { left, low, across, each } = place;
      return [left, low, across / each, dots.length / across / each] as const;
    },
    /** A new word, which reaches from the one place to the other. */
    clear(left: number, right: number) {
      const each = Math.min(FINE, WIDEST / (right - left));
      const across = Math.ceil((right - left) * each);
      place = { left, low: LOW, across, each };
      dots = new Float32Array(across * Math.ceil((HIGH - LOW) * each)).fill(-ROUND);
      known = new Set();
    },
    add(mesh: Mesh) {
      if (known.has(mesh)) return;
      known.add(mesh);
      entered(mesh, dots, place);
      const { across } = place;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R16F,
        across,
        dots.length / across,
        0,
        gl.RED,
        gl.FLOAT,
        dots,
      );
    },
  };
}
