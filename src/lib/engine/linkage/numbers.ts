/** How an answer is written down. */
import type { Complex } from "../ground/complex";

/** x X a A y Y b B: eight complex numbers, re and im by turns. */
export const UNKNOWNS = 8;
/** Numbers that one answer takes up. */
export const WIDE = 2 * UNKNOWNS;
export const numberAt = (z: ArrayLike<number>, i: number): Complex => [z[2 * i], z[2 * i + 1]];
