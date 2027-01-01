/** Complex numbers as pairs, for sums that are done once. What is done a million times is written out. */
export type Complex = readonly [re: number, im: number];

export const add = ([a, b]: Complex, [c, d]: Complex): Complex => [a + c, b + d];
export const sub = ([a, b]: Complex, [c, d]: Complex): Complex => [a - c, b - d];
export const mul = ([a, b]: Complex, [c, d]: Complex): Complex => [a * c - b * d, a * d + b * c];
export const conj = ([a, b]: Complex): Complex => [a, -b];
export const scale = ([a, b]: Complex, by: number): Complex => [a * by, b * by];
const size = ([a, b]: Complex) => Math.hypot(a, b);

export function div([a, b]: Complex, [c, d]: Complex): Complex {
  const square = c * c + d * d;
  return [(a * c + b * d) / square, (b * c - a * d) / square];
}

/** The root with an angle between minus and plus a quarter turn. */
export function root(z: Complex): Complex {
  const [far, half] = [Math.sqrt(size(z)), Math.atan2(z[1], z[0]) / 2];
  return [far * Math.cos(half), far * Math.sin(half)];
}

/** The number on the unit circle at this angle. */
export const turn = (angle: number): Complex => [Math.cos(angle), Math.sin(angle)];
