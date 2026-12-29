/**
 * The fragment programs of the inverse solver (inverse.ts). Every texture holds
 * float32 and every read is a texelFetch, so what runs here is the algebra of
 * reference.ts and nothing the sampler hardware rounds on the way.
 *
 * On Apple's Metal, changing render target costs about as much as thousands of
 * texture reads, so the passes are few and wide: a step forwards is three
 * (GATHER, PROJECT, SYNTHESISE) and a step backwards four, with the pull.
 */
const VERTEX_HEADER = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`;
const HEADER = `${VERTEX_HEADER}out vec4 outColor;
`;

/** Where a cell's contents come from. `free` is 0 where the trace ended at a wall. */
const SOURCE = /* glsl */ `
void source(ivec2 cell, vec2 flow, ivec2 size, out ivec2 base, out vec2 f, out vec2 free) {
  vec2 p = vec2(cell) - flow;
  vec2 q = clamp(p, vec2(0.0), vec2(size - 1));
  base = min(ivec2(q), size - 2);
  f = q - vec2(base);
  free = vec2(equal(p, q));
}
`;

/** One bilinear read along the flow: what `cell` holds a step later. */
const CARRIED = `${SOURCE}
vec4 carried(sampler2D flow, ivec2 cell) {
  ivec2 size = textureSize(flow, 0), base;
  vec2 f, free;
  source(cell, texelFetch(flow, cell, 0).rg, size, base, f, free);
  return mix(
    mix(texelFetch(flow, base, 0), texelFetch(flow, base + ivec2(1, 0), 0), f.x),
    mix(texelFetch(flow, base + ivec2(0, 1), 0), texelFetch(flow, base + 1, 0), f.x), f.y);
}
`;

export const ADVECT = `${HEADER}${CARRIED}
uniform sampler2D uFlow;
void main() { outColor = carried(uFlow, ivec2(gl_FragCoord.xy)); }`;

/**
 * A basis texture packs two samples to a texel, (cos, sin, cos, sin), in the
 * order a loop walks them, so every axis has an even number of cells and of
 * modes. Across the box u is a sine and v a cosine; up it, the other way round.
 */

/** T along x: every row of cells becomes a row of modes, after advection if `uAdvect`. */
export const GATHER = `${HEADER}${CARRIED}
uniform sampler2D uSource;
uniform sampler2D uBasis;
uniform float uCount;
uniform bool uAdvect;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec3 sum = vec3(0.0);
  for (int i = 0; i < int(uCount); i += 2) {
    vec4 wave = texelFetch(uBasis, ivec2(i / 2, at.x), 0);
    ivec2 a = ivec2(i, at.y), b = ivec2(i + 1, at.y);
    if (uAdvect) {
      sum += carried(uSource, a).rgb * wave.grr + carried(uSource, b).rgb * wave.abb;
    } else {
      sum += texelFetch(uSource, a, 0).rgb * wave.grr + texelFetch(uSource, b, 0).rgb * wave.abb;
    }
  }
  outColor = vec4(sum, 1.0);
}`;

const MODES = /* glsl */ `
uniform vec2 uGrid; // cells
vec2 waves(ivec2 mode) { return 3.14159265358979 * vec2(mode) / uGrid; }
float importance(float q2, vec4 scales) {
  return 1.0 + dot(exp(-scales.xyz * scales.xyz * q2), vec3(1.0)) + (q2 > 0.0 ? 0.0 : scales.w);
}
float smoothing(vec2 q, float reach) { return exp(-0.5 * reach * reach * dot(q, q)); }
`;

/**
 * Tᵀ V P T along y, worked out once: for every mode across, the 2 × 2 block
 * that takes (u, v) at height y′ to its divergence-free, damped share at height
 * y. Tiles of y′ × y, one per mode. Swapping y and y′ transposes the block, so
 * the matrix is symmetric: the adjoint multiplies by the same texture.
 */
export const KERNEL = `${HEADER}${MODES}
uniform sampler2D uBasis; // [cell][mode]
uniform float uModes;
uniform float uColumns;
uniform float uViscosity;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  int height = int(uGrid.y);
  ivec2 tile = at / height, y = at % height;
  int across = tile.y * int(uColumns) + tile.x;
  vec4 sum = vec4(0.0);
  for (int k = 0; k < int(uModes); k++) {
    vec2 q = waves(ivec2(across, k));
    float q2 = dot(q, q);
    if (q2 == 0.0) continue;
    vec4 from = texelFetch(uBasis, ivec2(k / 2, y.x), 0), to = texelFetch(uBasis, ivec2(k / 2, y.y), 0);
    vec2 a = k % 2 == 0 ? from.rg : from.ba, b = k % 2 == 0 ? to.rg : to.ba;
    // The first mode of u across is empty, as is the first of v up (its sine is zero already).
    vec3 p = vec3(across > 0 ? 1.0 - q.x * q.x / q2 : 0.0, -q.x * q.y / q2, 1.0 - q.y * q.y / q2);
    sum += exp(-uViscosity * q2) * vec4(b.r * a.r * p.x, b.r * a.g * p.y, b.g * a.r * p.y, b.g * a.g * p.z);
  }
  outColor = sum;
}`;

/**
 * Multiplies by the kernel, with this step's push added first when there is one.
 * The ink rode along through GATHER, so in the column of mode 0 its sum up the
 * box is the frame's total, but for the scale of the basis: no pass of its own.
 */
export const PROJECT = `${HEADER}
uniform sampler2D uSource;
uniform sampler2D uKernel;
uniform sampler2D uPush;
uniform bool uPushed;
uniform vec2 uTile;     // this step's tile, in the pushes or in the output
uniform float uColumns; // of kernel tiles
void main() {
  ivec2 tile = ivec2(uTile), at = ivec2(gl_FragCoord.xy);
  if (!uPushed) at -= tile;
  int height = textureSize(uSource, 0).y;
  float ink = 0.0;
  ivec2 block = ivec2(at.x % int(uColumns), at.x / int(uColumns)) * height + ivec2(0, at.y);
  vec2 sum = vec2(0.0);
  for (int y = 0; y < height; y++) {
    vec3 source = texelFetch(uSource, ivec2(at.x, y), 0).rgb;
    vec2 value = source.rg;
    ink += source.b;
    if (uPushed) value += texelFetch(uPush, tile + ivec2(at.x, y), 0).rg;
    vec4 m = texelFetch(uKernel, block + ivec2(y, 0), 0);
    sum += m.rb * value.x + m.ga * value.y;
  }
  outColor = vec4(sum, ink, 1.0);
}`;

/**
 * Tᵀ along x: modes back to cells. The ink never went through the spectrum: it
 * is carried over, and the frame's total goes into every cell's alpha.
 */
export const SYNTHESISE = `${HEADER}${CARRIED}
uniform sampler2D uSource;
uniform sampler2D uBasis;
uniform float uCount;
uniform vec2 uTile;
uniform sampler2D uInk;
uniform bool uAdvect;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy), row = ivec2(uTile) + ivec2(0, at.y);
  vec2 sum = vec2(0.0);
  for (int i = 0; i < int(uCount); i += 2) {
    vec4 wave = texelFetch(uBasis, ivec2(i / 2, at.x), 0);
    sum += texelFetch(uSource, row + ivec2(i, 0), 0).rg * wave.gr
         + texelFetch(uSource, row + ivec2(i + 1, 0), 0).rg * wave.ab;
  }
  float total = texelFetch(uSource, row, 0).b / texelFetch(uBasis, ivec2(0, at.x), 0).r;
  outColor = vec4(sum, uAdvect ? carried(uInk, at).b : texelFetch(uInk, at, 0).b, total);
}`;

/**
 * Half of the pull: how the result would change if the flow read from a little
 * further along. The ink's share is the blame for a total that is not the word's.
 */
export const PULL = `${HEADER}${SOURCE}
uniform sampler2D uFlow;
uniform sampler2D uBlame;
uniform float uTotal;
uniform float uDrift;
void main() {
  ivec2 size = textureSize(uFlow, 0), cell = ivec2(gl_FragCoord.xy), base;
  vec2 f, free;
  source(cell, texelFetch(uFlow, cell, 0).rg, size, base, f, free);
  vec3 a = texelFetch(uFlow, base, 0).rgb, b = texelFetch(uFlow, base + ivec2(1, 0), 0).rgb;
  vec3 c = texelFetch(uFlow, base + ivec2(0, 1), 0).rgb, d = texelFetch(uFlow, base + 1, 0).rgb;
  vec3 blame = texelFetch(uBlame, cell, 0).rgb;
  outColor = vec4(-free * vec2(dot(mix(b - a, d - c, f.y), blame),
                               dot(mix(c - a, d - b, f.x), blame)),
                  uDrift * (texelFetch(uFlow, cell, 0).a - uTotal), 1.0);
}`;

/** The other half: every cell hands its blame back to the four it read, as a 2 × 2 point. */
export const SCATTER_VERTEX = `${VERTEX_HEADER}${SOURCE}
uniform sampler2D uFlow;
uniform sampler2D uBlame;
flat out vec3 vBlame;
flat out vec2 vShare;
flat out ivec2 vBase;
void main() {
  ivec2 size = textureSize(uFlow, 0);
  ivec2 cell = ivec2(gl_VertexID % size.x, gl_VertexID / size.x);
  vec2 free;
  source(cell, texelFetch(uFlow, cell, 0).rg, size, vBase, vShare, free);
  vBlame = texelFetch(uBlame, cell, 0).rgb;
  gl_Position = vec4(vec2(vBase + 1) / vec2(size) * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = 2.0;
}`;

export const SCATTER = `${HEADER}
flat in vec3 vBlame;
flat in vec2 vShare;
flat in ivec2 vBase;
void main() {
  vec2 share = mix(1.0 - vShare, vShare, gl_FragCoord.xy - 0.5 - vec2(vBase));
  outColor = vec4(vBlame * share.x * share.y, 0.0);
}`;

/** Ink minus word, cosines along x. */
export const COMPARE = `${HEADER}
uniform sampler2D uInk;
uniform sampler2D uTarget;
uniform sampler2D uBasis;
uniform float uCount;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  float sum = 0.0;
  for (int i = 0; i < int(uCount); i++) {
    vec4 wave = texelFetch(uBasis, ivec2(i / 2, at.x), 0);
    float error = texelFetch(uInk, ivec2(i, at.y), 0).b - texelFetch(uTarget, ivec2(i, at.y), 0).b;
    sum += error * (i % 2 == 0 ? wave.r : wave.b);
  }
  outColor = vec4(0.0, 0.0, sum, 1.0);
}`;

/** The ink channel alone, along either axis, either way, weighing each mode if asked to. */
export const cosine = (axis: "x" | "y") => `${HEADER}${MODES}
uniform sampler2D uSource;
uniform sampler2D uBasis;
uniform float uCount;
uniform vec4 uScales;
uniform bool uWeigh;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  float sum = 0.0;
  for (int i = 0; i < int(uCount); i++) {
    vec4 wave = texelFetch(uBasis, ivec2(i / 2, at.${axis}), 0);
    sum += texelFetch(uSource, ${axis === "x" ? "ivec2(i, at.y)" : "ivec2(at.x, i)"}, 0).b
         * (i % 2 == 0 ? wave.r : wave.b);
  }
  if (uWeigh) { vec2 q = waves(at); sum *= importance(dot(q, q), uScales); }
  outColor = vec4(0.0, 0.0, sum, 1.0);
}`;

/** Sums rows, then the column of sums. `expression` is one cell's four quantities. */
const sumRows = (declarations: string, expression: string) => `${HEADER}${MODES}
uniform sampler2D uSource;
uniform vec2 uSize;
uniform float uColumns;
${declarations}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  ivec2 size = ivec2(uSize);
  ivec2 tile = ivec2(at.x % int(uColumns), at.x / int(uColumns)) * size;
  vec4 sum = vec4(0.0);
  for (int x = 0; x < size.x; x++) {
    ivec2 mode = ivec2(x, at.y);
    ivec2 cell = tile + mode;
    sum += ${expression};
  }
  outColor = sum;
}`;

export const SUM_COLUMN = `${HEADER}
uniform sampler2D uSource;
uniform sampler2D uPrevious;
uniform float uKeep;
void main() {
  int x = int(gl_FragCoord.x);
  vec4 sum = vec4(0.0);
  for (int y = 0; y < textureSize(uSource, 0).y; y++) sum += texelFetch(uSource, ivec2(x, y), 0);
  outColor = uKeep > 0.0 ? mix(sum, texelFetch(uPrevious, ivec2(x, 0), 0), uKeep) : sum;
}`;

const REACH = /* glsl */ `
uniform vec4 uPlan; // modes across, modes up, columns, steps
uniform vec2 uReaches;
int stepOf(ivec2 at) {
  ivec2 tile = at / ivec2(uPlan.xy);
  return tile.y * int(uPlan.z) + tile.x;
}
float smoothingAt(ivec2 at) {
  float t = float(stepOf(at)) / max(1.0, uPlan.w - 1.0);
  return smoothing(waves(at % ivec2(uPlan.xy)), mix(uReaches.x, uReaches.y, t));
}
`;

/** The forces of every step at once, smoothed, from modes up to heights: what PROJECT adds. */
export const UNFOLD = `${HEADER}${MODES}${REACH}
uniform sampler2D uForce;
uniform sampler2D uBasis;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  ivec2 unit = ivec2(uPlan.x, uGrid.y), tile = at / unit, cell = at % unit;
  ivec2 from = tile * ivec2(uPlan.xy) + ivec2(cell.x, 0);
  vec2 sum = vec2(0.0);
  for (int k = 0; k < int(uPlan.y); k++) {
    ivec2 mode = from + ivec2(0, k);
    vec4 wave = texelFetch(uBasis, ivec2(k / 2, cell.y), 0);
    sum += texelFetch(uForce, mode, 0).rg * smoothingAt(mode) * (k % 2 == 0 ? wave.rg : wave.ba);
  }
  outColor = vec4(sum, 0.0, 1.0);
}`;

/** The blame of every step at once, from heights to modes: the gradient, still unsmoothed. */
export const FOLD = `${HEADER}${MODES}${REACH}
uniform sampler2D uSource;
uniform sampler2D uBasis;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  ivec2 unit = ivec2(uPlan.xy), mode = at % unit;
  ivec2 from = at / unit * ivec2(uPlan.x, uGrid.y) + ivec2(mode.x, 0);
  vec2 sum = vec2(0.0);
  for (int y = 0; y < int(uGrid.y); y++) {
    vec4 wave = texelFetch(uBasis, ivec2(y / 2, mode.y), 0);
    sum += texelFetch(uSource, from + ivec2(0, y), 0).rg * (y % 2 == 0 ? wave.rg : wave.ba);
  }
  outColor = vec4(sum, 0.0, 1.0);
}`;

export const MOMENTUM = `${HEADER}${MODES}${REACH}
uniform sampler2D uMomentum;
uniform sampler2D uGradient;
uniform float uKeep;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec2 gradient = texelFetch(uGradient, at, 0).rg * smoothingAt(at);
  outColor = vec4(mix(gradient, texelFetch(uMomentum, at, 0).rg, uKeep), 0.0, 1.0);
}`;

export const LEARN = `${HEADER}${MODES}${REACH}
uniform sampler2D uForce;
uniform sampler2D uMomentum;
uniform sampler2D uScale;
uniform vec3 uRate; // step size, and the two bias corrections
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  float scale = texelFetch(uScale, ivec2(stepOf(at), 0), 0).r / (uGrid.x * uGrid.y);
  vec2 move = texelFetch(uMomentum, at, 0).rg * uRate.y / sqrt(scale * uRate.z + 1e-12);
  outColor = vec4(texelFetch(uForce, at, 0).rg - uRate.x * move, 0.0, 1.0);
}`;

/**
 * Which way the gradient check goes: every step along its own gradient and the
 * next step's, each number scaled by a random weight in 0…1. With its own alone,
 * a step the adjoint left at zero would vanish from both sides of the comparison.
 */
const DIRECTION = /* glsl */ `
uniform float uSeed;
float weight(ivec2 at, float seed) {
  uvec3 v = uvec3(uvec2(at), uint(seed)) * uvec3(1664525u, 1013904223u, 374761393u);
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  return float((v.x ^ v.y) >> 8u) / 16777216.0;
}
vec2 direction(sampler2D gradient, ivec2 at) {
  ivec2 band = ivec2(uPlan.xy);
  int columns = int(uPlan.z), steps = int(uPlan.w), k = stepOf(at);
  int next = k + 1 < steps ? k + 1 : max(k - 1, 0);
  ivec2 beside = at % band + ivec2(next % columns, next / columns) * band;
  vec2 own = texelFetch(gradient, at, 0).rg + texelFetch(gradient, beside, 0).rg;
  return own * smoothingAt(at) * weight(at, uSeed);
}
`;

export const NUDGE = `${HEADER}${MODES}${REACH}${DIRECTION}
uniform sampler2D uForce;
uniform sampler2D uGradient;
uniform float uStep;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  outColor = vec4(texelFetch(uForce, at, 0).rg + uStep * direction(uGradient, at), 0.0, 1.0);
}`;

/** A visitor's hand: a round push added to the velocity at one point. */
export const STIR = `${HEADER}
uniform sampler2D uSource;
uniform vec4 uHand; // position in cells, push in cells per step
uniform float uRadius;
void main() {
  vec4 state = texelFetch(uSource, ivec2(gl_FragCoord.xy), 0);
  vec2 d = (gl_FragCoord.xy - uHand.xy) / uRadius;
  outColor = vec4(state.rg + uHand.zw * exp(-dot(d, d)), state.b, 1.0);
}`;

const SQUARE =
  "dot(texelFetch(uSource, cell, 0).rg, texelFetch(uSource, cell, 0).rg) * pow(smoothingAt(cell), 2.0)";
const INK = "texelFetch(uSource, cell, 0).b";
const WORD = "texelFetch(uTarget, cell, 0).b";

/** |∇J|² of every step. */
export const SUM_GRADIENT = sumRows(REACH, `vec4(${SQUARE})`);

/** The slope of J along the check's direction. */
export const SUM_ALONG = sumRows(
  `${REACH}${DIRECTION}`,
  "vec4(dot(texelFetch(uSource, cell, 0).rg * smoothingAt(cell), direction(uSource, cell)))",
);

/** ρ, ρρ*, ρ²: all a fit report needs. */
export const SUM_FIT = sumRows(
  "uniform sampler2D uTarget;",
  `vec4(${INK}, ${INK} * ${WORD}, ${INK} * ${INK}, 0.0)`,
);

/** J itself, from the unweighted spectrum of the error. */
export const SUM_LOSS = sumRows(
  "uniform vec4 uScales;",
  `vec4(0.5 * ${INK} * ${INK} * importance(dot(waves(mode), waves(mode)), uScales))`,
);
