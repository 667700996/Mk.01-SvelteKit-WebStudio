/**
 * The outline of a picture as a drawing, so that a drum can be cut from wood.
 *
 * Marching squares: every square between four pixels says which of its sides
 * the edge crosses, and where, by how opaque the pixels are. The pieces are
 * then joined head to tail. What is inside stays on the same hand all the way
 * round, so letters and their holes run in opposite directions.
 */
type Point = [number, number];

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Takes one letter out of a picture, puts another in its place, and returns that part of it. */
export function inlay(
  picture: Uint8Array,
  across: number,
  { left, top, width, height }: Box,
  before: Uint8Array,
  after: Uint8Array,
) {
  const part = new Uint8Array(width * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const at = (top + y) * across + left + x;
      part[i] = picture[at] = Math.max(before[i] ? 0 : picture[at], after[i]);
    }
  return part;
}

/** Closed loops around everything more opaque than a half, in pixels. */
export function loops(alpha: Uint8Array, width: number, height: number): Point[][] {
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? -127.5 : alpha[y * width + x] - 127.5;
  // Sides of a square, clockwise from the top. Each is named once, by the pixel it starts at.
  const next = new Map<number, { to: number; point: Point }>();
  const row = width + 1;
  for (let y = -1; y < height; y++)
    for (let x = -1; x < width; x++) {
      const corners = [at(x, y), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1)];
      const inside = corners.map((c) => c > 0);
      if (inside.every((v) => v === inside[0])) continue;
      const cross = (a: number, b: number) => corners[a] / (corners[a] - corners[b]);
      const cell = (y + 1) * row + x + 1;
      const sides = [
        { id: 2 * cell, point: (): Point => [x + cross(0, 1), y] },
        { id: 2 * (cell + 1) + 1, point: (): Point => [x + 1, y + cross(1, 2)] },
        { id: 2 * (cell + row), point: (): Point => [x + cross(3, 2), y + 1] },
        { id: 2 * cell + 1, point: (): Point => [x, y + cross(0, 3)] },
      ];
      // An edge enters where, going clockwise, outside turns to inside, and leaves at the next turn.
      for (let i = 0; i < 4; i++) {
        if (inside[i] || !inside[(i + 1) % 4]) continue;
        let j = (i + 1) % 4;
        while (inside[(j + 1) % 4]) j = (j + 1) % 4;
        next.set(sides[i].id, { to: sides[j].id, point: sides[i].point() });
      }
    }
  const found: Point[][] = [];
  for (const start of next.keys()) {
    const loop: Point[] = [];
    for (let id = start; next.has(id); ) {
      const { to, point } = next.get(id)!;
      next.delete(id);
      loop.push(point);
      id = to;
    }
    if (loop.length > 2) found.push(loop);
  }
  return found;
}

/** Leaves out every point that is nearer than `within` to the line without it (Douglas and Peucker). */
export function simplify(loop: Point[], within: number): Point[] {
  const keep = new Uint8Array(loop.length + 1);
  const closed = [...loop, loop[0]];
  // A ring has no ends: begin with two points far apart.
  const half = closed.length >> 1;
  keep[0] = keep[half] = keep[loop.length] = 1;
  const spans = [
    [0, half],
    [half, loop.length],
  ];
  for (let span = spans.pop(); span; span = spans.pop()) {
    const [a, b] = span;
    const [dx, dy] = [closed[b][0] - closed[a][0], closed[b][1] - closed[a][1]];
    const length = Math.hypot(dx, dy) || 1;
    let [far, most] = [a, within];
    for (let i = a + 1; i < b; i++) {
      const [x, y] = [closed[i][0] - closed[a][0], closed[i][1] - closed[a][1]];
      const away = dx || dy ? Math.abs(x * dy - y * dx) / length : Math.hypot(x, y);
      if (away > most) [far, most] = [i, away];
    }
    if (far === a) continue;
    keep[far] = 1;
    spans.push([a, far], [far, b]);
  }
  return loop.filter((_, i) => keep[i]);
}

/**
 * One path in an SVG, holes left open. It just fits a square of `side` millimetres, unless
 * `each` says how many of them a pixel is.
 */
export function toSvg(alpha: Uint8Array, width: number, height: number, side = 300, each = 0) {
  const all = loops(alpha, width, height).map((loop) => simplify(loop, 0.2));
  const xs = all.flatMap((loop) => loop.map(([x]) => x));
  const ys = all.flatMap((loop) => loop.map(([, y]) => y));
  const least = (list: number[]) => list.reduce((a, b) => Math.min(a, b), Infinity);
  const greatest = (list: number[]) => list.reduce((a, b) => Math.max(a, b), -Infinity);
  const [x0, y0] = [least(xs), least(ys)];
  const [w, h] = [greatest(xs) - x0, greatest(ys) - y0];
  const scale = each || side / Math.max(w, h);
  const [across, down] = [w, h].map((length) => (length * scale).toFixed(2));
  const d = all
    .map(
      (loop) =>
        "M" +
        loop
          .map(([x, y]) => `${((x - x0) * scale).toFixed(2)} ${((y - y0) * scale).toFixed(2)}`)
          .join("L") +
        "Z",
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${across}mm" height="${down}mm" viewBox="0 0 ${across} ${down}"><path fill-rule="evenodd" d="${d}"/></svg>\n`;
}
