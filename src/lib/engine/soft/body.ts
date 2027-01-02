/**
 * A letter of rubber: its pieces, the corners that they share, and what holds it. Only the front
 * half is there, as the back is its mirror: its middle may move in its own plane and not out of it.
 * Whether it would rather lean is a question of its own.
 */
import { factorised, HELD, type Plan, planned } from "../ground/fronts";
import type { Mesh } from "../ground/mesh";
import {
  CORNERS,
  forceOf,
  makingOf,
  pressureOf,
  type Pull,
  stiffnessOf,
  type Stuff,
  WIDE,
} from "./rubber";

export interface Body {
  mesh: Mesh;
  /** How many points a floor has, and how many floors there are. */
  flat: number;
  floors: number;
  /** Where every corner is to be: x, y, z after one another, floor after floor. */
  wish: Float64Array;
  pieces: Int32Array[];
  /** The number of every coordinate among the unknowns, or none if it is held. */
  unknown: Int32Array;
  unknowns: number;
  plan: Plan;
}

/** Numbers the coordinates that are free, and plans how they are solved for. */
function freed(pieces: readonly Int32Array[], count: number, free: (at: number) => boolean) {
  const unknown = new Int32Array(count).fill(HELD);
  let unknowns = 0;
  for (let at = 0; at < count; at++) if (free(at)) unknown[at] = unknowns++;
  const patches = pieces.map((corners) =>
    Int32Array.from({ length: WIDE }, (_, i) => unknown[3 * corners[Math.floor(i / 3)] + (i % 3)]),
  );
  return { unknown, unknowns, plan: planned(unknowns, patches) };
}

/** `thick`: how thick the letter is, front to back. `held`: whether a place is in the clamp. */
export function bodyOf(
  mesh: Mesh,
  thick: number,
  held: (x: number, y: number) => boolean,
  layers = 1,
): Body {
  const flat = mesh.points.length;
  const floors = 2 * layers + 1;
  const wish = new Float64Array(3 * flat * floors);
  for (let k = 0; k < floors; k++)
    mesh.points.forEach(([x, y], p) =>
      wish.set([x, y, ((thick / 2) * k) / (floors - 1)], 3 * (k * flat + p)),
    );
  const pieces: Int32Array[] = [];
  for (let k = 0; k < layers; k++)
    for (const triangle of mesh.triangles)
      pieces.push(
        Int32Array.from([0, 1, 2].flatMap((up) => triangle.map((p) => (2 * k + up) * flat + p))),
      );
  const inClamp = mesh.points.map(([x, y]) => held(x, y));
  const free = (at: number) =>
    !inClamp[Math.floor(at / 3) % flat] && (at >= 3 * flat || at % 3 !== 2);
  return { mesh, flat, floors, wish, pieces, ...freed(pieces, wish.length, free) };
}

/** The same letter, asked about all that the other one cannot do: to lean out of its plane, to turn
 * about what hangs, to fold forwards. Then the back does the opposite of the front, and the middle
 * moves straight to the front. Whatever a letter does is some of the one and some of the other. */
export function leaning(body: Body): Body {
  const { pieces, flat, floors, unknown, wish } = body;
  const top = 3 * (floors - 1) * flat;
  const free = (at: number) =>
    unknown[top + (at % (3 * flat))] !== HELD && (at >= 3 * flat || at % 3 === 2);
  return { ...body, ...freed(pieces, wish.length, free) };
}

const X = new Float64Array(WIDE);
const x = new Float64Array(WIDE);
const some = new Float64Array(WIDE);

/** The numbers of one piece, from those of the letter. */
export function fetched(corners: Int32Array, from: Float64Array, into: Float64Array) {
  for (let a = 0; a < CORNERS; a++)
    for (let i = 0; i < 3; i++) into[3 * a + i] = from[3 * corners[a] + i];
}

/** What it takes at every corner to hold a letter that was made as `made` where it is `now`, into
 * `force`, for all corners, not only those that are free. Gives the energy in it. */
export function pulls(
  { pieces }: Body,
  made: Float64Array,
  now: Float64Array,
  stuff: Stuff,
  pull: Pull,
  force: Float64Array,
): number {
  let energy = 0;
  force.fill(0);
  for (const corners of pieces) {
    fetched(corners, made, X);
    fetched(corners, now, x);
    energy += forceOf(X, x, stuff, pull, some);
    if (energy === Infinity) return energy;
    for (let a = 0; a < CORNERS; a++)
      for (let i = 0; i < 3; i++) force[3 * corners[a] + i] += some[3 * a + i];
  }
  return energy;
}

/** The forces at the free corners alone. */
export function gathered({ unknown, unknowns }: Body, force: Float64Array): Float64Array {
  const own = new Float64Array(unknowns);
  unknown.forEach((to, from) => to !== HELD && (own[to] = force[from]));
  return own;
}

export function shifted({ unknown }: Body, from: Float64Array, by: Float64Array, share = 1) {
  return from.map((value, i) => (unknown[i] === HELD ? value : value + share * by[unknown[i]]));
}

/** The pressure in every piece, in its parts, once its corners have moved on by `by`. */
export function pressures(
  { pieces }: Body,
  made: Float64Array,
  now: Float64Array,
  stuff: Stuff,
  by: Float64Array | null = null,
) {
  return pieces.map((corners) => {
    fetched(corners, made, X);
    fetched(corners, now, x);
    if (by) fetched(corners, by, some);
    return pressureOf(X, x, stuff, by && some);
  });
}

/** How the letter as a whole gives way, ready to be asked. */
export const giving = (
  body: Body,
  made: Float64Array,
  now: Float64Array,
  stuff: Stuff,
  pressure: readonly Float64Array[],
) =>
  factorised(
    body.plan,
    (k, into) => {
      fetched(body.pieces[k], made, X);
      fetched(body.pieces[k], now, x);
      stiffnessOf(X, x, stuff, pressure[k], into);
    },
    true,
  );

/** What another making of the letter would change, ready to be asked. */
export const making = (
  body: Body,
  made: Float64Array,
  now: Float64Array,
  stuff: Stuff,
  pull: Pull,
) =>
  factorised(
    body.plan,
    (k, into) => {
      fetched(body.pieces[k], made, X);
      fetched(body.pieces[k], now, x);
      makingOf(X, x, stuff, pull, into);
    },
    false,
  );
