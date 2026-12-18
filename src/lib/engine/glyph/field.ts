/**
 * The particle field behind Glyph Suite. Runs unchanged in a Web Worker (on
 * an OffscreenCanvas) or on the main thread as a fallback: it only needs a
 * 2D context and a clock.
 *
 * Each particle is a damped spring toward its target glyph point, plus a
 * divergence-free turbulence — the curl of an analytic stream function, so
 * the flow swirls without bunching particles up or tearing holes — plus a
 * radial repulsion from the pointer. Integration is semi-implicit Euler.
 */
import { hilbertOrder } from "./hilbert";

export interface FieldParams {
  /** Spring stiffness, 1/s². */
  tension: number;
  /** Turbulence amplitude, px/s. */
  turbulence: number;
  /** Fraction of velocity kept per second. */
  damping: number;
}

export interface FieldColors {
  bg: string;
  ink: string;
  accent: string;
}

/** ψ(x, y, t): a sum of travelling sine products. Its curl is our velocity field. */
function curl(x: number, y: number, t: number, out: Float32Array) {
  const a = x * 0.011;
  const b = y * 0.013;
  const c = x * 0.023 + y * 0.017;
  // u = ∂ψ/∂y, v = −∂ψ/∂x for ψ = sin(a + t)·cos(b − 0.7t) + 0.5·sin(c + 1.3t)
  const sa = Math.sin(a + t);
  const ca = Math.cos(a + t);
  const sb = Math.sin(b - 0.7 * t);
  const cb = Math.cos(b - 0.7 * t);
  const cc = Math.cos(c + 1.3 * t);
  out[0] = -sa * sb * 0.013 + 0.5 * cc * 0.017;
  out[1] = -(ca * cb * 0.011 + 0.5 * cc * 0.023);
}

export class GlyphField {
  count: number;
  positions: Float32Array;
  velocities: Float32Array;
  targets: Float32Array;
  width = 1;
  height = 1;
  pointer = { x: -1e4, y: -1e4, active: false };
  #flow = new Float32Array(2);
  #time = 0;

  constructor(count: number) {
    this.count = count;
    this.positions = new Float32Array(count * 2);
    this.velocities = new Float32Array(count * 2);
    this.targets = new Float32Array(count * 2);
  }

  resize(width: number, height: number) {
    const sx = width / this.width;
    const sy = height / this.height;
    for (let i = 0; i < this.count; i++) {
      this.positions[i * 2] *= sx;
      this.positions[i * 2 + 1] *= sy;
    }
    this.width = width;
    this.height = height;
  }

  scatter(random: () => number) {
    for (let i = 0; i < this.count * 2; i += 2) {
      this.positions[i] = random() * this.width;
      this.positions[i + 1] = random() * this.height;
    }
  }

  /**
   * Retargets every particle onto `points` (flat x,y pairs). Both clouds are
   * ordered along a Hilbert curve and paired by rank, so neighbours stay
   * neighbours through the morph. With fewer points than particles, ranks
   * wrap, doubling up on the densest strokes.
   */
  setTargets(points: Float32Array) {
    const n = points.length >> 1;
    if (!n) return;
    const particles = hilbertOrder(this.positions, this.width, this.height);
    const destinations = hilbertOrder(points, this.width, this.height);
    for (let rank = 0; rank < this.count; rank++) {
      const p = particles[rank];
      const t = destinations[Math.floor((rank * n) / this.count)];
      this.targets[p * 2] = points[t * 2];
      this.targets[p * 2 + 1] = points[t * 2 + 1];
    }
  }

  /** Advances the simulation. Returns kinetic energy per particle, for sleep decisions. */
  step(dt: number, params: FieldParams, reduced: boolean): number {
    this.#time += dt;
    const { positions: pos, velocities: vel, targets } = this;
    const k = params.tension;
    const keep = Math.pow(params.damping, dt);
    const turbulence = reduced ? 0 : params.turbulence;
    const { x: px, y: py, active } = this.pointer;
    const radius = Math.min(this.width, this.height) * 0.16;
    const r2 = radius * radius;
    let energy = 0;

    for (let i = 0; i < this.count * 2; i += 2) {
      const x = pos[i];
      const y = pos[i + 1];
      let ax = (targets[i] - x) * k;
      let ay = (targets[i + 1] - y) * k;

      if (turbulence) {
        curl(x, y, this.#time * 0.6, this.#flow);
        ax += this.#flow[0] * turbulence * 24000;
        ay += this.#flow[1] * turbulence * 24000;
      }

      if (active) {
        const dx = x - px;
        const dy = y - py;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 1e-3) {
          const f = ((1 - d2 / r2) ** 2 * 9000) / Math.sqrt(d2);
          ax += dx * f;
          ay += dy * f;
        }
      }

      // Semi-implicit Euler: velocity first, then position with the new velocity.
      const vx = (vel[i] + ax * dt) * keep;
      const vy = (vel[i + 1] + ay * dt) * keep;
      vel[i] = vx;
      vel[i + 1] = vy;
      pos[i] = x + vx * dt;
      pos[i + 1] = y + vy * dt;
      energy += vx * vx + vy * vy;
    }
    return energy / this.count;
  }

  /**
   * Draws in two batched passes: resting particles in ink, moving ones in the
   * accent. Squares, not arcs — fillRect is the fastest primitive in Canvas 2D.
   */
  draw(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    colors: FieldColors,
    size: number,
  ) {
    ctx.fillStyle = colors.bg;
    ctx.fillRect(0, 0, this.width, this.height);
    const { positions: pos, velocities: vel } = this;
    const half = size / 2;
    for (const pass of [0, 1]) {
      ctx.fillStyle = pass === 0 ? colors.ink : colors.accent;
      for (let i = 0; i < this.count * 2; i += 2) {
        const fast = vel[i] * vel[i] + vel[i + 1] * vel[i + 1] > 900;
        if (fast !== (pass === 1)) continue;
        ctx.fillRect(pos[i] - half, pos[i + 1] - half, size, size);
      }
    }
  }
}

/**
 * Samples the interior of rendered text as points. Stratified: one jittered
 * sample per grid cell that falls inside the glyphs, with the grid pitch
 * chosen so the sample count lands near `budget`.
 */
export function sampleText(
  text: string,
  width: number,
  height: number,
  {
    font,
    weight,
    budget,
    random,
  }: { font: string; weight: number; budget: number; random: () => number },
): Float32Array {
  const canvas = document.createElement("canvas");
  const scale = 0.5; // sample at half resolution: plenty for a 1.5 px particle
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;

  let size = canvas.height * 0.62;
  ctx.font = `${weight} ${size}px ${font}`;
  const measured = ctx.measureText(text).width;
  if (measured > canvas.width * 0.88) size *= (canvas.width * 0.88) / measured;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + size * 0.04);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let inside = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 127) inside++;
  if (!inside) return new Float32Array(0);

  // Pitch so that (inside area / pitch²) ≈ budget.
  const pitch = Math.max(1, Math.sqrt(inside / budget));
  const points: number[] = [];
  for (let gy = 0; gy < canvas.height; gy += pitch) {
    for (let gx = 0; gx < canvas.width; gx += pitch) {
      const x = gx + random() * pitch;
      const y = gy + random() * pitch;
      const ix = Math.min(canvas.width - 1, Math.floor(x));
      const iy = Math.min(canvas.height - 1, Math.floor(y));
      if (data[(iy * canvas.width + ix) * 4 + 3] > 127) points.push(x / scale, y / scale);
    }
  }
  return new Float32Array(points);
}
