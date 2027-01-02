/**
 * Life, with time for a third dimension. Each generation is a layer of cubes, the newest in front and
 * the ones before it behind, so that a pattern's history is a solid, and the word a layer in it.
 *
 * How a cube looks is read off its cell. It stands out further, and so catches more light, the more
 * live neighbours it has, or in a garden the more pasts were left when it grew; its colour deepens with every generation it lives; its edges shine where
 * nobody is next to it; and a younger layer throws its shade on the one behind.
 */
import { createProgram, give, type GLContext } from "../gl";
import { framed } from "../view";
import type { Palette } from "../stage";
import { FINE, NUMBERS, type History } from "./history";

/** Layers of the past that stay in sight. */
const TRAIL = 26;
/** Layers before the word that always have room in the picture. */
const DEEPEST = 12;
/** How thick a layer is, in cells. */
const THICK = 0.86;
/** Triangles of a cube, in corners. */
const CORNERS = 36;

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in ivec3 aCell;   // column, row, generation
layout(location = 1) in ivec4 aLife;   // generations alive, neighbours, those one generation on, height
uniform float uNow, uReach, uTrail, uAspect;
uniform vec2 uMiddle, uTurn, uTilt;    // of the word; cosine and sine
uniform vec4 uView;                    // half of the height at the word, distance, middle
flat out vec3 vNormal;
flat out float vAge, vWord, vLived, vHigh;
flat out vec4 vAlone;                  // nobody to the right, left, above, below
out float vShade;
out vec2 vOn;
const vec3 NORMALS[6] = vec3[6](vec3(0,0,1), vec3(1,0,0), vec3(0,1,0), vec3(-1,0,0), vec3(0,-1,0), vec3(0,0,-1));
float has(int ring, int right, int up) {
  int place = (1 - up) * 3 + right + 1;
  return float((ring >> (place > 4 ? place - 1 : place)) & 1);
}
void main() {
  int face = gl_VertexID / 6, corner = gl_VertexID % 6;
  vec2 at = vec2(corner == 1 || corner == 2 || corner == 4 ? 1.0 : -1.0, corner == 2 || corner == 4 || corner == 5 ? 1.0 : -1.0);
  vec3 n = NORMALS[face];
  vec3 side = abs(n.z) > 0.5 ? vec3(1, 0, 0) : vec3(0, 0, 1);
  vec3 p = n + side * at.x + cross(n, side) * at.y;
  float age = min(uNow - float(aCell.z), uReach);
  // The newest generation comes out of the front as the others make room for it.
  float grown = clamp(age + 1.0, 0.0, 1.0);
  float rise = float(aLife.w) / ${FINE.toFixed(1)} * (age < 0.0 ? grown : max(0.0, 1.0 - 2.5 * age));
  float front = min(0.0, -age) + rise;
  float back = age < 0.0 ? -grown * ${THICK} : -age - ${THICK};
  vec3 q = vec3(float(aCell.x) + 0.5 - uMiddle.x, uMiddle.y - float(aCell.y) - 0.5, p.z > 0.0 ? front : back);
  q.xy += p.xy * 0.45;
  vec3 r = vec3(q.x * uTurn.x + q.z * uTurn.y, q.y, q.z * uTurn.x - q.x * uTurn.y);
  r = vec3(r.x, r.y * uTilt.x - r.z * uTilt.y, r.z * uTilt.x + r.y * uTilt.y);
  float deep = uView.y - r.z;
  vec2 seen = r.xy * uView.y - uView.zw * deep;
  gl_Position = vec4(seen.x / (uView.x * uAspect), seen.y / uView.x, deep * 1.001 - 1.0, deep);
  ivec2 to = ivec2(sign(p.xy));
  // The layer in front shuts the light out of a corner that it stands over.
  float over = (has(aLife.z, to.x, 0) + has(aLife.z, 0, to.y) + has(aLife.z, to.x, to.y)) * clamp(age, 0.0, 1.0);
  // Deep down between two cubes there is less of it, too.
  vShade = n.z > 0.5 ? 1.0 - 0.2 * over : p.z > 0.0 ? 1.0 : 0.45;
  vNormal = n;
  vAge = clamp(age / uTrail, 0.0, 1.0);
  vWord = aCell.z == 0 ? 1.0 : 0.0;
  vLived = float(aLife.x);
  vHigh = rise;
  vAlone = 1.0 - vec4(has(aLife.y, 1, 0), has(aLife.y, -1, 0), has(aLife.y, 0, 1), has(aLife.y, 0, -1));
  vOn = at;
}`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
flat in vec3 vNormal;
flat in float vAge, vWord, vLived, vHigh;
flat in vec4 vAlone;
in float vShade;
in vec2 vOn;
uniform vec3 uPaper, uInk, uAccent;
uniform float uDark, uCounts;   // the generation 0 is the word, rather than just the first
uniform float uHigh;            // how high anything stands
out vec4 o;
void main() {
  bool front = vNormal.z > 0.5;
  float word = vWord * uCounts;
  // Just born is light, and every generation lived makes it deeper.
  float old = 1.0 - exp(-vLived / 2.5);
  vec3 born = mix(uInk, uAccent, 0.5);
  vec3 own = uDark > 0.5 ? mix(uInk, mix(born, uPaper, 0.35), old) : mix(mix(born, uPaper, 0.3), uInk, old);
  own = mix(own, uAccent, word);
  // In a garden nothing has lived yet: there the light is what was still possible.
  if (uCounts < 0.5 && vWord > 0.5) own = mix(uAccent, mix(uDark > 0.5 ? uInk : uPaper, uAccent, 0.3), vHigh / uHigh);
  float lit = front ? 0.82 + 0.16 * min(1.0, vHigh) : vNormal.y > 0.5 ? 0.66 : vNormal.x < -0.5 ? 0.5 : 0.36;
  lit *= vShade;
  // Light ink on dark paper loses light at the sides, dark ink on light paper gains some.
  vec3 color = uDark > 0.5 ? mix(uPaper, own, lit) : mix(own, mix(uPaper, uInk, 0.5), (1.0 - lit) * 0.5);
  if (front) {
    // From above on the left: the edges there shine, the ones across from them lie in the shade.
    vec2 edge = smoothstep(vec2(0.66), vec2(0.96), abs(vOn));
    float shine = dot(edge, vec2(vOn.x < 0.0 ? vAlone.y : -0.7 * vAlone.x, vOn.y > 0.0 ? vAlone.z : -0.7 * vAlone.w));
    shine += 0.16 * (vOn.y - vOn.x) * 0.5;
    color = shine > 0.0 ? mix(color, vec3(1.0), 0.42 * shine) : mix(color, uDark > 0.5 ? uPaper : uInk, -0.38 * shine);
  }
  float seam = max(abs(vOn.x), abs(vOn.y));
  color = mix(color, uPaper, 0.1 * smoothstep(0.9, 0.98, seam));
  float far = pow(vAge, 0.42) * mix(0.97, 0.5, word);
  o = vec4(mix(color, uPaper, far), 1.0);
}`;

