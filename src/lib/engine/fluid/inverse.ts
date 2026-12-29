/**
 * The fluid's inverse problem: given a word, find the forces that make ink flow into it.
 *
 * Every attempt is one flow from the first frame to the last, one comparison
 * with the word, and one pass in reverse that carries the blame back: the
 * discrete adjoint of the solver, derived by hand (reference.ts has the
 * algebra) and exact but for the rounding of the GPU's floats. One reverse run
 * gives the derivative for every force of every step together, a hundred
 * thousand of them and more, for little more than the price of the run itself.
 *
 *   attempt   for each step    gather · project · synthesise
 *             compare          ink − word, weighted per mode
 *             for each step    pull · gather · project · synthesise   (last step first)
 *             learn            momentum, one step size per solver step
 *
 * Two facts make it fit in fragment shaders. A projection is its own
 * transpose, so the same passes serve both directions. And the transpose of a
 * bilinear read is a bilinear write, which a fragment shader cannot do, but a
 * two-pixel point sprite with additive blending can.
 */
import {
  createPass,
  createProgram,
  createSwap,
  createTarget,
  formats,
  GLUnsupportedError,
  type GLContext,
  type Pass,
  type Region,
  type Target,
  type TargetFormat,
} from "../gl";
import * as shaders from "./inverse-shaders";
import {
  bandwidth,
  createBasis,
  LOSS_SCALES,
  schedule,
  TOTAL_WEIGHT,
  type InverseParams,
} from "./spectral";

export interface Fit {
  /** Attempts made when this was measured. */
  attempt: number;
  /** Pearson correlation between the ink and the word. */
  correlation: number;
  /** Ink in the last frame over the ink the word needs. */
  ink: number;
}

/**
 * The same directional derivative, from the adjoint and from running the fluid
 * again. It would show most mistakes, not all: the float64 gradient in
 * reference.ts, compared number by number, is the proof.
 */
export interface GradientCheck {
  adjoint: number;
  measured: number;
}

export interface InverseSolver {
  readonly width: number;
  readonly height: number;
  /**
   * Numbers the solver chooses: two for every mode of the flow, at every step.
   * Projection keeps one combination of each two, so about half are independent.
   */
  readonly unknowns: number;
  readonly attempts: number;
  /** The first frame: r, g = velocity in cells per step, b = ink. Draw into it, then `pose`. */
  readonly start: Target;
  /** The ink at the end of the latest attempt, in b. */
  readonly draft: Target;
  /** Sets the word (coverage 0…1, row 0 at the bottom) and forgets every force. */
  pose(word: Float32Array): void;
  /** Runs up to `units` solver steps of the attempt in hand. True when that finished it. */
  work(units: number): boolean;
  /** Fixes the forces found so far as the ones `flow` plays. */
  take(): void;
  /** The flow at step k of the take. Past the last force, the fluid runs on alone. */
  flow(k: number): Target;
  /** The force of step k of the take, in cells per step²: r, g. Drawn anew for every call. */
  push(k: number): Target;
  /** Moves the first frame itself on by one step, with a push from the visitor. */
  stir(x: number, y: number, dx: number, dy: number): Target;
  /** How well ink fits the word, `draft` unless told. Resolves a few frames later, without a stall. */
  fit(ink?: Target): Promise<Fit>;
  /**
   * Checks the adjoint against finite differences, on this GPU, in float32.
   * Rejects if the word changes, or the solver is released, before it is done.
   */
  check(seed: number): Promise<GradientCheck>;
  /** Reads an atlas back, for the scripts that compare it with the reference. */
  read(what: "force" | "gradient"): Float32Array;
  /** Resolves once the GPU has finished everything submitted so far. */
  settled(): Promise<void>;
  release(): void;
}

const MOMENTUM = 0.9;
const SCALE = 0.99;
/** Step sizes the gradient check tries, each half the last. Two runs of the fluid each. */
const HALVINGS = 5;
/** Words that cover less of the box than this learn more slowly. */
const LIGHT = 0.04;

