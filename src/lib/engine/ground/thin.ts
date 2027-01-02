/** A shape worn down to the lines that run along its middle. */

/** Peels a shape until lines one cell wide are left, in one piece wherever it was in one piece, and
 * gives their cells. What `stays` is left as it is, so the lines lead right up to it. (T. Y. Zhang
 * and C. Y. Suen, "A fast parallel algorithm for thinning digital patterns," 1984.) */
export function thin(
  shape: Uint8Array,
  width: number,
  height: number,
  stays: (i: number) => boolean = () => false,
): number[] {
  // With a rim of nothing around it, every cell has eight neighbours.
  const wide = width + 2;
  const on = new Uint8Array(wide * (height + 2));
  const inner = (i: number) => (Math.floor(i / width) + 1) * wide + (i % width) + 1;
  shape.forEach((v, i) => (on[inner(i)] = v ? 1 : 0));
  const ring = [-wide, 1 - wide, 1, wide + 1, wide, wide - 1, -1, -wide - 1];
  const p = new Uint8Array(8);
  let left = [...shape.keys()].filter((i) => shape[i] && !stays(i));
  for (let idle = 0, side = 0; idle < 2; side = 1 - side) {
    const gone = left.filter((i) => {
      const at = inner(i);
      let near = 0;
      for (let k = 0; k < 8; k++) near += p[k] = on[at + ring[k]];
      if (near < 2 || near > 6) return false;
      let turns = 0;
      for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) & 7]) turns += 1;
      if (turns !== 1) return false;
      const [n, , e, , s, , w] = p;
      return side ? !(n && e && w) && !(n && s && w) : !(n && e && s) && !(e && s && w);
    });
    for (const i of gone) on[inner(i)] = shape[i] = 0;
    left = left.filter((i) => shape[i]);
    idle = gone.length ? 0 : idle + 1;
  }
  return left;
}