/** What is to be in the picture, and from where it is seen. */
export interface View {
  now: number;
  /** So many layers of the past have come out from behind the newest. */
  reach: number;
  middle: readonly number[];
  /** Half the cells across and down that have to be in it. */
  half: readonly number[];
  /** How far the highest cube stands out, in cells. */
  high: number;
  /** Round and up, in radians. */
  turn: number;
  tilt: number;
  /** The generation 0 is a word. */
  word: boolean;
  palette: Palette;
}

export function createPicture(ctx: GLContext, canvas: HTMLCanvasElement) {
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  ctx.track(() => {
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(buffer);
  });
  const bytes = 2 * NUMBERS;

  /** The block of cells that has to be in the picture, as it is seen. */
  const frame = ({ half: [across, down], high, turn, tilt }: View, deep: number) => {
    const [c, s, d, t] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
    const corners = [-across, across].flatMap((x) =>
      [-down, down].flatMap((y) =>
        [-deep, high].map((z): [number, number, number] => {
          const back = z * c - x * s;
          return [x * c + z * s, y * d - back * t, back * d + y * t];
        }),
      ),
    );
    const label = Math.min(0.12, 44 / (canvas.clientHeight || 600));
    return framed(corners, { aspect: canvas.width / canvas.height, label });
  };

  return {
    /** Hands the cells over to the graphics card. */
    load(history: History) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, Int16Array.from(history.cells), gl.DYNAMIC_DRAW);
    },
    draw(history: History, view: View) {
      const { now, reach, middle, high, turn, tilt, word, palette } = view;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...palette.uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const from = history.at(Math.floor(now) - TRAIL);
      const count = history.at(Math.ceil(now) + 1) - from;
      if (count <= 0) return;
      const deep = 1 + Math.min(DEEPEST, Math.max(0, now - history.first), reach);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      program.use();
      give(gl, program, {
        ...palette,
        uNow: now,
        uReach: reach,
        uTrail: TRAIL,
        uAspect: canvas.width / canvas.height,
        uMiddle: middle,
        uTurn: [Math.cos(turn), Math.sin(turn)],
        uTilt: [Math.cos(tilt), Math.sin(tilt)],
        uView: frame(view, deep),
        uHigh: high,
        uCounts: word ? 1 : 0,
      });
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const place of [0, 1]) {
        gl.enableVertexAttribArray(place);
        gl.vertexAttribIPointer(place, 3 + place, gl.SHORT, bytes, bytes * from + 6 * place);
        gl.vertexAttribDivisor(place, 1);
      }
      gl.drawArraysInstanced(gl.TRIANGLES, 0, CORNERS, count);
      gl.bindVertexArray(null);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
