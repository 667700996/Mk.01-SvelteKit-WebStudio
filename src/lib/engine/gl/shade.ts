/**
 * The picture that the sun takes of a scene: whatever is not in it stands in the shade. A scene draws
 * itself once as the sun sees it, and then asks for every point how much of the sun gets there.
 */
import type { GLContext } from "./index";

const SIZE = 2048;

export interface Shade {
  texture: WebGLTexture;
  /** Draws what stands in the sun, with the scene's own program. */
  cast(draw: () => void): void;
}

export function createShade(ctx: GLContext): Shade {
  const { gl } = ctx;
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ])
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  ctx.track(() => {
    gl.deleteTexture(texture);
    gl.deleteFramebuffer(framebuffer);
  });
  return {
    texture,
    cast(draw) {
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.viewport(0, 0, SIZE, SIZE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      draw();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    },
  };
}

/**
 * How much of the sun reaches a point, given its place in the sun's picture from 0 to 1. The picture's
 * depth runs away from the sun. Past its edge nothing stands in the light.
 */
export const SUNLIT = /* glsl */ `
uniform highp sampler2DShadow uShade;
float sunlit(vec3 place, float blur, float bias) {
  if (any(greaterThan(abs(place - 0.5), vec3(0.5)))) return 1.0;
  float sum = 0.0;
  float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < 12; i++) {
    float r = blur * sqrt((float(i) + 0.5) / 12.0), a = turn + float(i) * 2.39996;
    sum += texture(uShade, vec3(place.xy + r * vec2(cos(a), sin(a)), 1.0 - place.z - bias));
  }
  return sum / 12.0;
}`;

/** Turned about the upright axis, and then tipped back. Rows: right, up, towards the viewer. */
export const turned = (yaw: number, pitch: number) => {
  const [c, s, d, t] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return [
    [c, s, 0],
    [-s * t, c * t, d],
    [s * d, -c * d, t],
  ];
};
/** For GLSL, which wants columns. */
export const columns = (rows: number[][]) => [0, 1, 2].flatMap((k) => rows.map((row) => row[k]));
