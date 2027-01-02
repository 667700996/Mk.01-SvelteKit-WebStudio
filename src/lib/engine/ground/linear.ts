/** For a handful of unknowns: Gaussian elimination with pivoting. */

/** Solves a system for all the columns that follow after its own. Gives nothing where the largest number
 * left to divide by is no more than `least`. */
export function solved(rows: readonly (readonly number[])[], least = 0): number[][] | null {
  const n = rows.length;
  const m = rows.map((row) => [...row]);
  for (let c = 0; c < n; c++) {
    let pivot = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[pivot][c])) pivot = r;
    [m[c], m[pivot]] = [m[pivot], m[c]];
    if (!(Math.abs(m[c][c]) > least)) return null;
    for (let r = c + 1; r < n; r++) {
      const share = m[r][c] / m[c][c];
      for (let k = c; k < m[r].length; k++) m[r][k] -= share * m[c][k];
    }
  }
  const x: number[][] = [];
  for (let r = n - 1; r >= 0; r--)
    x[r] = m[r]
      .slice(n)
      .map(
        (v, j) =>
          (v - m[r].slice(r + 1, n).reduce((s, share, k) => s + share * x[r + 1 + k][j], 0)) /
          m[r][r],
      );
  return x;
}

/** The same for one column. What has no answer is no number. */
export const solve = (a: readonly (readonly number[])[], b: readonly number[]): number[] =>
  solved(a.map((row, i) => [...row, b[i]]))?.flat() ?? b.map(() => NaN);
