/**
 * Sixteen thousand particles on orbital shells in one instanced call: a four-vertex strip for each.
 * (Instancing a single POINT is a slow path on ANGLE's Metal backend, and its size is limited.)
 *
 * The GPU keeps four random numbers of a particle: shell, phase, spectral band, jitter. Its
 * position is a closed-form function of time and the live FFT: a frame uploads 256 bytes.
 */
import { readTokens, rotateHue, type RGB } from "../color";
import { createGL, createInstances, createProgram, newTexture } from "../gl";
import { mulberry32 } from "../random";
import { createSurface } from "../surface";

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec4 aSeed; // shell, phase, band, jitter — all 0…1

uniform sampler2D uSpectrum;
uniform float uTime;
uniform float uPulse;
uniform float uAspect;
uniform float uScale;
uniform vec2 uView;     // yaw, pitch

uniform vec2 uViewport;  // device pixels

out float vEnergy;
out float vBand;
out float vDepth;
out vec2 vCorner;

// How much a loud band and a kick swell a particle: a share of its size, and of its orbit.
const vec2 SWELL = vec2(2.6, 0.6);
const vec2 WIDEN = vec2(0.22, 0.08);

mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, s, 0, -s, c); }
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0, -s, 0, 1, 0, s, 0, c); }

void main() {
  float shell = aSeed.x;
  float band = aSeed.z;
  // Bass in the core, air at the rim: the spectrum is laid out like a solar system.
  float energy = texture(uSpectrum, vec2(0.01 + pow(band, 1.7) * 0.7, 0.5)).r;

  // Kepler's third law, loosely: inner shells orbit faster.
  float speed = 0.55 * pow(0.15 + shell, -1.5) * (0.7 + aSeed.w * 0.6) * 0.12;
  float angle = aSeed.y * 6.2831853 + uTime * speed;
  float radius = mix(0.16, 1.0, shell) * (1.0 + energy * WIDEN.x + uPulse * WIDEN.y * (1.0 - shell));

  vec3 p = vec3(cos(angle) * radius, 0.0, sin(angle) * radius);
  p.y = sin(angle * 3.0 + aSeed.w * 6.2831853) * 0.05 * (0.3 + energy);

  // Each band orbits on its own inclined plane; together they read as a sphere of rings.
  float inclination = (band - 0.5) * 1.1 + (aSeed.w - 0.5) * 0.12;
  p = rotY(uView.x) * rotX(uView.y) * rotX(inclination) * p;

  float depth = p.z + 2.6;
  vec2 screen = p.xy / depth * 2.2;
  screen.x /= uAspect;

  // The strip's corners come from gl_VertexID: no vertex buffer for the quad at all.
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  float size = uScale * (1.0 + energy * SWELL.x + uPulse * SWELL.y * (1.0 - shell)) / depth;
  gl_Position = vec4(screen + corner * size / uViewport, 0.0, 1.0);
  vCorner = corner;

  vEnergy = energy;
  vBand = band;
  vDepth = depth;
}`;

const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform vec3 uLow;
uniform vec3 uHigh;
uniform vec3 uHot;
uniform float uDark;
in float vEnergy;
in float vBand;
in float vDepth;
in vec2 vCorner;
out vec4 outColor;

// Cover of a particle whose band is silent, and of a loud one: on light paper, and in the dark.
const vec2 ON_LIGHT = vec2(0.62, 1.0);
const vec2 IN_DARK = vec2(0.5, 1.0);

void main() {
  float d = length(vCorner) * 0.5;
  float alpha = smoothstep(0.5, 0.05, d);
  if (alpha <= 0.0) discard;
  vec3 color = mix(uLow, uHigh, vBand);
  color = mix(color, uHot, smoothstep(0.45, 1.0, vEnergy));
  // The far side is fainter, and never gone.
  float fog = clamp(1.7 - vDepth * 0.36, 0.45, 1.0);
  vec2 cover = mix(ON_LIGHT, IN_DARK, uDark);
  float a = alpha * fog * mix(cover.x, cover.y, smoothstep(0.0, 0.5, vEnergy));
  // Premultiplied output: additive in the dark, ink-on-paper in the light.
  outColor = vec4(color * a, a);
}`;

const MIN_PARTICLES = 1024;
const START_PARTICLES = 4096;
/** Across a particle in a silent band, in pixels, a unit away from the eye. */
const SIZE = 7.5;

/** What the ring moves to while nothing plays: swells that run outwards through the bands, as sharp
 * as a voice would be, and weaker towards the air. Of a band, and the seconds gone by. */
const LOUD = 190;
const silence = (band: number, seconds: number) => {
  const swell = 0.5 + 0.5 * Math.sin(band * 0.075 - seconds * 0.9);
  return Math.round(LOUD * swell ** 3 * Math.exp(-band / 210));
};

