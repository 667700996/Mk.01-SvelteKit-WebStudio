/** The lamp: it keeps how far off the first thing is along every ray. The rest is in shadow. */
import { createProgram, formats, type GLContext, newTexture } from "../gl";
import { WIDTH } from "./design";
import { drawNets, type Net } from "./net";
import { MIDDLE } from "./setting";

/** Points of its picture, and half of what that covers, in cells. */
const SIZE = { width: 1536, height: 768 };
const REACH = [WIDTH, (WIDTH * SIZE.height) / SIZE.width];
/** Further off than anything, for a ray that meets nothing. */
const NOTHING = 9999;

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPoint;
uniform vec2 uTurn;
uniform vec2 uReach;   // half of what the lamp's picture covers
uniform float uMiddle;
uniform float uDeep;
out float vDeep;
void main() {
  vec3 p = vec3(aPoint.x * uTurn.x + aPoint.y * uTurn.y, aPoint.y * uTurn.x - aPoint.x * uTurn.y, aPoint.z);
  vDeep = p.y;
  gl_Position = vec4(p.x / uReach.x, (p.z - uMiddle) / uReach.y, p.y / uDeep, 1.0);
}`;
/** How far from the lamp each ray first meets something. */
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in float vDeep;
out vec4 o;
void main() { o = vec4(vDeep); }`;

export function createLamp(ctx: GLContext) {
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const { rgba16f } = formats(gl);
  const texture = newTexture(gl, gl.NEAREST);
  const depth = gl.createRenderbuffer();
  const view = gl.createFramebuffer();
  ctx.track(() => {
    gl.deleteTexture(texture);
    gl.deleteRenderbuffer(depth);
    gl.deleteFramebuffer(view);
  });
  gl.texStorage2D(gl.TEXTURE_2D, 1, rgba16f.internalFormat, SIZE.width, SIZE.height);
  // A depth buffer of its own, which textures of the page do not have.
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, SIZE.width, SIZE.height);
  gl.bindFramebuffer(gl.FRAMEBUFFER, view);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const sees = { uReach: REACH, uMiddle: MIDDLE };
  return {
    texture,
    /** What a shader has to know to find a place in the picture. */
    sees,
    /** Looks at the things on the table, turned so far. */
    shine(uTurn: number[], things: Net[]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, view);
      gl.viewport(0, 0, SIZE.width, SIZE.height);
      gl.clearColor(NOTHING, 0, 0, 0);
      gl.clearDepth(1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      drawNets(ctx, program, { ...sees, uTurn, uDeep: 2 * WIDTH }, things);
    },
  };
}
