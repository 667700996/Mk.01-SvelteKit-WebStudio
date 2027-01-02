/** How the surface of a solid passes between eight cells that meet at a corner. */

/** For each of the 256 ways to fill the eight cells round a corner: the sheets of surface that pass
 * there, and which of them crosses each of the twelve edges between two cells, an edge being 8 ·
 * axis + its lower cell. Where a face of the cube is full at two opposite cells only, the surface
 * goes round each, on both sides of that face. */
export const SHEETS = Array.from({ length: 256 }, (_, kind) => {
  const full = (cell: number) => (kind >> cell) & 1;
  const of = new Int8Array(24).fill(-1);
  const crossed = (axis: number, cell: number) => full(cell) !== full(cell | (1 << axis));
  const links = new Map<number, number[]>();
  for (let axis = 0; axis < 3; axis++)
    for (let cell = 0; cell < 8; cell++)
      if (!((cell >> axis) & 1) && crossed(axis, cell)) links.set(8 * axis + cell, []);
  // The six faces, each with its four cells in a ring: the edges it shares with its neighbours.
  for (let axis = 0; axis < 3; axis++)
    for (const deep of [0, 1 << axis]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const ring = [deep, deep | (1 << u), deep | (1 << u) | (1 << v), deep | (1 << v)];
      const edges = [8 * u + ring[0], 8 * v + ring[1], 8 * u + ring[3], 8 * v + ring[0]];
      const cut = edges.filter((edge) => links.has(edge));
      if (cut.length === 2) {
        links.get(cut[0])!.push(cut[1]);
        links.get(cut[1])!.push(cut[0]);
      } else if (cut.length === 4)
        for (let k = 0; k < 4; k++)
          if (full(ring[k])) {
            const [before, after] = [edges[(k + 3) % 4], edges[k]];
            links.get(before)!.push(after);
            links.get(after)!.push(before);
          }
    }
  let count = 0;
  for (const edge of links.keys()) {
    if (of[edge] >= 0) continue;
    const stack = [edge];
    of[edge] = count++;
    while (stack.length)
      for (const other of links.get(stack.pop()!)!)
        if (of[other] < 0) {
          of[other] = of[edge];
          stack.push(other);
        }
  }
  return { count, of };
});
