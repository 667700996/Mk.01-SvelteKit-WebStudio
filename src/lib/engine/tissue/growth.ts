/** What can be done with any cells, in a dish or in a school: sow them, let them grow, move and cut them. */
import {
  createPass,
  createTarget,
  download,
  formats,
  type GLContext,
  type Region,
  type Stack,
  type Target,
} from "../gl";
import type { Plan } from "./plan";
import type { Rulebook } from "./rulebook";
import { COPY, L, MISS, STEP } from "./shaders";

type Place = readonly [x: number, y: number];
export type Cut = readonly [x: number, y: number, radius: number];
export const WHOLE: Cut = [0, 0, -1];

export function createGrowth(ctx: GLContext, rulebook: Rulebook) {
  const { gl } = ctx;
  const kinds = formats(gl);
  const step = createPass(ctx, STEP);
  const copy = createPass(ctx, COPY);
  const missed = createPass(ctx, MISS);
  /** As exact as this GPU can draw. Growing needs less than teaching. */
  const fine = ctx.fullFloat ? kinds.rgba32f : kinds.rgba16f;
  return {
    fine,
    exact: { ...fine, filter: gl.NEAREST },
    /** One step by the rule. `time` draws the lots for which cells take their turn. */
    grow(from: Stack, to: Stack, dish: Place, time: number) {
      rulebook.apply(() => step.run(to.parts[0], { uState: from, uDish: dish, uStep: time }));
    },
    move(
      from: Stack,
      to: Stack,
      {
        at = [0, 0],
        put = [0, 0],
        cut = WHOLE,
        region,
      }: { at?: Place; put?: Place; cut?: Cut; region?: Region } = {},
    ) {
      copy.run(to.parts[0], { uState: from, uFrom: at, uTo: put, uCut: cut }, region);
    },
    /** Puts what a word should look like, and where that matters most, into a texture. */
    layTarget(into: Target, { width, height, target, care }: Plan, [x, y]: Place = [0, 0]) {
      const solid = new Float32Array(4 * target.length);
      target.forEach((t, i) => solid.set([t, care[i]], 4 * i));
      gl.bindTexture(gl.TEXTURE_2D, into.texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, width, height, gl.RGBA, gl.FLOAT, solid);
    },
    laySeeds(into: Stack, { width, height, seeds }: Pick<Plan, "width" | "height" | "seeds">) {
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, into.texture);
      for (let c = 0; c < L; c++) {
        const layer = new Float32Array(4 * width * height);
        for (const { x, y, holds } of seeds)
          layer.set(holds.slice(4 * c, 4 * c + 4), 4 * (y * width + x));
        // prettier-ignore
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, c, width, height, 1, gl.RGBA, gl.FLOAT, layer);
      }
    },
    /** How far cells are from a drawing whose squares come to `power`. Needs a target of one texel. */
    async miss(state: Stack, target: Target, one: Target, power: number) {
      missed.run(one, { uState: state, uTarget: target });
      const [sum] = await download(ctx, one);
      return sum / Math.max(1, power);
    },
  };
}
export type Growth = ReturnType<typeof createGrowth>;
