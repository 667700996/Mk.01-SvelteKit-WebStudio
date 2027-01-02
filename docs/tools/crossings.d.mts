/** How far a surface goes through itself. Points are x, y, z; triangles three of them and their panel. */
export function crossings(
  points: readonly (readonly number[])[],
  triangles: readonly (readonly number[])[],
  least?: number,
): number;
export function inItself(
  sheet: { points: readonly unknown[]; faces: readonly (readonly number[])[] },
  facetOf: ArrayLike<number>,
  motion: { frames: Float32Array; count: number },
): number[];
