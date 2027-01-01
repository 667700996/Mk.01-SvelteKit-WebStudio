/** The folds and the cut as a drawing to print: a sheet of paper and one straight cut are enough. */
import type { Creased } from "./creases";

/** The room on an A4 page inside of its margins, in millimetres. */
const ROOM = [190, 277];
/** What the three sorts of lines mean stands below the sheet: in one row if it is as wide as that, or in three. */
const ROW = 156;
const DEEP = 6;

export function pattern(sheet: Creased, ways: ArrayLike<number>, title: string): string {
  const { points, edges, shape } = sheet;
  const across = shape.width > shape.height;
  const [wide, tall] = across ? ROOM.toReversed() : ROOM;
  const scale = Math.min(wide / shape.width, (tall - 14 - 2 * DEEP) / shape.height);
  const at = (point: number) =>
    points[point]
      .map((v, axis) => (scale * (axis ? shape.height - v : v)).toFixed(2).replace(/\.?0+$/, ""))
      .join(" ");

  // Pieces of one line that fold the same way are drawn in one go, or their dashes would not run on.
  const runs = (wanted: (edge: number) => boolean) => {
    const next = new Map<number, number[]>();
    const add = (point: number, edge: number) =>
      next.set(point, [...(next.get(point) ?? []), edge]);
    edges.forEach(({ from, to }, edge) => {
      if (!wanted(edge)) return;
      add(from, edge);
      add(to, edge);
    });
    const left = new Set(edges.flatMap((_, edge) => (wanted(edge) ? [edge] : [])));
    const onwards = (edge: number, point: number) => {
      const [[x, y], [u, v]] = [points[edges[edge].from], points[edges[edge].to]];
      return next.get(point)!.find((other) => {
        if (!left.has(other)) return false;
        const [[a, b], [c, d]] = [points[edges[other].from], points[edges[other].to]];
        const size = Math.hypot(u - x, v - y) * Math.hypot(c - a, d - b);
        return Math.abs((u - x) * (d - b) - (v - y) * (c - a)) < 1e-6 * size;
      });
    };
    const walk = (first: number, start: number) => {
      const way: number[] = [];
      for (let [edge, point] = [first as number | undefined, start]; edge !== undefined; ) {
        left.delete(edge);
        const { from, to }: { from: number; to: number } = edges[edge];
        point = from === point ? to : from;
        way.push(point);
        edge = onwards(edge, point);
      }
      return way;
    };
    let d = "";
    for (const edge of left) {
      const { from, to } = edges[edge];
      const ahead = walk(edge, from);
      const back = walk(edge, to).slice(1);
      const last = back.at(-1) ?? from;
      d += `M${at(last)}L${at(ahead.at(-1)!)}`;
    }
    return d;
  };
  const line = (d: string, look: string) => (d ? `<path d="${d}" ${look}/>` : "");
  const [w, h] = [scale * shape.width, scale * shape.height];
  const rows = w < ROW;
  const [page, end] = [rows ? Math.max(w, 80) : w, h + 14 + (rows ? 2 * DEEP : 0)];
  const key = (row: number, along: number, look: string, name: string) => {
    const [x, y] = rows ? [0, h + 9 + row * DEEP] : [along, h + 9];
    return `<path d="M${x} ${y.toFixed(1)}h14" ${look}/><text x="${x + 17}" y="${(y + 1.4).toFixed(1)}">${name}</text>`;
  };
  const mountain = 'stroke="#b3261e" stroke-dasharray="3 .8 .5 .8"';
  const valley = 'stroke="#1c4fa3" stroke-dasharray="1.8 1.1"';
  const outline = 'stroke="#c9c9c9" stroke-width="1.1"';
  const name = title.replace(/[&<>]/g, (sign) => `&#${sign.charCodeAt(0)};`);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${page.toFixed(1)}mm" height="${end.toFixed(1)}mm" viewBox="-.5 -.5 ${(page + 1).toFixed(1)} ${end.toFixed(1)}">`,
    `<title>${name}</title>`,
    '<g fill="none" stroke-width=".25" stroke-linecap="butt">',
    line(
      runs((edge) => edges[edge].kind === "cut"),
      outline,
    ),
    line(
      runs((edge) => ways[edge] > 0),
      mountain,
    ),
    line(
      runs((edge) => ways[edge] < 0),
      valley,
    ),
    `<rect width="${w.toFixed(2)}" height="${h.toFixed(2)}" stroke="#222"/>`,
    '</g><g fill="none" stroke-width=".35" font-family="sans-serif" font-size="3.4">',
    key(0, 0, mountain, "fold away"),
    key(1, 42, valley, "fold towards you"),
    key(2, 94, outline, "comes to lie on one line: cut there"),
    "</g></svg>",
  ]
    .join("\n")
    .replaceAll("<text ", '<text fill="#222" stroke="none" ');
}
