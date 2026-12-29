/**
 * The inverse solver again, on the CPU, in float64, written for clarity and
 * for doubt: the page never loads it. Its gradient is checked against finite
 * differences to nine digits, and the GPU's gradient is checked against it.
 *
 * One step of the flow, with a force f and a state (u, ρ):
 *
 *   w  = Tᵀ V P (T u + S f)     transform, push, project, damp, transform back
 *   u′ = A(w) w                 carry the velocity along itself
 *   ρ′ = A(w) ρ                 carry the ink
 *
 * A(w) reads each cell from where the flow came from, by bilinear weights. It
 * is linear in what it carries and differentiable in w, so the chain rule run
 * backwards over the tape gives dJ/df for every step at once:
 *
 *   λw  = A(w)ᵀ λu′ − Σ_c (∇c at the source) λc′       c over u, v, ρ
 *   λρ  = A(w)ᵀ λρ′
 *   λu  = Tᵀ V P T λw           a projection is its own transpose
 *   ∂J/∂f = S V P T λw          and the gradient falls out half way
 *
 * Bilinear reads do not conserve ink, so J also holds every frame's total to
 * the word's, which adds one constant, drift · (Σρ − Σρ*) / cells, to each λρ.
 */
import {
  bandwidth,
  createBasis,
  lossWeight,
  reach,
  wave,
  type Basis,
  type InverseParams,
} from "./spectral";

export interface Problem {
  width: number;
  height: number;
  /** Ink at the first frame and at the last, row-major, 0…1. */
  ink: ArrayLike<number>;
  target: ArrayLike<number>;
}

/** Velocity (u, v) and ink, three planes of width × height. */
export type Field = [Float64Array, Float64Array, Float64Array];

export const createField = (size: number): Field => [
  new Float64Array(size),
  new Float64Array(size),
  new Float64Array(size),
];

export class Reference {
  readonly #x: Basis;
  readonly #y: Basis;
  readonly size: number;

  constructor(
    readonly width: number,
    readonly height: number,
    readonly params: InverseParams,
  ) {
    this.#x = createBasis(width);
    this.#y = createBasis(height);
    this.size = width * height;
  }

  /** T (or Tᵀ): each plane in its own basis — u sine across, v sine up, ink all cosines. */
  transform(field: Field, inverse = false): Field {
    const { width: W, height: H, size } = this;
    const [bx, by] = [this.#x, this.#y];
    return field.map((plane, c) => {
      const across = c === 0 ? bx.sin : bx.cos;
      const up = c === 1 ? by.sin : by.cos;
      const half = new Float64Array(size);
      const out = new Float64Array(size);
      for (let y = 0; y < H; y++)
        for (let a = 0; a < W; a++) {
          let sum = 0;
          for (let b = 0; b < W; b++)
            sum += plane[y * W + b] * (inverse ? across[b * W + a] : across[a * W + b]);
          half[y * W + a] = sum;
        }
      for (let a = 0; a < H; a++)
        for (let b = 0; b < H; b++) {
          const weight = inverse ? up[b * H + a] : up[a * H + b];
          for (let x = 0; x < W; x++) out[a * W + x] += half[b * W + x] * weight;
        }
      return out;
    }) as Field;
  }

  /** V P (û + S f), per mode; the ink passes through. `force` is in the spectral basis. */
  filter(hat: Field, k: number, force: Float64Array | null): Field {
    const { width: W, height: H } = this;
    const out = createField(this.size);
    const sigma = reach(this.params, k);
    out[2].set(hat[2]);
    // Modes past the band stay zero, for the velocity and for the forces alike.
    for (let y = 0; y < bandwidth(this.params, H); y++)
      for (let x = 0; x < bandwidth(this.params, W); x++) {
        const i = y * W + x;
        const [qx, qy] = [wave(x, W), wave(y, H)];
        const q2 = qx * qx + qy * qy;
        const smooth = Math.exp(-0.5 * sigma * sigma * q2);
        let u = x === 0 ? 0 : hat[0][i] + (force ? force[2 * i] * smooth : 0);
        let v = y === 0 ? 0 : hat[1][i] + (force ? force[2 * i + 1] * smooth : 0);
        const along = q2 > 0 ? (qx * u + qy * v) / q2 : 0;
        const damp = Math.exp(-this.params.viscosity * q2);
        u = (u - qx * along) * damp;
        v = (v - qy * along) * damp;
        out[0][i] = u;
        out[1][i] = v;
      }
    return out;
  }

  /** Where cell i's contents come from: the four cells around the source and their weights. */
  #source(flow: Field, i: number) {
    const { width: W, height: H } = this;
    const px = (i % W) - flow[0][i];
    const py = Math.floor(i / W) - flow[1][i];
    const x = Math.min(W - 1, Math.max(0, px));
    const y = Math.min(H - 1, Math.max(0, py));
    const x0 = Math.min(W - 2, Math.floor(x));
    const y0 = Math.min(H - 2, Math.floor(y));
    return { base: y0 * W + x0, a: x - x0, b: y - y0, freeX: x === px, freeY: y === py };
  }

