/**
 * The light that a pane of glass leaves on the table, worked out by the GPU:
 *
 *   slope   how steep the underside is, at every cell of the pane
 *   land    where the ray through each cell meets the table, by Snell's law
 *   net     the pane as a net of triangles, laid on the table where its rays
 *           land: each is as bright as it has shrunk, and folds add up
 *   blur    the same light from a source that is not a point
 */
import {
  createPass,
  createProgram,
  createSwap,
  createTarget,
  formats,
  type GLContext,
  give,
  type Target,
} from "../gl";
import type { Glass } from "./glass";
import type { Grid } from "./transport";

/** Pixels of the table under the pane, to a cell of it. */
const FINER = 2;
/** The blur looks at so many pixels either way, and out to so many times its width. */
const REACH = 48;
const WIDTHS = 2.6;
/** Even the light of a point is spread over as many pixels, or the net would show. */
const SHARPEST = 2.4;

const SLOPE = `#version 300 es
precision highp float;
uniform highp sampler2D uRelief;
uniform float uCell;
out vec4 outColor;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy), last = textureSize(uRelief, 0) - 1;
  float left = texelFetch(uRelief, ivec2(max(at.x - 1, 0), at.y), 0).r;
  float right = texelFetch(uRelief, ivec2(min(at.x + 1, last.x), at.y), 0).r;
  float near = texelFetch(uRelief, ivec2(at.x, max(at.y - 1, 0)), 0).r;
  float far = texelFetch(uRelief, ivec2(at.x, min(at.y + 1, last.y)), 0).r;
  outColor = vec4(right - left, far - near, texelFetch(uRelief, at, 0).r, 0.0) / vec4(vec2(2.0 * uCell), 1.0, 1.0);
}`;

const LAND = `#version 300 es
precision highp float;
uniform highp sampler2D uSlope;
uniform float uCell;
uniform float uDistance;
uniform float uIndex;
out vec4 outColor;
void main() {
  vec4 here = texelFetch(uSlope, ivec2(gl_FragCoord.xy), 0);
  vec3 normal = normalize(vec3(-here.xy, 1.0));
  vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, uIndex);
  outColor = vec4(gl_FragCoord.xy * uCell + ray.xy * (uDistance + here.z) / -ray.z, 0.0, 1.0);
}`;

const NET_VERTEX = `#version 300 es
precision highp float;
uniform highp sampler2D uLand;
uniform vec2 uPane;
uniform float uCell;
uniform float uStride;
flat out float vLight;

/** Where a knot of the net lands, and where in the pane it began. The rim of the pane lands on its rim. */
vec4 knot(ivec2 at) {
  ivec2 last = textureSize(uLand, 0) - 1;
  at = min(at * int(uStride), last);
  vec4 k = vec4(texelFetch(uLand, at, 0).xy, (vec2(at) + 0.5) * uCell);
  k.xz = at.x == 0 ? vec2(0.0) : at.x == last.x ? uPane.xx : k.xz;
  k.yw = at.y == 0 ? vec2(0.0) : at.y == last.y ? uPane.yy : k.yw;
  return k;
}

void main() {
  int across = (textureSize(uLand, 0).x - 2) / int(uStride) + 1;
  int cell = gl_VertexID / 6, corner = gl_VertexID % 6;
  ivec2 at = ivec2(cell % across, cell / across);
  // Two triangles; which one, and which of its corners.
  bool second = corner > 2;
  vec4 a = knot(at + (second ? ivec2(1) : ivec2(0)));
  vec4 b = knot(at + (second ? ivec2(0, 1) : ivec2(1, 0)));
  vec4 c = knot(at + (second ? ivec2(1, 0) : ivec2(0, 1)));
  float before = abs((b.z - a.z) * (c.w - a.w) - (b.w - a.w) * (c.z - a.z));
  float after = abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  // At a fold a triangle has no area left. Its light is finite all the same.
  vLight = min(before / max(after, 1e-6), 60.0);
  int which = corner % 3;
  vec2 p = which == 0 ? a.xy : which == 1 ? b.xy : c.xy;
  gl_Position = vec4(p / uPane * 2.0 - 1.0, 0.0, 1.0);
}`;

const NET_FRAGMENT = `#version 300 es
precision highp float;
flat in float vLight;
out vec4 outColor;
void main() { outColor = vec4(vLight); }`;

