/**
 * The discrete Fourier transform of a picture on the GPU, two at a time: a texel has room for two
 * complex numbers. Every pass joins `radix` transforms into one, in the right order (Stockham
 * 1966).
 */
import { createPass, createTarget, formats, type GLContext, type Swap } from "../gl";

const JOIN = (radix: number) => /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uFrom, uTurns;
uniform float uSpan;       // how long the transforms are that are joined
uniform bool uUp, uBack;
out vec4 o;
vec2 times(vec2 a, vec2 b) { return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x); }
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  int many = textureSize(uFrom, 0).x, span = int(uSpan), whole = span * ${radix};
  int k = uUp ? at.y : at.x;
  int first = (k / whole) * span + k % span;
  // No sine is worked out here: some GPUs are too careless with them.
  vec2 turn = texelFetch(uTurns, ivec2((k % whole) * (many / whole), 0), 0).rg;
  if (uBack) turn.y = -turn.y;
  vec2 by = vec2(1.0, 0.0);
  vec4 sum = vec4(0.0);
  for (int i = 0; i < ${radix}; i++) {
    int from = first + i * (many / ${radix});
    vec4 v = texelFetch(uFrom, uUp ? ivec2(at.x, from) : ivec2(from, at.y), 0);
    sum += vec4(times(v.xy, by), times(v.zw, by));
    by = times(by, turn);
  }
  o = sum * ${(1 / Math.sqrt(radix)).toFixed(9)};
}`;

/** How many are joined in each pass. Many make fewer passes, but each reads from farther away. */
export function radices(many: number) {
  const steps: number[] = [];
  const most = many > 512 ? 8 : 16;
  for (let left = many; left > 1; ) {
    const radix = [16, 8, 4, 2].find(
      (r) => r <= most && left % r === 0 && (left / r !== 2 || r === 2),
    );
    if (!radix) throw new Error(`${many} is no power of two`);
    steps.push(radix);
    left /= radix;
  }
  return steps;
}

interface Fourier {
  run(fields: Swap, back?: boolean): void;
  release(): void;
}

export function createFourier(ctx: GLContext, many: number): Fourier {
  const { gl } = ctx;
  const steps = radices(many);
  const passes = new Map([...new Set(steps)].map((radix) => [radix, createPass(ctx, JOIN(radix))]));
  const turns = createTarget(ctx, many, 1, { ...formats(gl).rg32f, filter: gl.NEAREST });
  const circle = Float32Array.from({ length: 2 * many }, (_, i) => {
    const angle = (-2 * Math.PI * (i >> 1)) / many;
    return i % 2 ? Math.sin(angle) : Math.cos(angle);
  });
  gl.bindTexture(gl.TEXTURE_2D, turns.texture);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, many, 1, gl.RG, gl.FLOAT, circle);
  return {
    run(fields, back = false) {
      for (const uUp of [false, true]) {
        let uSpan = 1;
        for (const radix of steps) {
          const from = { uFrom: fields.read, uTurns: turns, uSpan, uUp, uBack: back };
          passes.get(radix)!.run(fields.write, from);
          fields.swap();
          uSpan *= radix;
        }
      }
    },
    release: () => turns.release(),
  };
}