/** The shader programs of a solver. They know no grid, so solvers of any size can share them. */
export const createInversePrograms = (ctx: GLContext) => ({
  gather: createPass(ctx, shaders.GATHER),
  kernel: createPass(ctx, shaders.KERNEL),
  project: createPass(ctx, shaders.PROJECT),
  synthesise: createPass(ctx, shaders.SYNTHESISE),
  advect: createPass(ctx, shaders.ADVECT),
  pull: createPass(ctx, shaders.PULL),
  compare: createPass(ctx, shaders.COMPARE),
  cosineX: createPass(ctx, shaders.cosine("x")),
  cosineY: createPass(ctx, shaders.cosine("y")),
  unfold: createPass(ctx, shaders.UNFOLD),
  fold: createPass(ctx, shaders.FOLD),
  momentum: createPass(ctx, shaders.MOMENTUM),
  learn: createPass(ctx, shaders.LEARN),
  sumGradient: createPass(ctx, shaders.SUM_GRADIENT),
  sumFit: createPass(ctx, shaders.SUM_FIT),
  sumColumn: createPass(ctx, shaders.SUM_COLUMN),
  stir: createPass(ctx, shaders.STIR),
  scatter: createProgram(ctx, shaders.SCATTER_VERTEX, shaders.SCATTER),
  // Only the gradient check needs these, so only it pays for compiling them.
  checking: null as Record<"nudge" | "sumAlong" | "sumLoss", Pass> | null,
});

