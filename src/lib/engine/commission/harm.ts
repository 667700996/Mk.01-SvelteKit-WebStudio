/**
 * What a cause can take. Each kind is damaged the way such a thing gets damaged, in eight degrees, and
 * then it happens again. Some causes hardly mind. The marbles do not forgive anything.
 */
import { RADIUS } from "../gas/gas";
import { mulberry32 } from "../random";
import type { Causes, Kind } from "./kinds";

interface Harm<Cause> {
  degrees: readonly number[];
  say(degree: number): string;
  to(cause: Cause, degree: number, random: () => number): Cause;
}

const plural = (n: number, one: string) => `${n.toLocaleString("en")} ${one}${n === 1 ? "" : "s"}`;
/** Between −1 and 1. */
const either = (random: () => number) => 2 * random() - 1;
const micrometres = (v: number) => `${v.toLocaleString("en")} µm`;

const glass: Harm<Causes["glass"]> = {
  degrees: [0.1, 0.3, 1, 3, 10, 30, 100, 300],
  say: (d) => `Every point of the glass is up to ${micrometres(d)} too high or too low`,
  to: (cause, d, random) => ({
    ...cause,
    relief: cause.relief.map((z) => z + (d / 1000) * either(random)),
  }),
};

const sound: Harm<Causes["sound"]> = {
  degrees: [-40, -30, -20, -10, 0, 10, 20, 30],
  say: (d) =>
    d
      ? `Noise, ${Math.abs(d)} dB ${d < 0 ? "below" : "above"} the sound`
      : "Noise, as loud as the sound",
  to(samples, d, random) {
    const loud = Math.sqrt(samples.reduce((sum, v) => sum + v * v, 0) / samples.length);
    // Even noise between −1 and 1 has a third of the power that its ends have.
    const level = loud * Math.sqrt(3) * 10 ** (d / 20);
    return samples.map((v) => v + level * either(random));
  },
};

/** Waves around a rim that are bent into it. */
const WAVES = [2, 3, 5, 8, 13];
const machine: Harm<Causes["machine"]> = {
  degrees: [3, 10, 30, 100, 300, 1000, 3000, 10_000],
  say: (d) => `The rims of the cams are bent, by up to ${micrometres(d)}`,
  to(cause, d, random) {
    const bent = cause.works.cams.map((cam) => {
      const turns = WAVES.map(() => 2 * Math.PI * random());
      const off = (i: number) =>
        WAVES.reduce(
          (sum, n, k) => sum + Math.sin((2 * Math.PI * n * i) / cam.length + turns[k]),
          0,
        );
      return cam.map((r, i) => Math.max(1, r + ((d / 1000) * off(i)) / WAVES.length));
    });
    return {
      ...cause,
      works: { ...cause.works, cams: bent as Causes["machine"]["works"]["cams"] },
    };
  },
};

const marbles: Harm<Causes["marbles"]> = {
  degrees: [1, 10, 100, 1000, 1e4, 1e5, 1e6, 1e7],
  say: (d) =>
    d < RADIUS
      ? `One marble lies ${d.toLocaleString("en")} of ${RADIUS.toLocaleString("en")} parts of its radius to the side`
      : `One marble lies ${(d / RADIUS).toFixed(1)} times its radius to the side`,
  to({ now, before }, d, random) {
    const which = 2 * Math.floor(random() * (now.length / 2));
    const aside = (row: Int32Array) => row.map((v, i) => (i === which ? v + d : v));
    return { now: aside(now), before: aside(before) };
  },
};

const life: Harm<Causes["life"]> = {
  degrees: [1, 2, 4, 8, 16, 32, 64, 128],
  say: (d) => `${plural(d, "cell")} the other way round`,
  to(cause, d, random) {
    const cells = cause.before.cells.slice();
    for (let k = 0; k < d; k++) cells[Math.floor(random() * cells.length)] ^= 1;
    return { ...cause, before: { ...cause.before, cells } };
  },
};

const solid: Harm<Causes["solid"]> = {
  degrees: [3, 10, 30, 100, 300, 1000, 3000, 10_000],
  say: (d) => `${plural(d, "splinter")} broken off, each five cells across`,
  to(cause, d, random) {
    const { side, height } = cause;
    const solid = cause.solid.slice();
    const there = [...solid.keys()].filter((i) => solid[i]);
    for (let k = 0; k < d && there.length; k++) {
      const at = there[Math.floor(random() * there.length)];
      const [x, y] = [at % side, Math.floor(at / side) % side];
      const z = Math.floor(at / side ** 2);
      for (let w = Math.max(0, z - 2); w <= Math.min(height - 1, z + 2); w++)
        for (let v = Math.max(0, y - 2); v <= Math.min(side - 1, y + 2); v++)
          for (let u = Math.max(0, x - 2); u <= Math.min(side - 1, x + 2); u++)
            solid[(w * side + v) * side + u] = 0;
    }
    return { ...cause, solid };
  },
};

export const harms: { [K in Kind]: Harm<Causes[K]> } = {
  machine,
  marbles,
  sound,
  glass,
  life,
  solid,
};
export const DEGREES = 8;

/** The same damage every time, for the same degree and the same seed. */
export function harmed<K extends Kind>(
  kind: K,
  cause: Causes[K],
  degree: number,
  seed = degree + 1,
): Causes[K] {
  const { degrees, to } = harms[kind];
  return to(cause, degrees[degree], mulberry32(seed));
}
