/**
 * How a drum looks. The first pass sums the modes of every skin into its height, and the second
 * draws the letters from that, with lines of equal height, light on the slopes, and sand.
 */
import { readTokens, rotateHue } from "../color";
import { createPass, type GLContext } from "../gl";
import { MODES } from "./drum-lettering";

/** Four modes to a texel. */
export const TILES = MODES / 4;

const HEIGHT = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uModes;  // tiles of four modes each
uniform sampler2D uOwner;  // which skin a cell belongs to, plus one
uniform sampler2D uState;  // the displacement of every mode of every skin, now
uniform vec2 uGrid;
uniform float uColumns;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 cell = vUv * uGrid;
  int skin = int(texelFetch(uOwner, ivec2(cell), 0).r * 255.0 + 0.5) - 1;
  if (skin < 0) { outColor = vec4(0.0); return; }
  vec2 atlas = vec2(textureSize(uModes, 0));
  float sum = 0.0;
  for (int t = 0; t < ${TILES}; t++) {
    vec2 tile = vec2(t % int(uColumns), t / int(uColumns)) * uGrid;
    sum += dot(texture(uModes, (tile + clamp(cell, 0.5, 1e5)) / atlas), texelFetch(uState, ivec2(t, skin), 0));
  }
  outColor = vec4(sum, texelFetch(uState, ivec2(${TILES}, skin), 0).r, 0.0, 1.0);
}`;

const SKIN = `#version 300 es
precision highp float;
uniform sampler2D uHeight;
uniform sampler2D uLetters;
uniform sampler2D uDrawn;  // the letters before they were bent
uniform vec3 uRule;
uniform float uBent;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uUp;
uniform vec3 uDown;
uniform float uSand;  // 1 to look at one mode: grains gather where it stands still
uniform float uPulse; // the phase of that mode
uniform vec2 uPixels;
in vec2 vUv;
out vec4 outColor;
float grain(vec2 p) {
  uvec2 v = uvec2(p) * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u;
  return float(v.x >> 8u) / 16777216.0;
}
void main() {
  vec2 at = vec2(vUv.x, 1.0 - vUv.y), texel = 1.0 / vec2(textureSize(uHeight, 0));
  float letter = smoothstep(0.35, 0.65, texture(uLetters, at).a);
  // Where the old letter ends within a pixel of here.
  vec2 px = 0.75 / uPixels;
  float a = texture(uDrawn, at + px).a, b = texture(uDrawn, at - px).a;
  float c = texture(uDrawn, at + vec2(px.x, -px.y)).a, d = texture(uDrawn, at - vec2(px.x, -px.y)).a;
  float thread = uBent * (max(max(a, b), max(c, d)) - min(min(a, b), min(c, d)));
  if (letter == 0.0) { outColor = vec4(mix(uPaper, uRule, thread), 1.0); return; }
  vec2 here = texture(uHeight, at).rg;
  vec2 slope = vec2(texture(uHeight, at + vec2(texel.x, 0.0)).r - texture(uHeight, at - vec2(texel.x, 0.0)).r,
                    texture(uHeight, at + vec2(0.0, texel.y)).r - texture(uHeight, at - vec2(0.0, texel.y)).r);
  float still = here.r, z = still * mix(1.0, uPulse, uSand);
  slope *= mix(1.0, uPulse, uSand);
  float size = abs(z) / (0.6 + abs(z));
  vec3 color = mix(uInk, z > 0.0 ? uUp : uDown, min(1.0, 1.5 * size));
  // Lines of equal height, as on a map, so that a swell shows its shape and not only its place.
  float rung = sign(z) * size * 7.0, thin = fwidth(rung);
  float line = 1.0 - smoothstep(0.0, 1.5, abs(fract(rung - 0.5) - 0.5) / max(thin, 1e-4));
  color = mix(color, uPaper, line * 0.35 * smoothstep(0.02, 0.2, abs(z)) * (1.0 - uSand));
  vec3 normal = normalize(vec3(-slope * 2.2, 1.0));
  color += vec3(0.55) * pow(max(0.0, dot(normal, normalize(vec3(-0.45, -0.6, 0.66)))), 12.0) * min(1.0, 4.0 * length(slope));
  float dust = step(grain(floor(at * uPixels / 1.5)), 0.95 * exp(-still * still * 60.0));
  color = mix(color, uPaper, uSand * dust * 0.92);
  color = mix(uPaper, mix(mix(uPaper, uInk, 0.18), color, here.g), letter);
  outColor = vec4(mix(color, uRule, thread), 1.0);
}`;

/** The colours of the page, as the second pass knows them. Down is the accent, a third of the wheel on. */
export function colorsOf(canvas: HTMLCanvasElement) {
  const { paper, ink, accent, rule } = readTokens(canvas, {
    paper: "--bg-raised",
    ink: "--fg",
    accent: "--accent",
    rule: "--line-control",
  });
  return { uPaper: paper, uInk: ink, uUp: accent, uDown: rotateHue(accent, 78), uRule: rule };
}
export type Colors = ReturnType<typeof colorsOf>;

export const createPasses = (ctx: GLContext) => ({
  height: createPass(ctx, HEIGHT),
  skin: createPass(ctx, SKIN),
});
export type Passes = ReturnType<typeof createPasses>;
