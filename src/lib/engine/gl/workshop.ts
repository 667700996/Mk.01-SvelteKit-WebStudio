/**
 * Flat parts on a table in the sun. A machine is a pile of plates and pins: each is an outline with a
 * height, cut once, and then only moved and turned.
 *
 * Paper and wood take the light alike from everywhere. Metal is brushed: every scratch is a thin
 * mirror, which throws the light to all sides but along itself. So an arm flares up and goes dark
 * again as it turns, and on the end of a pin stands a cross of light that stays where it is.
 */
import type { Point } from "../ground/planar";
import type { RGB } from "../color";
import type { Palette } from "../stage";
import { type Camera, eyeOf, lensOf, SEEN } from "../view";
import { createProgram, type GLContext, give } from "./index";
import { columns, createShade, SUNLIT, turned } from "./shade";

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPoint;
layout(location = 1) in vec3 aNormal;
uniform vec4 uPlace;            // cosine, sine, x, y
uniform float uHeight;
uniform mat3 uSun;
uniform float uReach;
uniform bool uCast;
${SEEN}
out vec3 vNormal, vShade, vPlace;
out vec2 vOwn;
void main() {
  vec3 p = vec3(aPoint.xy * mat2(uPlace.x, -uPlace.y, uPlace.y, uPlace.x) + uPlace.zw, aPoint.z + uHeight);
  vNormal = vec3(aNormal.xy * mat2(uPlace.x, -uPlace.y, uPlace.y, uPlace.x), aNormal.z);
  vPlace = p;
  vOwn = aPoint.xy;
  // A little off its own surface, or it would lie half in its own shadow.
  vec3 sun = uSun * (p + (uCast ? 0.0 : 0.9) * vNormal - uMiddle) / uReach;
  vShade = sun * 0.5 + 0.5;
  gl_Position = uCast ? vec4(sun.xy, -sun.z, 1.0) : seen(p);
  if (uCast) vShade.z = 0.0;
}`;
/**
 * Farther out than the picture reaches, everything fades into the table. So a part that is a hundred
 * metres long goes off into the distance, and is not cut off.
 */
export const MIST = /* glsl */ `
float misty(vec2 place, vec4 mist) {
  return smoothstep(mist.z, mist.w, distance(place, mist.xy));
}`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vShade, vPlace;
in vec2 vOwn;
uniform vec3 uTint, uPaper, uToSun, uEye, uLamp;
uniform vec4 uPlace, uMist;     // mist: middle, where it begins, where all is gone
uniform bool uCast, uGround;
uniform float uDark;
uniform float uGrain;           // 0 none, 1 along the part, 2 round its own middle
out vec4 o;
${SUNLIT}
${MIST}
float scratches(float across) {
  float wide = fwidth(across);
  float a = fract(sin(floor(across) * 12.9898) * 43758.5453), b = fract(sin(floor(across + 1.0) * 12.9898) * 43758.5453);
  return mix(mix(a, b, fract(across)), 0.5, smoothstep(0.3, 1.0, wide));
}
// How much of a light comes off the scratches: all of it at right angles to them, none along them.
float flare(vec3 along, vec3 n, vec3 eye, vec3 light, float sharp) {
  vec3 h = normalize(light + eye);
  float a = dot(along, h);
  return pow(max(0.0, 1.0 - a * a), sharp) * smoothstep(0.0, 0.4, dot(n, h));
}
void main() {
  if (uCast) { o = vec4(1.0); return; }
  vec3 n = normalize(vNormal);
  float gone = misty(vPlace.xy, uMist);
  float towards = max(0.0, dot(n, uToSun)), sun = mix(sunlit(vShade, 0.0045, 0.0012), 1.0, gone);
  if (uGround) {
    o = vec4(uPaper * mix(uDark > 0.5 ? 0.45 : 0.8, 1.0, sun), 1.0);
    return;
  }
  float light = 0.42 + 0.14 * n.z + 0.5 * towards * sun;
  vec3 lit = uTint * light;
  if (uGrain > 0.5) {
    vec3 eye = normalize(uEye - vPlace);
    vec2 way = uGrain < 1.5 ? vec2(1.0, 0.0) : normalize(vec2(-vOwn.y, vOwn.x) + 1e-5);
    vec3 along = normalize(vec3(way.x * uPlace.xy + way.y * vec2(-uPlace.y, uPlace.x), 0.0));
    float fine = scratches(uGrain < 1.5 ? vOwn.y * 5.0 : length(vOwn) * 6.0) - 0.5;
    along = normalize(along + 0.06 * fine * n);
    // The sun, a lamp over the table, and the sky.
    float shine = (0.3 + 0.7 * sun) * flare(along, n, eye, uToSun, 26.0);
    // So near that it is seen in another place of every part.
    vec3 lamp = normalize(uLamp - vPlace);
    shine += 0.7 * flare(along, n, eye, lamp, 60.0) + 0.45 * flare(along, n, eye, lamp, 7.0);
    float edge = 1.0 - n.z * n.z;
    shine += 0.6 * edge * smoothstep(0.1, 0.9, dot(n, normalize(vec3(-0.35, 0.75, 0.6))));
    lit = mix(uTint * (light * (0.8 + 0.12 * fine)), mix(uTint, vec3(1.0), 0.6), 0.8 * (1.0 - exp(-1.3 * shine)));
  }
  o = vec4(mix(lit, uPaper, gone), 1.0);
}`;

