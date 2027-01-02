/**
 * The coarsest plate, solved outright: its table is taken apart once (Cholesky), and then every
 * load takes one way down and one up.
 */
import { PULLS, spot, type Grid } from "./grid";

/** No root is taken of less than this: rounding can bring a plate that hangs by a thread below nought. */
const LEAST = 1e-14;

export function createOutright(grid: Grid) {
  const { nx, ny } = grid;
  const wide = nx + 1;
  const few = 2 * wide * (ny + 1);
  const root = new Float64Array(few * few);
  const line = new Float64Array(few);
  /** Where the moves of the grid are that go by these numbers in the table. */
  const places = Int32Array.from({ length: few }, (_, i) => {
    const node = i >> 1;
    return 2 * spot(grid, node % wide, Math.floor(node / wide)) + (i & 1);
  });

  /** The pulls of every corner, as a row of a full table. */
  const spread = () => {
    root.fill(0);
    for (let y = 0; y <= ny; y++)
      for (let x = 0; x <= nx; x++)
        for (let q = 0; q < 9; q++) {
          const [tx, ty] = [x + (q % 3) - 1, y + Math.floor(q / 3) - 1];
          if (tx < 0 || ty < 0 || tx > nx || ty > ny) continue;
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < 2; j++)
              root[(2 * (y * wide + x) + i) * few + 2 * (ty * wide + tx) + j] =
                grid.pull[PULLS * spot(grid, x, y) + 4 * q + 2 * i + j];
        }
  };

  return {
    /** Call it whenever the pulls have changed. */
    factor() {
      spread();
      for (let j = 0; j < few; j++) {
        let d = root[j * few + j];
        for (let k = 0; k < j; k++) d -= root[j * few + k] ** 2;
        const pivot = Math.sqrt(Math.max(d, LEAST));
        root[j * few + j] = pivot;
        for (let i = j + 1; i < few; i++) {
          let s = root[i * few + j];
          for (let k = 0; k < j; k++) s -= root[i * few + k] * root[j * few + k];
          root[i * few + j] = s / pivot;
        }
      }
    },
    /** Moves the grid to where its load wants it. */
    solve() {
      for (let i = 0; i < few; i++) {
        let s = grid.f[places[i]];
        for (let k = 0; k < i; k++) s -= root[i * few + k] * line[k];
        line[i] = s / root[i * few + i];
      }
      for (let i = few - 1; i >= 0; i--) {
        let s = line[i];
        for (let k = i + 1; k < few; k++) s -= root[k * few + i] * line[k];
        line[i] = s / root[i * few + i];
        grid.x[places[i]] = line[i];
      }
    },
  };
}
