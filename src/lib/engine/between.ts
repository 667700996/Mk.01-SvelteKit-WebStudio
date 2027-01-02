/** A field read between its points, and held at its rim. */
export function between(field: ArrayLike<number>, width: number, height: number) {
  return (x: number, y: number) => {
    const u = Math.min(width - 1.001, Math.max(0, x));
    const v = Math.min(height - 1.001, Math.max(0, y));
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [a, b] = [u - i, v - j];
    const at = j * width + i;
    const top = field[at] * (1 - a) + field[at + 1] * a;
    const bottom = field[at + width] * (1 - a) + field[at + width + 1] * a;
    return top * (1 - b) + bottom * b;
  };
}
