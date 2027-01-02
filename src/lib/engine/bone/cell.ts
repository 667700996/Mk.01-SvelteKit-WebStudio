/** A square cell of a plate, and what it costs to move its corners: bilinear, in plane stress. */
export const POISSON = 1 / 3;

/** Corners of a cell in order: (0,0), (1,0), (1,1), (0,1). */
export const CORNERS = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const;

/** Strain (xx, yy, xy) at a point of the unit cell, for each of the eight corner moves. */
function strainAt(x: number, y: number) {
  const b = [new Float64Array(8), new Float64Array(8), new Float64Array(8)];
  CORNERS.forEach(([cx, cy], i) => {
    const dx = (cx ? 1 : -1) * (cy ? y : 1 - y);
    const dy = (cy ? 1 : -1) * (cx ? x : 1 - x);
    b[0][2 * i] = dx;
    b[1][2 * i + 1] = dy;
    b[2][2 * i] = dy;
    b[2][2 * i + 1] = dx;
  });
  return b;
}

/** Energy of a cell of stiffness 1 as an 8 × 8 form, from its strain at one point. */
export function energyAt(x: number, y: number) {
  const [xx, yy, xy] = strainAt(x, y);
  const scale = 1 / (1 - POISSON ** 2);
  const k = new Float64Array(64);
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++)
      k[8 * i + j] =
        scale *
        (xx[i] * xx[j] +
          yy[i] * yy[j] +
          POISSON * (xx[i] * yy[j] + yy[i] * xx[j]) +
          ((1 - POISSON) / 2) * xy[i] * xy[j]);
  return k;
}

/** The stiffness of one solid cell: its energy over the four Gauss points, which is exact here. */
export const CELL = (() => {
  const k = new Float64Array(64);
  const g = 0.5 / Math.sqrt(3);
  for (const x of [0.5 - g, 0.5 + g])
    for (const y of [0.5 - g, 0.5 + g]) energyAt(x, y).forEach((v, i) => (k[i] += v / 4));
  return k;
})();