  /** A(flow) q. */
  gather(q: Float64Array, flow: Field): Float64Array {
    const { width: W, size } = this;
    const out = new Float64Array(size);
    for (let i = 0; i < size; i++) {
      const { base, a, b } = this.#source(flow, i);
      out[i] =
        (1 - b) * ((1 - a) * q[base] + a * q[base + 1]) +
        b * ((1 - a) * q[base + W] + a * q[base + W + 1]);
    }
    return out;
  }

  /** A(flow)ᵀ λ: every cell hands its share back to the four it read. */
  scatter(lambda: Float64Array, flow: Field): Float64Array {
    const { width: W, size } = this;
    const out = new Float64Array(size);
    for (let i = 0; i < size; i++) {
      const { base, a, b } = this.#source(flow, i);
      out[base] += (1 - a) * (1 - b) * lambda[i];
      out[base + 1] += a * (1 - b) * lambda[i];
      out[base + W] += (1 - a) * b * lambda[i];
      out[base + W + 1] += a * b * lambda[i];
    }
    return out;
  }

  /** Runs the flow. Returns the projected flow of every step (the tape) and the last ink. */
  forward(ink: ArrayLike<number>, forces: Float64Array[]) {
    let state = createField(this.size);
    state[2].set(ink);
    const tape: Field[] = [];
    forces.forEach((force, k) => {
      const flow = this.transform(this.filter(this.transform(state), k, force), true);
      flow[2] = state[2];
      tape.push(flow);
      state = flow.map((plane) => this.gather(plane, flow)) as Field;
    });
    return { tape, ink: state[2] };
  }

  /** Ink in a frame beyond what the word needs. */
  #surplus(ink: ArrayLike<number>, target: ArrayLike<number>) {
    let sum = 0;
    for (let i = 0; i < this.size; i++) sum += ink[i] - target[i];
    return sum;
  }

  /** J = ½ Σ weight(q) |ê|² + ½ drift Σ_k (Σρ_k − Σρ*)² / cells, and its slope in the last ink. */
  loss({ tape, ink }: { tape: Field[]; ink: Float64Array }, target: ArrayLike<number>) {
    const { width: W, height: H } = this;
    const error = createField(this.size);
    for (let i = 0; i < this.size; i++) error[2][i] = ink[i] - target[i];
    const hat = this.transform(error);
    let value = tape.reduce(
      (sum, flow) =>
        sum + (0.5 * this.params.drift * this.#surplus(flow[2], target) ** 2) / this.size,
      0,
    );
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const weight = lossWeight(wave(x, W) ** 2 + wave(y, H) ** 2);
        value += 0.5 * weight * hat[2][i] ** 2;
        hat[2][i] *= weight;
      }
    return { value, slope: this.transform(hat, true)[2] };
  }

  /** J and its gradient with respect to every force of every step: one run forward, one back. */
  gradient({ ink, target }: Problem, forces: Float64Array[]) {
    const { width: W, height: H, size } = this;
    const run = this.forward(ink, forces);
    const { value, slope } = this.loss(run, target);
    const gradient = forces.map(() => new Float64Array(2 * size));
    let lambda = createField(size);
    lambda[2] = slope;

    for (let k = forces.length - 1; k >= 0; k--) {
      const flow = run.tape[k];
      const pulled = lambda.map((plane) => this.scatter(plane, flow)) as Field;
      const excess = (this.params.drift * this.#surplus(flow[2], target)) / size;
      for (let i = 0; i < size; i++) pulled[2][i] += excess;
      for (let i = 0; i < size; i++) {
        const { base, a, b, freeX, freeY } = this.#source(flow, i);
        for (let c = 0; c < 3; c++) {
          const q = flow[c];
          const [q00, q10, q01, q11] = [q[base], q[base + 1], q[base + W], q[base + W + 1]];
          if (freeX) pulled[0][i] -= ((1 - b) * (q10 - q00) + b * (q11 - q01)) * lambda[c][i];
          if (freeY) pulled[1][i] -= ((1 - a) * (q01 - q00) + a * (q11 - q10)) * lambda[c][i];
        }
      }
      const hat = this.filter(this.transform(pulled), k, null);
      const sigma = reach(this.params, k);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const smooth = Math.exp(-0.5 * sigma ** 2 * (wave(x, W) ** 2 + wave(y, H) ** 2));
          gradient[k][2 * i] = hat[0][i] * smooth;
          gradient[k][2 * i + 1] = hat[1][i] * smooth;
        }
      lambda = this.transform(hat, true);
    }
    return { value, gradient, ink: run.ink };
  }
}