export function createInverseSolver(
  ctx: GLContext,
  /** Cells across and up. Both even. */
  width: number,
  height: number,
  params: InverseParams,
  passes = createInversePrograms(ctx),
): InverseSolver {
  const { gl } = ctx;
  if (!ctx.fullFloat) {
    throw new GLUnsupportedError("This GPU cannot render to 32-bit floating-point textures.");
  }
  const exact: TargetFormat = { ...formats(gl).rgba32f, filter: gl.NEAREST };
  // Sums of blame need blending into floats; where 32-bit blending is missing, 16 bits do.
  const blended: TargetFormat = gl.getExtension("EXT_float_blend")
    ? exact
    : { ...formats(gl).rgba16f, filter: gl.NEAREST };

  const { scatter } = passes;
  const noAttributes = gl.createVertexArray()!;
  const releaseArray = ctx.track(() => gl.deleteVertexArray(noAttributes));

  const { steps } = params;
  const grid = [width, height];
  const band = [bandwidth(params, width), bandwidth(params, height)] as const;
  const widest = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const columns = Math.min(steps, Math.floor(widest / band[0]));
  const rows = Math.ceil(steps / columns);
  /** Every step's modes, across and up, side by side. */
  const atlas = [columns * band[0], rows * band[1]] as const;
  /** Every step's modes across, at every height: half way through the transform. */
  const halfAtlas = [columns * band[0], rows * height] as const;
  const tile = (k: number): Region => [
    (k % columns) * band[0],
    Math.floor(k / columns) * height,
    band[0],
    height,
  ];
  const layout = {
    uGrid: grid,
    uPlan: [...band, columns, steps],
    uReaches: [params.coarse, params.fine],
  };
  const scales = [...LOSS_SCALES, TOTAL_WEIGHT];

  // Memory -------------------------------------------------------------------

  const owned: { release(): void }[] = [];
  const own = <R extends { release(): void }>(resource: R) => {
    owned.push(resource);
    return resource;
  };
  const target = (w = width, h = height, format = exact) => own(createTarget(ctx, w, h, format));
  const swap = (w: number, h: number) => own(createSwap(ctx, w, h, exact));
  const clear = (where: Target) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, where.framebuffer);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  const upload = ({ texture, width: w, height: h }: Target, data: Float32Array) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.FLOAT, data);
  };

  /** Both ways through one axis: [mode][cell] to analyse, [cell][mode] to put back together. */
  const basis = (n: number) => {
    const { cos, sin } = createBasis(n);
    const pack = (at: (row: number, i: number) => number) => {
      const data = new Float32Array(n * n * 2);
      for (let row = 0; row < n; row++)
        for (let i = 0; i < n; i++) data.set([cos[at(row, i)], sin[at(row, i)]], (row * n + i) * 2);
      const texture = target(n / 2, n);
      upload(texture, data);
      return texture;
    };
    return { apart: pack((k, i) => k * n + i), together: pack((i, k) => k * n + i) };
  };
  const basisX = basis(width);
  const basisY = basis(height);

  // The projection along y, one tile per mode across.
  const kernelColumns = Math.ceil(Math.sqrt(band[0]));
  const kernel = target(kernelColumns * height, Math.ceil(band[0] / kernelColumns) * height);
  passes.kernel.run(kernel, {
    uBasis: basisY.together,
    uModes: band[1],
    uColumns: kernelColumns,
    uViscosity: params.viscosity,
    uGrid: grid,
  });

  const half = target(band[0], height);
  const projected = target(band[0], height);
  const error = swap(width, height);
  const start = target();
  const word = target();
  const draft = target();
  const tape = Array.from({ length: steps }, () => target());
  const blame = target();
  const pulled = target(width, height, blended);
  const pushes = target(...halfAtlas);
  const blames = target(...halfAtlas);
  const gradient = target(...atlas);
  const force = swap(...atlas);
  const momentum = swap(...atlas);
  const scale = swap(steps, 1);
  const gradientRows = target(steps, band[1]);
  const singleRows = target(1, height);
  const single = target(1, 1);

  const taken = target(...halfAtlas);
  const takeFlows: Target[] = [];
  let takeLength = 0;
  const stirred = target();
  const smeared = target();
  const shown = target();

  let attempts = 0;
  let wordMass = 0;
  let wordPower = 0;
  let eagerness = 1;
  let edition = 0; // goes up with every new word, and with release

  // The two directions --------------------------------------------------------

  /**
   * The flow of one step: advance the last one (or take the first frame as it
   * is), push it, project it. The pushes come from this step's tile.
   */
  const flowOn = (from: Target, to: Target, k: number, pushed: Target | null) => {
    const uAdvect = from !== start && from !== smeared;
    const [x, y] = tile(Math.min(k, steps - 1));
    passes.gather.run(half, { uSource: from, uBasis: basisX.apart, uCount: width, uAdvect });
    passes.project.run(projected, {
      uSource: half,
      uKernel: kernel,
      uColumns: kernelColumns,
      uPush: pushed ?? pushes,
      uPushed: !!pushed,
      uTile: pushed ? [x, y] : [0, 0],
    });
    passes.synthesise.run(to, {
      uSource: projected,
      uBasis: basisX.together,
      uCount: band[0],
      uTile: [0, 0],
      uInk: from,
      uAdvect,
    });
  };

  const unfold = (forces: Target, to: Target) =>
    passes.unfold.run(to, { uForce: forces, uBasis: basisY.together, ...layout });

  const forward = (k: number) => flowOn(k ? tape[k - 1] : start, tape[k], k, pushes);

  /** The spectrum of the error in the last frame, weighted or as it is. */
  const compare = (weigh: boolean) => {
    passes.advect.run(draft, { uFlow: tape[steps - 1] });
    passes.compare.run(error.write, {
      uInk: draft,
      uTarget: word,
      uBasis: basisX.apart,
      uCount: width,
    });
    error.swap();
    passes.cosineY.run(error.write, {
      uSource: error.read,
      uBasis: basisY.apart,
      uCount: height,
      uWeigh: weigh,
      uScales: scales,
      uGrid: grid,
    });
    error.swap();
  };

  /** Back to cells: how much each cell of the last frame is to blame. */
  const accuse = () => {
    passes.cosineY.run(error.write, {
      uSource: error.read,
      uBasis: basisY.together,
      uCount: height,
      uWeigh: false,
    });
    error.swap();
    passes.cosineX.run(blame, {
      uSource: error.read,
      uBasis: basisX.together,
      uCount: width,
      uWeigh: false,
    });
  };

  const backward = (k: number) => {
    passes.pull.run(pulled, {
      uFlow: tape[k],
      uBlame: blame,
      uTotal: wordMass,
      uDrift: params.drift / (width * height),
    });
    scatter.use();
    [tape[k], blame].forEach(({ texture }, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.uniform1i(scatter.uniforms.uFlow, 0);
    gl.uniform1i(scatter.uniforms.uBlame, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(noAttributes);
    gl.drawArrays(gl.POINTS, 0, width * height);
    gl.disable(gl.BLEND);
    const region = tile(k);
    const uTile = [region[0], region[1]];
    passes.gather.run(half, {
      uSource: pulled,
      uBasis: basisX.apart,
      uCount: width,
      uAdvect: false,
    });
    // The same projection, into this step's tile: half way to the gradient already.
    passes.project.run(
      blames,
      {
        uSource: half,
        uKernel: kernel,
        uColumns: kernelColumns,
        uPush: pushes,
        uPushed: false,
        uTile,
      },
      region,
    );
    passes.synthesise.run(blame, {
      uSource: blames,
      uBasis: basisX.together,
      uCount: band[0],
      uTile,
      uInk: pulled,
      uAdvect: false,
    });
  };

  const fold = () =>
    passes.fold.run(gradient, { uSource: blames, uBasis: basisY.apart, ...layout });

  const learn = () => {
    fold();
    passes.sumGradient.run(gradientRows, {
      uSource: gradient,
      uSize: [...band],
      uColumns: columns,
      ...layout,
    });
    passes.sumColumn.run(scale.write, {
      uSource: gradientRows,
      uPrevious: scale.read,
      uKeep: SCALE,
    });
    scale.swap();
    passes.momentum.run(momentum.write, {
      uMomentum: momentum.read,
      uGradient: gradient,
      uKeep: MOMENTUM,
      ...layout,
    });
    momentum.swap();
    const i = ++attempts;
    passes.learn.run(force.write, {
      uForce: force.read,
      uMomentum: momentum.read,
      uScale: scale.read,
      uRate: [schedule(params, i - 1) * eagerness, 1 / (1 - MOMENTUM ** i), 1 / (1 - SCALE ** i)],
      ...layout,
    });
    force.swap();
  };

  /** One attempt, in pieces small enough to share a frame with everything else. */
  function* attempt() {
    unfold(force.read, pushes);
    for (let k = 0; k < steps; k++) {
      forward(k);
      yield;
    }
    compare(true);
    accuse();
    yield;
    for (let k = steps - 1; k >= 0; k--) {
      backward(k);
      yield;
    }
    learn();
  }
  let current = attempt();

  // Reading back --------------------------------------------------------------

  const settled = () => {
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    return new Promise<void>((resolve) => {
      const poll = () => {
        const waiting =
          fence && !gl.isContextLost() && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED;
        if (waiting) return void setTimeout(poll, 2);
        gl.deleteSync(fence);
        resolve();
      };
      poll();
    });
  };

  /** Copies a target into a buffer on the GPU, and hands it over when it is ready. */
  const download = async (from: Target) => {
    const data = new Float32Array(from.width * from.height * 4);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, data.byteLength, gl.STREAM_READ);
    gl.bindFramebuffer(gl.FRAMEBUFFER, from.framebuffer);
    gl.readPixels(0, 0, from.width, from.height, gl.RGBA, gl.FLOAT, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    await settled();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, data);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    gl.deleteBuffer(buffer);
    return data;
  };

  const restart = () => {
    current = attempt();
    takeLength = 0;
  };

  return {
    width,
    height,
    unknowns: 2 * band[0] * band[1] * steps,
    get attempts() {
      return attempts;
    },
    start,
    draft,

    pose(goal) {
      const data = new Float32Array(goal.length * 4);
      goal.forEach((value, i) => (data[i * 4 + 2] = value));
      upload(word, data);
      wordMass = goal.reduce((sum, value) => sum + value, 0);
      wordPower = goal.reduce((sum, value) => sum + value * value, 0);
      // A full stop is so light that a full-size step throws it out of its own sight.
      eagerness = Math.min(1, Math.max(0.15, wordMass / (LIGHT * width * height)));
      for (const pair of [force, momentum, scale]) {
        clear(pair.read);
        clear(pair.write);
      }
      attempts = 0;
      edition += 1;
      restart();
    },

    work(units) {
      for (let i = 0; i < units; i++) {
        if (!current.next().done) continue;
        current = attempt();
        return true;
      }
      return false;
    },

    take() {
      unfold(force.read, taken);
      takeLength = 0;
    },

    flow(to) {
      for (; takeLength <= to; takeLength++) {
        const k = takeLength;
        takeFlows[k] ??= target();
        flowOn(k ? takeFlows[k - 1] : start, takeFlows[k], k, k < steps ? taken : null);
      }
      return takeFlows[to];
    },

    push(k) {
      const [x, y] = tile(Math.min(k, steps - 1));
      passes.synthesise.run(shown, {
        uSource: taken,
        uBasis: basisX.together,
        uCount: band[0],
        uTile: [x, y],
        uInk: start,
        uAdvect: false,
      });
      return shown;
    },

    stir(x, y, dx, dy) {
      passes.stir.run(smeared, { uSource: start, uHand: [x, y, dx, dy], uRadius: height / 14 });
      flowOn(smeared, stirred, 0, null);
      passes.advect.run(start, { uFlow: stirred });
      restart();
      return stirred;
    },

    async fit(ink = draft) {
      const attempt = attempts;
      passes.sumFit.run(singleRows, {
        uSource: ink,
        uTarget: word,
        uGrid: grid,
        uSize: grid,
        uColumns: 1,
      });
      passes.sumColumn.run(single, { uSource: singleRows, uKeep: 0 });
      const [mass, cross, power] = await download(single);
      const n = width * height;
      const covariance = cross - (mass * wordMass) / n;
      const spread = (power - mass ** 2 / n) * (wordPower - wordMass ** 2 / n);
      return {
        attempt,
        correlation: spread > 0 ? covariance / Math.sqrt(spread) : 0,
        ink: wordMass > 0 ? mass / wordMass : 1,
      };
    },

    async check(seed) {
      const extra = (passes.checking ??= {
        nudge: createPass(ctx, shaders.NUDGE),
        sumAlong: createPass(ctx, shaders.SUM_ALONG),
        sumLoss: createPass(ctx, shaders.SUM_LOSS),
      });
      const mine = edition;
      const current = () => {
        if (mine !== edition) throw new Error("The word changed before the check was done.");
      };
      const along = createTarget(ctx, steps, 1, exact);
      const nudged = createTarget(ctx, ...atlas, exact);
      const loss = async (forces: Target) => {
        unfold(forces, pushes);
        for (let k = 0; k < steps; k++) forward(k);
        compare(false);
        extra.sumLoss.run(singleRows, {
          uSource: error.read,
          uGrid: grid,
          uSize: grid,
          uColumns: 1,
          uScales: scales,
        });
        passes.sumColumn.run(single, { uSource: singleRows, uKeep: 0 });
        // Each frame's total ink is in the alpha of its flow; one texel of each says it.
        gl.bindTexture(gl.TEXTURE_2D, along.texture);
        tape.forEach((flow, k) => {
          gl.bindFramebuffer(gl.FRAMEBUFFER, flow.framebuffer);
          gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, k, 0, 0, 0, 1, 1);
        });
        const [value] = await download(single);
        const totals = await download(along);
        current();
        let drift = 0;
        for (let k = 0; k < steps; k++) drift += (totals[k * 4 + 3] - wordMass) ** 2;
        return value + (0.5 * params.drift * drift) / (width * height);
      };
      try {
        const here = await loss(force.read);
        compare(true);
        accuse();
        for (let k = steps - 1; k >= 0; k--) backward(k);
        fold();
        extra.sumAlong.run(gradientRows, {
          uSource: gradient,
          uSize: [...band],
          uColumns: columns,
          uSeed: seed,
          ...layout,
        });
        passes.sumColumn.run(along, { uSource: gradientRows, uKeep: 0 });
        const slopes = await download(along);
        current();
        let adjoint = 0;
        for (let k = 0; k < steps; k++) adjoint += slopes[k * 4];

        const slope = async (h: number) => {
          const at = (step: number) => {
            extra.nudge.run(nudged, {
              uForce: force.read,
              uGradient: gradient,
              uSeed: seed,
              uStep: step,
              ...layout,
            });
            return loss(nudged);
          };
          return ((await at(h)) - (await at(-h))) / (2 * h);
        };
        // Too wide a step meets the curvature of J, too narrow a one the noise of
        // float32, and where the two cross depends on the forces. Ridders' method
        // halves the step, extrapolates to zero, and keeps the estimate its own
        // neighbours agree on best.
        let h = adjoint ? (0.002 * here) / Math.abs(adjoint) : 1;
        let previous: number[] = [];
        let measured = 0;
        let doubt = Infinity;
        for (let i = 0; i < HALVINGS; i++, h /= 2) {
          const row = [await slope(h)];
          for (let j = 1; j <= i; j++) {
            const better = row[j - 1] + (row[j - 1] - previous[j - 1]) / (4 ** j - 1);
            const spread = Math.max(
              Math.abs(better - row[j - 1]),
              Math.abs(better - previous[j - 1]),
            );
            if (spread < doubt) [doubt, measured] = [spread, better];
            row.push(better);
          }
          previous = row;
        }
        return { adjoint, measured };
      } finally {
        along.release();
        nudged.release();
        if (mine === edition) restart();
      }
    },

    read(what) {
      const from = what === "force" ? force.read : gradient;
      const data = new Float32Array(from.width * from.height * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, from.framebuffer);
      gl.readPixels(0, 0, from.width, from.height, gl.RGBA, gl.FLOAT, data);
      return data;
    },

    settled,

    release() {
      edition += 1;
      releaseArray();
      for (const resource of [...owned, ...takeFlows]) resource.release();
    },
  };
}