const BLUR = `#version 300 es
precision highp float;
uniform sampler2D uLight;
uniform vec2 uAlong;
uniform float uSigma;
in vec2 vUv;
out vec4 outColor;
void main() {
  float sum = texture(uLight, vUv).r, weight = 1.0;
  int reach = int(min(${REACH.toFixed(1)}, ceil(uSigma * ${WIDTHS})));
  for (int i = 1; i <= reach; i++) {
    float w = exp(-0.5 * float(i * i) / (uSigma * uSigma));
    vec2 off = uAlong * float(i);
    // The light beyond the rim is as even as the light that comes in.
    sum += w * (texture(uLight, vUv + off).r + texture(uLight, vUv - off).r);
    weight += 2.0 * w;
  }
  outColor = vec4(sum / weight);
}`;

interface Falling {
  /** Millimetres from the glass to the table. */
  distance: number;
  /** Millimetres by which the edge of a shadow is soft there. */
  soft: number;
  /** The mesh of the net, in cells. */
  stride: number;
}

export function createLight(ctx: GLContext, { width, height }: Grid, glass: Glass) {
  const { gl } = ctx;
  const cell = glass.across / width;
  const kinds = formats(gl);
  const exact = { ...(ctx.fullFloat ? kinds.rgba32f : kinds.rgba16f), filter: gl.NEAREST };
  const toSlope = createPass(ctx, SLOPE);
  const toLand = createPass(ctx, LAND);
  const blur = createPass(ctx, BLUR);
  const net = createProgram(ctx, NET_VERTEX, NET_FRAGMENT);
  const empty = gl.createVertexArray()!;
  ctx.track(() => gl.deleteVertexArray(empty));

  const relief = gl.createTexture()!;
  ctx.track(() => gl.deleteTexture(relief));
  gl.bindTexture(gl.TEXTURE_2D, relief);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  /** Exact for the light, and once more in halves, which every GPU can interpolate, for the eye. */
  const slope = createTarget(ctx, width, height, exact);
  const smooth = createTarget(ctx, width, height, kinds.rgba16f);
  const land = createTarget(ctx, width, height, exact);
  const light = createSwap(ctx, width * FINER, height * FINER, kinds.r16f);

  const cast = (stride: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, light.write.framebuffer);
    gl.viewport(0, 0, light.write.width, light.write.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    net.use();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, land.texture);
    gl.uniform1i(net.uniforms.uLand, 0);
    give(gl, net, { uPane: [glass.across, cell * height], uCell: cell, uStride: stride });
    gl.bindVertexArray(empty);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const cells = Math.ceil((width - 1) / stride) * Math.ceil((height - 1) / stride);
    gl.drawArrays(gl.TRIANGLES, 0, 6 * cells);
    gl.disable(gl.BLEND);
    light.swap();
  };
  const spread = (soft: number) => {
    // A disc of radius r is as wide, in the mean square, as a bell of r / 2.
    const sigma = Math.max(SHARPEST, (soft / 2 / cell) * FINER);
    // Wide bells in longer steps: so many of them are enough for any.
    const pace = Math.max(1, (sigma * WIDTHS) / REACH);
    const [across, up] = light.read.texel;
    for (const uAlong of [
      [across * pace, 0],
      [0, up * pace],
    ]) {
      blur.run(light.write, { uLight: light.read, uAlong, uSigma: sigma / pace });
      light.swap();
    }
    gl.bindTexture(gl.TEXTURE_2D, light.read.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  return {
    /** The slopes of the underside, for whoever looks through the glass. */
    slope: smooth as Target,
    /** What is on the table under the pane, as a part of the light that comes in. */
    get table(): Target {
      return light.read;
    },
    /** Takes another relief: millimetres, one number for each cell. */
    take(heights: Float32Array) {
      gl.bindTexture(gl.TEXTURE_2D, relief);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RED, gl.FLOAT, heights);
      for (const target of [slope, smooth])
        toSlope.run(target, { uRelief: { texture: relief }, uCell: cell });
    },
    fall({ distance, soft, stride }: Falling) {
      toLand.run(land, { uSlope: slope, uCell: cell, uDistance: distance, uIndex: glass.index });
      cast(stride);
      spread(soft);
    },
  };
}
