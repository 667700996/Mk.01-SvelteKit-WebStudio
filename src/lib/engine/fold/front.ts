/**
 * Which paper is to be seen on the way. The way from flat to folded is a drawing: the paper in it bends and
 * gives, but nothing keeps one part from going through another, and from halfway on some do. How it all
 * ends is known, though: what is to lie on top. So the scene is looked at twice. The first look finds what
 * is nearest at each point of the picture. In the second, all that is hardly further away than that is
 * shown by its place in the finished stack, and not by its depth: what will lie on top is on top.
 *
 * That holds for paper that already shows the side that it will show in the end. A flap that has yet to
 * turn over may well hide what it is to lie under. When all has turned, one look is enough: what counts is
 * the order alone, and what is drawn from the top down hides the rest before it costs anything.
 */
import { createPass, type GLContext } from "../gl";

export interface Front {
  /** The first look, with the scene's own program: what is nearest, and whether it shows its last side. */
  near(width: number, height: number, draw: () => void): void;
  /** After it, what is to be seen at each point, before any of it gets its light. */
  choose(draw: () => void): void;
}

export function createFront(ctx: GLContext): Front {
  const { gl, track } = ctx;
  const [nearest, turned, swinging, chosen] = [0, 1, 2, 3].map(() => gl.createTexture()!);
  const [seen, sifted, shown] = [0, 1, 2].map(() => gl.createFramebuffer()!);
  const sift = createPass(ctx, SIFT);
  // The scene has its own textures in the first two places.
  sift.program.use();
  gl.uniform1i(sift.program.uniforms.uNearest, 2);
  gl.uniform1i(sift.program.uniforms.uTurned, 3);
  let [width, height] = [0, 0];
  const fit = (wide: number, high: number) => {
    if (wide === width && high === height) return;
    [width, height] = [wide, high];
    gl.activeTexture(gl.TEXTURE2);
    for (const [texture, inside, format, type] of [
      [nearest, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT],
      [turned, gl.R8, gl.RED, gl.UNSIGNED_BYTE],
      [swinging, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT],
      [chosen, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT],
    ] as const) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, inside, width, height, 0, format, type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    }
    const { FRAMEBUFFER, DEPTH_ATTACHMENT, COLOR_ATTACHMENT0, TEXTURE_2D } = gl;
    gl.bindFramebuffer(FRAMEBUFFER, seen);
    gl.framebufferTexture2D(FRAMEBUFFER, DEPTH_ATTACHMENT, TEXTURE_2D, nearest, 0);
    gl.framebufferTexture2D(FRAMEBUFFER, COLOR_ATTACHMENT0, TEXTURE_2D, turned, 0);
    gl.bindFramebuffer(FRAMEBUFFER, sifted);
    gl.framebufferTexture2D(FRAMEBUFFER, DEPTH_ATTACHMENT, TEXTURE_2D, swinging, 0);
    gl.bindFramebuffer(FRAMEBUFFER, shown);
    gl.framebufferTexture2D(FRAMEBUFFER, DEPTH_ATTACHMENT, TEXTURE_2D, chosen, 0);
  };
  track(() => {
    for (const texture of [nearest, turned, swinging, chosen]) gl.deleteTexture(texture);
    for (const framebuffer of [seen, sifted, shown]) gl.deleteFramebuffer(framebuffer);
  });
  /** The third place and those after it. What is drawn into may not be read. */
  const use = (...textures: (WebGLTexture | null)[]) => {
    textures.forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE2 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.activeTexture(gl.TEXTURE0);
  };
  const into = (framebuffer: WebGLFramebuffer, draw: () => void) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  return {
    near(wide, high, draw) {
      fit(wide, high);
      use(null, null, null);
      into(seen, draw);
      use(nearest, null, null);
    },
    choose(draw) {
      use(nearest, turned, null);
      gl.depthFunc(gl.ALWAYS);
      sift.run({ framebuffer: sifted, width, height });
      gl.depthFunc(gl.LESS);
      use(nearest, swinging, null);
      into(shown, draw);
      use(nearest, swinging, chosen);
    },
  };
}

/** From here on every part shows its last side, and the order of the layers is all that counts. */
export const SETTLED = 0.85;

/**
 * Until then, how far one sheet may be inside another: nothing up to the middle, then as far as flaps go
 * that swing past each other, and in the end as far as the packet is high.
 */
export const depthAt = (share: number) =>
  SWINGING * Math.min(1, Math.max(0, (share - 0.45) / 0.2)) +
  (LYING - SWINGING) * Math.min(1, Math.max(0, (share - 0.72) / (SETTLED - 0.72)));
const SWINGING = 2;
const LYING = 8;

/**
 * An edge may be the nearest at one point and at none beside it. So each point goes by the third deepest of
 * five, itself and the four around it. Paper that has yet to turn counts as nothing.
 */
const SIFT = /* glsl */ `#version 300 es
precision highp float;
uniform highp sampler2D uNearest, uTurned;
void main() {
  float most[3] = float[3](0.0, 0.0, 0.0);
  for (int i = 0; i < 5; i++) {
    ivec2 there = ivec2(gl_FragCoord.xy) + ivec2[5](ivec2(0), ivec2(1, 0), ivec2(0, 1), ivec2(-1, 0), ivec2(0, -1))[i];
    float deep = texelFetch(uTurned, there, 0).r > 0.5 ? texelFetch(uNearest, there, 0).r : 0.0;
    if (deep > most[0]) most = float[3](deep, most[0], most[1]);
    else if (deep > most[1]) most = float[3](most[0], deep, most[1]);
    else if (deep > most[2]) most[2] = deep;
  }
  gl_FragDepth = most[2];
}`;

/** The nearer half of all depths is kept for paper that is shown by its place. */
export const BY_PLACE = /* glsl */ `
uniform float uPlaces;
uniform bool uSettled;
float depthOf(float place, float over) { return 0.5 - 0.5 * (place + 0.5 * over) / (uPlaces + 1.0); }`;

/** For the fragment shader of anything on the table. \`over\` puts a line on the paper that it belongs to. */
export const FRONT = /* glsl */ `
${BY_PLACE}
uniform highp sampler2D uNearest, uSwinging, uChosen;
uniform float uDepth;
/** Paper that is seen from the edge is as good as turned. */
bool isTurned(float place, vec3 normal, vec3 toEye) {
  return place != 0.0 && sign(place) * dot(normal, toEye) > -0.25 * length(toEye);
}
float away(float z) { return 2.0 / (2.002 - 2.0 * z); }
bool isClose(bool turned) {
  if (uSettled) return true;
  if (uDepth <= 0.0 || !turned) return false;
  float deep = texelFetch(uSwinging, ivec2(gl_FragCoord.xy), 0).r;
  return deep > 0.0 && away(gl_FragCoord.z) - away(deep) < uDepth;
}
/** Whether paper is nearer than this. */
bool isBehind() { return gl_FragCoord.z > texelFetch(uNearest, ivec2(gl_FragCoord.xy), 0).r; }
float shownAt(float place, bool close, float over) {
  return close ? depthOf(place, over) : 0.5 + 0.5 * gl_FragCoord.z - 3e-7 * over;
}
/** Whether something else was chosen to be seen here. */
bool isCovered(float deep) { return uDepth > 0.0 && deep > texelFetch(uChosen, ivec2(gl_FragCoord.xy), 0).r + 1e-7; }`;
