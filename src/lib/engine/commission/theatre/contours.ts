/** Lines through all the points of a field that are equally high, each in one go. */

type Point = [x: number, y: number];

/** The lines at one height. Those that do not end at the edge come back to where they began. */
export function contours(field: ArrayLike<number>, width: number, height: number, level: number) {
  // A line crosses the side between two neighbours. A side goes right (even) or up (odd) from a point.
  const cross = (side: number): Point => {
    const [at, up] = [side >> 1, side & 1];
    const [x, y] = [at % width, Math.floor(at / width)];
    const [a, b] = [field[at] - level, field[at + (up ? width : 1)] - level];
    const part = a / (a - b);
    return up ? [x, y + part] : [x + part, y];
  };
  /** The one or two sides that the line goes on to from a side. */
  const next = new Map<number, number[]>();
  const join = (a: number, b: number) => {
    for (const [from, to] of [
      [a, b],
      [b, a],
    ])
      next.set(from, [...(next.get(from) ?? []), to]);
  };
  for (let y = 0; y + 1 < height; y++)
    for (let x = 0; x + 1 < width; x++) {
      const at = y * width + x;
      const corners = [at, at + 1, at + width + 1, at + width].map((i) => field[i] < level);
      const sides = [2 * at, 2 * (at + 1) + 1, 2 * (at + width), 2 * at + 1];
      const met = sides.filter((_, k) => corners[k] !== corners[(k + 1) % 4]);
      if (met.length > 0) join(met[0], met[1]);
      if (met.length > 2) join(met[2], met[3]);
    }
  const lines: { points: Point[]; closed: boolean }[] = [];
  const walk = (first: number) => {
    const points = [cross(first)];
    let at: number | undefined = first;
    let closed = false;
    for (;;) {
      const to: number | undefined = next.get(at)?.shift();
      if (to === undefined) break;
      const back = next.get(to)!;
      back.splice(back.indexOf(at), 1);
      closed = to === first;
      if (closed) break;
      points.push(cross(to));
      at = to;
    }
    if (points.length > 1) lines.push({ points, closed });
  };
  // First those that begin at the edge. What is left goes round.
  for (const [side, on] of next) if (on.length === 1) walk(side);
  for (const [side, on] of next) if (on.length) walk(side);
  return lines;
}