/** Triangles of a block that belong together. */
export interface Solid {
  vao: WebGLVertexArrayObject;
  from: number;
  count: number;
}
/** A solid in its place: turned about its own origin, moved, and lifted. */
export interface Piece {
  solid: Solid;
  tint: RGB;
  x?: number;
  y?: number;
  turned?: number;
  height?: number;
  /** Lies on the paper, and throws no shadow. */
  flat?: boolean;
  /** It is of metal: brushed along its own x axis, or turned on a lathe about its own middle. */
  grain?: "along" | "round";
}

/** To the left around what is inside. */
function leftwards(rim: readonly Point[]): readonly Point[] {
  const area = rim.reduce((sum, [x, y], i) => {
    const [u, v] = rim[(i + 1) % rim.length];
    return sum + x * v - u * y;
  }, 0);
  return area > 0 ? rim : rim.slice().reverse();
}

/**
 * The sides of an outline that runs to the left around what is inside, with the upper edge taken off
 * as wide as `bevel`. Returns what is left of the outline at the top.
 */
function wall(
  into: number[],
  ring: readonly Point[],
  low: number,
  high: number,
  bevel: number,
): Point[] {
  const many = ring.length;
  const out = ring.map(([x, y], i): Point => {
    const [u, v] = ring[(i + 1) % many];
    const size = Math.hypot(u - x, v - y) || 1;
    return [(v - y) / size, (x - u) / size];
  });
  const top = ring.map(([x, y], i): Point => {
    const [[ax, ay], [bx, by]] = [out[(i + many - 1) % many], out[i]];
    const part = bevel / Math.max(0.3, 1 + ax * bx + ay * by);
    return [x - part * (ax + bx), y - part * (ay + by)];
  });
  const face = (corners: readonly (readonly [Point, number])[], normal: readonly number[]) => {
    for (const i of [0, 1, 2, 0, 2, 3]) into.push(...corners[i][0], corners[i][1], ...normal);
  };
  ring.forEach((a, i) => {
    const j = (i + 1) % many;
    const [nx, ny] = out[i];
    const edge = high - bevel;
    face([[a, low], [ring[j], low], [ring[j], edge], [a, edge]], [nx, ny, 0]); // prettier-ignore
    if (!bevel) return;
    const half = Math.SQRT1_2;
    face([[a, edge], [ring[j], edge], [top[j], high], [top[i], high]], [half * nx, half * ny, half]); // prettier-ignore
  });
  return top;
}

/** An outline with a top and sides. From `middle` all of the outline has to be seen. */
export function prism(
  into: number[],
  middle: Point,
  rim: readonly Point[],
  low: number,
  high: number,
  bevel = 0,
) {
  const top = wall(into, leftwards(rim), low, high, bevel);
  top.forEach((a, i) => {
    const b = top[(i + 1) % top.length];
    for (const p of [middle, a, b]) into.push(...p, high, 0, 0, 1);
  });
}

/** The same with a window in it. From `middle`, which is in the window, both outlines have to be seen. */
export function frame(
  into: number[],
  middle: Point,
  rim: readonly Point[],
  window: readonly Point[],
  low: number,
  high: number,
  bevel = 0,
) {
  const angleOf = ([x, y]: Point) => Math.atan2(y - middle[1], x - middle[0]);
  const angles = [...rim, ...window]
    .map(angleOf)
    .toSorted((a, b) => a - b)
    .filter((angle, i, all) => !i || angle - all[i - 1] > 1e-6);
  /** Where the outline is met in this direction. */
  const met = (ring: readonly Point[], angle: number): Point => {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    for (let i = 0; i < ring.length; i++) {
      const [[ax, ay], [bx, by]] = [ring[i], ring[(i + 1) % ring.length]].map(([x, y]) => [
        x - middle[0],
        y - middle[1],
      ]);
      const [sideA, sideB] = [c * ay - s * ax, c * by - s * bx];
      if (sideA > 1e-9 || sideB < -1e-9 || sideB - sideA < 1e-12) continue;
      const share = Math.min(1, Math.max(0, -sideA / (sideB - sideA)));
      const long = c * (ax + share * (bx - ax)) + s * (ay + share * (by - ay));
      if (long > 0) return [middle[0] + c * long, middle[1] + s * long];
    }
    return middle;
  };
  const [outer, inner] = [rim, window].map((ring) => {
    const left = leftwards(ring);
    return angles.map((angle) => met(left, angle));
  });
  const top = wall(into, outer, low, high, bevel);
  // Seen from the metal, the window runs the other way round.
  const hole = wall(into, inner.toReversed(), low, high, bevel).toReversed();
  top.forEach((a, i) => {
    const j = (i + 1) % top.length;
    for (const p of [a, top[j], hole[j], a, hole[j], hole[i]]) into.push(...p, high, 0, 0, 1);
  });
}