export interface OrbitScene {
  pulse(): void;
  destroy(): void;
}

export function createOrbitScene(
  canvas: HTMLCanvasElement,
  spectrum: () => Uint8Array | null,
  {
    count = 16384,
    onStats,
  }: { count?: number; onStats?: (fps: number, particles: number) => void } = {},
): OrbitScene {
  const ctx = createGL(canvas, { antialias: false });
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const u = program.uniforms;

  // Instance attributes: four floats per particle, generated once from a fixed seed.
  const random = mulberry32(0x5eed);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const shell = Math.sqrt(random());
    seeds.set([shell, random(), Math.min(0.999, shell * 0.8 + random() * 0.2), random()], i * 4);
  }
  const { vao, buffer } = createInstances(ctx, [4]);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

  // The spectrum: 256 bytes, re-uploaded each frame into a 256×1 R8 texture.
  const bins = 256;
  const idle = new Uint8Array(bins);
  const texture = newTexture(gl);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, bins, 1, 0, gl.RED, gl.UNSIGNED_BYTE, idle);
  ctx.track(() => gl.deleteTexture(texture));

  let palette = {
    bg: [1, 1, 1] as RGB,
    low: [0, 0, 0] as RGB,
    high: [0, 0, 0] as RGB,
    hot: [0, 0, 0] as RGB,
    dark: 0,
  };
  let pulse = 0;
  // Begin at a quarter, so a weak GPU never opens on its heaviest frame. A strong one is full in ~2
  // s.
  let active = Math.min(count, START_PARTICLES);
  let healthy = 0;
  const view = { yaw: 0.4, pitch: 0.42, targetYaw: 0.4, targetPitch: 0.42 };

  const surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const t = readTokens(canvas, { bg: "--bg-raised", fg: "--fg", accent: "--accent" });
      const dark = t.bg[0] + t.bg[1] + t.bg[2] < 1.5 ? 1 : 0;
      palette = {
        bg: t.bg,
        low: rotateHue(t.accent, -34),
        high: rotateHue(t.accent, 52),
        hot: dark ? t.fg : t.accent,
        dark,
      };
    },
    // Adaptive quality: the seeds are i.i.d., so the first n instances are a uniform
    // subsample. Halve n while frames miss their budget; double it with sustained headroom.
    stats(fps) {
      if (fps < 45 && active > MIN_PARTICLES) active = Math.max(MIN_PARTICLES, active >> 1);
      else if (fps >= 58 && active < count && ++healthy >= 2) {
        active = Math.min(count, active << 1);
        healthy = 0;
      }
      if (fps < 58) healthy = 0;
      onStats?.(fps, active);
    },
    frame({ dt, elapsed, reduced }) {
      const live = spectrum();
      if (!live) {
        // Silence still breathes.
        for (let i = 0; i < bins; i++) idle[i] = silence(i, elapsed);
      }
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, bins, 1, gl.RED, gl.UNSIGNED_BYTE, live ?? idle);

      pulse *= Math.exp(-dt * 7);
      view.yaw += (view.targetYaw - view.yaw) * Math.min(1, dt * 4);
      view.pitch += (view.targetPitch - view.pitch) * Math.min(1, dt * 4);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(palette.bg[0], palette.bg[1], palette.bg[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      if (palette.dark) gl.blendFunc(gl.ONE, gl.ONE);
      else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      program.use();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(u.uSpectrum, 0);
      gl.uniform1f(u.uTime, elapsed);
      gl.uniform1f(u.uPulse, pulse);
      gl.uniform1f(u.uAspect, gl.drawingBufferWidth / gl.drawingBufferHeight);
      gl.uniform1f(u.uScale, surface.size.dpr * SIZE);
      gl.uniform2f(u.uViewport, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.uniform2f(u.uView, view.yaw + elapsed * 0.04, view.pitch);
      gl.uniform3fv(u.uLow, palette.low);
      gl.uniform3fv(u.uHigh, palette.high);
      gl.uniform3fv(u.uHot, palette.hot);
      gl.uniform1f(u.uDark, palette.dark);
      gl.bindVertexArray(vao);
      // A picture that stands still is drawn once, and can have all of them.
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, reduced && !live ? count : active);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);

      // Reduced motion: draw when the music or the visitor changes something, then rest.
      return !reduced || !!live || pulse > 0.01;
    },
  });

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    view.targetYaw = 0.4 + ((event.clientX - rect.left) / rect.width - 0.5) * 1.2;
    view.targetPitch = 0.42 + ((event.clientY - rect.top) / rect.height - 0.5) * 0.7;
    surface.wake();
  };
  canvas.addEventListener("pointermove", onMove);

  return {
    pulse() {
      pulse = 1;
      surface.wake();
    },
    destroy() {
      canvas.removeEventListener("pointermove", onMove);
      surface.destroy();
      ctx.dispose();
    },
  };
}