/** Its middle, where it begins, and where nothing is left to be seen. */
export type Mist = readonly [x: number, y: number, from: number, to: number];
const NO_MIST: Mist = [0, 0, 1e9, 2e9];

export interface Block {
  /** Cuts new parts, in place of all that were cut before. Each adds points and normals. */
  cut(parts: Record<string, (into: number[]) => void>): Record<string, Solid>;
}

const mix = (a: RGB, b: RGB, part: number): RGB => [
  a[0] + part * (b[0] - a[0]),
  a[1] + part * (b[1] - a[1]),
  a[2] + part * (b[2] - a[2]),
];

/** Woods and metals in the colours of the page. */
export function tintsOf({ uPaper, uInk, uDark }: Palette) {
  const tint = (light: number, dark: number) => mix(uPaper, uInk, uDark ? dark : light);
  return {
    base: tint(0.02, 0.1),
    bed: tint(0.2, 0.2),
    page: uDark ? tint(0, 0.05) : ([1.5, 1.5, 1.5] as RGB),
    metal: tint(0.45, 0.42),
    steel: tint(0.3, 0.55),
    bright: tint(0.72, 0.8),
  };
}

const TURNED = turned(Math.PI + 0.75, 0.9);

export function createWorkshop(ctx: GLContext, sun = TURNED) {
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const shade = createShade(ctx);
  const draw = (pieces: readonly Piece[]) => {
    for (const { solid, tint, grain, x = 0, y = 0, turned = 0, height = 0 } of pieces) {
      if (!solid.count) continue;
      const uGrain = grain ? { along: 1, round: 2 }[grain] : 0;
      gl.bindVertexArray(solid.vao);
      const uPlace = [Math.cos(turned), Math.sin(turned), x, y];
      give(gl, program, { uTint: tint, uPlace, uHeight: height, uGrain });
      gl.drawArrays(gl.TRIANGLES, solid.from, solid.count);
    }
  };

  return {
    block(): Block {
      const [vao, buffer] = [gl.createVertexArray()!, gl.createBuffer()];
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindVertexArray(null);
      ctx.track(() => {
        gl.deleteVertexArray(vao);
        gl.deleteBuffer(buffer);
      });
      return {
        cut(parts) {
          const points: number[] = [];
          const solids = Object.entries(parts).map(([name, build]): [string, Solid] => {
            const from = points.length / 6;
            build(points);
            return [name, { vao, from, count: points.length / 6 - from }];
          });
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
          return Object.fromEntries(solids);
        },
      };
    },

    /**
     * Draws the ground and the pieces on it. The sun's picture takes in all that is nearer to the
     * middle than `reach`. Without mist, everything can be seen as far as the eye goes.
     */
    render(
      canvas: HTMLCanvasElement,
      camera: Camera,
      palette: Palette,
      { ground, reach, mist = NO_MIST }: { ground: Solid; reach: number; mist?: Mist },
      pieces: readonly Piece[],
    ) {
      program.use();
      const shared = {
        ...lensOf(camera),
        uSun: columns(sun),
        uToSun: sun[2],
        uReach: reach,
        uPaper: palette.uPaper,
        uDark: palette.uDark,
        uMist: mist,
        uEye: eyeOf(camera),
        uLamp: [camera.middle[0] - 0.35 * reach, camera.middle[1] + 0.9 * reach, 0.8 * reach],
      };
      give(gl, program, { ...shared, uCast: true, uGround: false });
      gl.enable(gl.DEPTH_TEST);
      gl.activeTexture(gl.TEXTURE0);
      shade.cast(() => draw(pieces.filter(({ flat }) => !flat)));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1i(program.uniforms.uShade, 0);
      give(gl, program, { uCast: false, uGround: true });
      draw([{ solid: ground, tint: palette.uPaper }]);
      give(gl, program, { uGround: false });
      draw(pieces);
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
