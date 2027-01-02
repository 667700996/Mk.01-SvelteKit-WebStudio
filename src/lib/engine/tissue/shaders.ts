/**
 * One step of the rule in GLSL, and its derivative by hand.
 *
 * With p what a cell sees, h the hidden layer, x what it holds and m ∈ {0, 1} whether it is
 * its turn and it is alive:
 *
 *   p = K x           four filters over nine cells
 *   h = max(0, W p + b)
 *   x′ = alive · x + m · V h
 *
 * So, with λ′ the slope of the cost to x′, backwards:
 *
 *   g = m λ′
 *   e = [h > 0] Vᵀ g
 *   λ = alive · λ′ + Kᵀ Wᵀ e
 *
 * The genes are read and never changed, so nothing is owed to them. The rule's own slopes are
 * sums over every cell and every step: Σ e pᵀ for W, Σ e for b, Σ g hᵀ for V. Nothing but x and
 * λ is kept: p, h, e and g are cheap to work out again.
 */
import {
  ALIVE,
  AROUND,
  CENTRE,
  CHANNELS,
  EXCESS,
  FILTERS,
  GENES,
  HIDDEN,
  REACH,
  weigh,
} from "./rule";
import { LAYERS_AT_ONCE } from "../gl";

/** In shaders everything comes in fours. */
export const C = CHANNELS / 4;
const G = GENES / 4;
export const H = HIDDEN / 4;
/** Layers of a dish: what the cells hold, then their genes. */
export const L = C + G;
/** What comes through the filters, and with the cell's own genes all that the rule is given. */
export const F = C * FILTERS;
export const P = F + G;
/** Steps gathered in one go when the slopes of the rule are summed. */
export const SPAN = 8;
/** What the sums need of a cell: p, h, e and g, one after another. */
export const TRACE = P + 2 * H + C;

/** The rule as a texture, so that a shader can change it. */
export const RULE_WIDTH = 64;
const NUMBERS = H * P * 4 + H + C * H * 4;
export const RULE_HEIGHT = Math.ceil(NUMBERS / RULE_WIDTH);
const each = (n: number, line: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => line(i)).join("\n");
const f = (x: number) => (Number.isInteger(x) ? x.toFixed(1) : String(x));
const outputs = (n: number) => each(n, (i) => `layout(location = ${i}) out vec4 o${i};`);
/** Eight outputs at a time: how many each pass writes. */
export const split = (n: number) =>
  Array.from({ length: Math.ceil(n / LAYERS_AT_ONCE) }, (_, i) =>
    Math.min(LAYERS_AT_ONCE, n - LAYERS_AT_ONCE * i),
  );

const HEAD = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DArray;
const int C = ${C}, H = ${H}, L = ${L}, F = ${F}, P = ${P};
`;

/** In one uniform block. WebGL promises room for 1,024 vectors there, and the rule takes 966. */
const RULE = /* glsl */ `
layout(std140) uniform Rule { vec4 rule[${NUMBERS}]; };
#define BLOCK(a) mat4(rule[a], rule[(a) + 1], rule[(a) + 2], rule[(a) + 3])
#define W(unit, seen) BLOCK(4 * ((unit) * P + (seen)))
#define B(unit) rule[${4 * H * P} + (unit)]
#define V(channel, unit) BLOCK(${4 * H * P + H} + 4 * ((channel) * H + (unit)))
`;
/** What a hidden unit makes of what the cell sees. */
const wake = (into: string, unit: string) =>
  `vec4 ${into} = B(${unit}); for (int j = 0; j < P; j++) ${into} += W(${unit}, j) * seen[j]; ${into} = max(${into}, 0.0);`;

/** Cells of one dish never see the next one: several lie side by side in a texture. */
const EDGES = /* glsl */ `
uniform vec2 uDish;
bool inside(ivec2 l, ivec2 d) {
  l += d;
  return l.x >= 0 && l.y >= 0 && l.x < int(uDish.x) && l.y < int(uDish.y);
}
`;
const SEE = /* glsl */ `
uniform sampler2DArray uState;
${EDGES}
vec4 seen[P];
float alive;
void see(ivec2 p) {
  ivec2 l = p % ivec2(uDish);
  ${each(8, (i) => `bool in${i} = inside(l, ivec2(${AROUND[i].x}, ${AROUND[i].y}));`)}
  ${each(
    C,
    (c) => /* glsl */ `{
    vec4 x = texelFetch(uState, ivec3(p, ${c}), 0), n, across = vec4(0.0), up = vec4(0.0), curve = ${f(CENTRE)} * x;
    ${c ? "" : "float most = x.x;"}
    ${AROUND.map(({ x, y }, i) => {
      const [a, u, k] = weigh(x, y);
      return `n = in${i} ? texelFetch(uState, ivec3(p + ivec2(${x}, ${y}), ${c}), 0) : vec4(0.0); across += ${f(a)} * n; up += ${f(u)} * n; curve += ${f(k)} * n;${c ? "" : " most = max(most, n.x);"}`;
    }).join("\n    ")}
    seen[${c}] = x; seen[${C + c}] = across; seen[${2 * C + c}] = up; seen[${3 * C + c}] = curve;
    ${c ? "" : `alive = most > ${f(ALIVE)} ? 1.0 : 0.0;`}
  }`,
  )}
  ${each(G, (i) => `seen[F + ${i}] = texelFetch(uState, ivec3(p, C + ${i}), 0);`)}
}
`;

/** One cell of every pair moves. The same sum is in rule.ts. */
const LOT = /* glsl */ `
uniform float uStep;
int lot(int pair, int y) {
  uvec3 v = uvec3(pair, y, int(uStep)) * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  return int((v.x + v.y * v.z) & 1u);
}
bool turn(ivec2 p) { return (p.x & 1) == lot(p.x >> 1, p.y); }
`;

export const STEP = /* glsl */ `${HEAD}${RULE}${SEE}${LOT}${outputs(L)}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  see(p);
  vec4 change[C];
  for (int c = 0; c < C; c++) change[c] = vec4(0.0);
  if (alive > 0.0 && turn(p)) {
    for (int i = 0; i < H; i++) {
      ${wake("h", "i")}
      for (int c = 0; c < C; c++) change[c] += V(c, i) * h;
    }
  }
  ${each(C, (c) => `o${c} = alive * (seen[${c}] + change[${c}]);`)}
  ${each(G, (i) => `vec4 g${i} = seen[F + ${i}];`)}
  if (alive > 0.0 && g0 == vec4(0.0)) {
    // A new cell takes the genes of its most solid neighbour.
    float most = 0.0;
    ivec2 l = p % ivec2(uDish);
    ${AROUND.map(
      ({ x, y }) => `if (inside(l, ivec2(${x}, ${y}))) {
      ivec2 q = p + ivec2(${x}, ${y});
      float solid = texelFetch(uState, ivec3(q, 0), 0).x;
      if (solid > most) { most = solid; ${each(G, (i) => `g${i} = texelFetch(uState, ivec3(q, C + ${i}), 0);`)} }
    }`,
    ).join("\n    ")}
  }
  ${each(G, (i) => `o${C + i} = alive * g${i};`)}
}`;

/**
 * The plain way, for comparison: a cell is as solid as it was and as its neighbours are, up to what
 * the drawing allows in its place. It needs no teaching, and the whole drawing in every dish.
 */
export const DIFFUSE = /* glsl */ `${HEAD}${EDGES}
uniform sampler2DArray uState;
uniform sampler2D uTarget;
${outputs(L)}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  float solid = texelFetch(uState, ivec3(p, 0), 0).x, most = solid;
  ${AROUND.map(
    ({ x, y }) =>
      `if (inside(p, ivec2(${x}, ${y}))) { float n = texelFetch(uState, ivec3(p + ivec2(${x}, ${y}), 0), 0).x; most = max(most, n); solid += ${f((x && y ? 1 : 2) / 12)} * n; }`,
  ).join("\n  ")}
  ${each(L, (c) => `o${c} = vec4(0.0);`)}
  if (most > ${f(ALIVE)}) o0.x = min(solid, texelFetch(uTarget, p, 0).x);
}`;

/** Moves a dish, or cuts a hole into it on the way. */
export const COPY = /* glsl */ `${HEAD}
uniform sampler2DArray uState;
uniform vec2 uFrom, uTo;
uniform vec3 uCut;      // middle and radius, in cells of this dish
${outputs(L)}
void main() {
  ivec2 l = ivec2(gl_FragCoord.xy) - ivec2(uTo);
  float keep = distance(vec2(l) + 0.5, uCut.xy) < uCut.z ? 0.0 : 1.0;
  ${each(L, (c) => `o${c} = keep * texelFetch(uState, ivec3(ivec2(uFrom) + l, ${c}), 0);`)}
}`;

/** How far a dish is from what it should be: the sum of the squares, in one pixel. */
export const MISS = /* glsl */ `${HEAD}
uniform sampler2DArray uState;
uniform sampler2D uTarget;
out vec4 o;
void main() {
  ivec2 size = textureSize(uState, 0).xy;
  float sum = 0.0;
  for (int y = 0; y < size.y; y++)
    for (int x = 0; x < size.x; x++) {
      ivec2 p = ivec2(x, y);
      float d = clamp(texelFetch(uState, ivec3(p, 0), 0).x, 0.0, 1.0) - texelFetch(uTarget, p, 0).x;
      sum += d * d;
    }
  o = vec4(sum);
}`;

// Teaching -------------------------------------------------------------------

/** Where backwards begins: the slope of the cost to what each cell ended up with. */
export const BLAME = /* glsl */ `${HEAD}
uniform sampler2DArray uState;
uniform sampler2D uTarget;
${outputs(C)}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  ${each(
    C,
    (c) =>
      `{ vec4 x = texelFetch(uState, ivec3(p, ${c}), 0); o${c} = ${f(2 * EXCESS)} * (x - clamp(x, ${f(-REACH)}, ${f(REACH)})); }`,
  )}
  vec2 wanted = texelFetch(uTarget, p, 0).xy;   // how solid, and how much that matters
  o0.x += 2.0 * wanted.y * (texelFetch(uState, ivec3(p, 0), 0).x - wanted.x);
}`;

/** One cell at one step, worked out again: what it saw, what that woke, what it is blamed for. */
const CELL = /* glsl */ `${RULE}${SEE}${LOT}
uniform sampler2DArray uBlame;
vec4 g(ivec2 p, int channel) { return texelFetch(uBlame, ivec3(p, channel), 0); }
`;
/** What a unit is blamed for, once it is known what it made. */
const fault = (into: string, unit: string, h: string) =>
  `vec4 ${into} = vec4(0.0); for (int c = 0; c < C; c++) ${into} += g(p, c) * V(c, ${unit}); ${into} *= step(1e-30, ${h});`;

/** The cell of a pair whose turn it is: passes over these alone are half as wide. */
const TURNS = /* glsl */ `
ivec2 whose(ivec2 pair) { return ivec2(2 * pair.x + lot(pair.x, pair.y), pair.y); }
`;

/** Wᵀ e of the cells whose turn it was, eight layers at a time. */
export const BACK = split(F).map(
  (count, part) => /* glsl */ `${HEAD}${CELL}${TURNS}${outputs(count)}
void main() {
  ivec2 p = whose(ivec2(gl_FragCoord.xy));
  see(p);
  ${each(count, (i) => `o${i} = vec4(0.0);`)}
  if (alive > 0.0)
    for (int i = 0; i < H; i++) {
      ${wake("h", "i")}
      ${fault("e", "i", "h")}
      ${each(count, (i) => `o${i} += e * W(i, ${LAYERS_AT_ONCE * part + i});`)}
    }
}`,
);

/** λ: every cell collects from its neighbours what they saw of it. The filters, turned round. */
export const SPREAD = /* glsl */ `${HEAD}${EDGES}${LOT}
uniform sampler2DArray uState, uBlame, uBack;
${outputs(C)}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), l = p % ivec2(uDish);
  ${each(C, (c) => `o${c} = vec4(0.0);`)}
  float most = texelFetch(uState, ivec3(p, 0), 0).x;
  if (turn(p)) { ivec2 q = ivec2(p.x >> 1, p.y); ${each(C, (c) => `o${c} = texelFetch(uBack, ivec3(q, ${c}), 0) + ${f(CENTRE)} * texelFetch(uBack, ivec3(q, ${3 * C + c}), 0);`)} }
  ${AROUND.map(({ x, y }) => {
    const weights = weigh(-x, -y);
    const terms = (c: number) =>
      weights
        .map((w, i) => (w ? `${f(w)} * texelFetch(uBack, ivec3(q, ${(i + 1) * C + c}), 0)` : ""))
        .filter(Boolean)
        .join(" + ");
    return `if (inside(l, ivec2(${x}, ${y}))) {
    ivec2 q = p + ivec2(${x}, ${y});
    most = max(most, texelFetch(uState, ivec3(q, 0), 0).x);
    if (turn(q)) { q.x >>= 1; ${each(C, (c) => `o${c} += ${terms(c)};`)} }
  }`;
  }).join("\n  ")}
  if (most > ${f(ALIVE)}) { ${each(C, (c) => `o${c} += texelFetch(uBlame, ivec3(p, ${c}), 0);`)} }
}`;

/** p, h, e and g of the cells whose turn it was: half of them, so half as wide. */
export const GATHER = split(TRACE).map((count, part) => {
  /** Works out one layer of the trace, and puts it into output `i`. */
  const layer = (n: number, i: number) => {
    if (n < P) return `o${i} = seen[${n}];`;
    if (n >= P + 2 * H) return `o${i} = g(p, ${n - P - 2 * H});`;
    const unit = String((n - P) % H);
    const made = wake("h", unit);
    return n < P + H ? `{ ${made} o${i} = h; }` : `{ ${made} ${fault("e", unit, "h")} o${i} = e; }`;
  };
  return /* glsl */ `${HEAD}${CELL}${TURNS}
uniform float uLift;
${outputs(count)}
void main() {
  ivec2 p = whose(ivec2(gl_FragCoord.xy) - ivec2(0, uLift));
  see(p);
  ${each(count, (i) => `o${i} = vec4(0.0);`)}
  if (alive == 0.0) return;
  ${each(count, (i) => layer(LAYERS_AT_ONCE * part + i, i))}
}`;
});

/**
 * The products summed along one row of cells. A pixel's column says which weights it is for,
 * its row which cells; its eight outputs are two blocks of 4 × 4. Blending adds the steps up.
 */
const FROM_SEEN = (H * P) / 2;
const FROM_HIDDEN = (C * H) / 2;
export const COLUMNS = FROM_SEEN + FROM_HIDDEN + Math.ceil(H / 8);
const outer = (at: string, first: number) =>
  `v = texelFetch(uTrace, ivec3(p, ${at}), 0); ${each(4, (i) => `o${first + i} += u * v[${i}];`)}`;
const along = (body: string) => `for (p.x = 0; p.x < wide; p.x++) { ${body} }`;
const product = (left: string, right: string) =>
  along(
    `u = texelFetch(uTrace, ivec3(p, ${left}), 0); if (u != vec4(0.0)) { ${outer(right, 0)} ${outer(`${right} + 1`, 4)} }`,
  );
export const PAIR = /* glsl */ `${HEAD}
uniform sampler2DArray uTrace;
${outputs(8)}
void main() {
  int n = int(gl_FragCoord.x), wide = textureSize(uTrace, 0).x;
  ivec2 p = ivec2(0, gl_FragCoord.y);
  vec4 u, v;
  ${each(8, (i) => `o${i} = vec4(0.0);`)}
  if (n < ${FROM_SEEN}) {
    int unit = n / ${P / 2}, sight = 2 * (n % ${P / 2});
    ${product(`${P + H} + unit`, "sight")}
  } else if (n < ${FROM_SEEN + FROM_HIDDEN}) {
    n -= ${FROM_SEEN};
    int channel = n / ${H / 2}, unit = 2 * (n % ${H / 2});
    ${product(`${P + 2 * H} + channel`, `${P} + unit`)}
  } else {
    n = 8 * (n - ${FROM_SEEN + FROM_HIDDEN});
    ${along(each(8, (i) => `if (n + ${i} < H) o${i} += texelFetch(uTrace, ivec3(p, ${P + H} + n + ${i}), 0);`))}
  }
}`;

/** The rows added up, each number in the place it has in the rule. */
export const SUM = /* glsl */ `${HEAD}
uniform sampler2DArray uPairs;
out vec4 o;
void main() {
  int n = int(gl_FragCoord.x) + ${RULE_WIDTH} * int(gl_FragCoord.y), first;
  o = vec4(0.0);
  if (n >= ${NUMBERS}) return;
  if (n < ${4 * H * P}) first = 0;
  else if (n < ${4 * H * P + H}) { n -= ${4 * H * P}; first = ${FROM_SEEN + FROM_HIDDEN}; }
  else { n -= ${4 * H * P + H}; first = ${FROM_SEEN}; }
  int rows = textureSize(uPairs, 0).y;
  for (int y = 0; y < rows; y++) o += texelFetch(uPairs, ivec3(first + n / 8, y, n % 8), 0);
}`;

/** Which of the three sorts of number a pixel holds. */
const SORT = /* glsl */ `int sort(int n) { return n < ${4 * H * P} ? 0 : n < ${4 * H * P + H} ? 1 : 2; }`;

/** The length of the slopes, sort by sort. */
export const LENGTH = /* glsl */ `${HEAD}${SORT}
uniform sampler2D uSlopes;
out vec4 o;
void main() {
  vec4 sum = vec4(0.0);
  for (int n = 0; n < ${NUMBERS}; n++) {
    vec4 s = texelFetch(uSlopes, ivec2(n % ${RULE_WIDTH}, n / ${RULE_WIDTH}), 0);
    sum[sort(n)] += dot(s, s);
  }
  o = sqrt(sum) + 1e-8;
}`;

/** Adam, on slopes scaled to length one. Layers: the rule, the mean slope, the mean square. */
export const LEARN = /* glsl */ `${HEAD}${SORT}
uniform sampler2DArray uRule;
uniform sampler2D uSlopes, uLength;
uniform vec3 uRate;     // the rate, and what makes up for two means that begin at zero
${outputs(3)}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 s = texelFetch(uSlopes, p, 0) / texelFetch(uLength, ivec2(0), 0)[sort(p.x + ${RULE_WIDTH} * p.y)];
  if (any(isnan(s)) || any(isinf(s))) s = vec4(0.0);
  o1 = mix(s, texelFetch(uRule, ivec3(p, 1), 0), 0.9);
  o2 = mix(s * s, texelFetch(uRule, ivec3(p, 2), 0), 0.999);
  o0 = texelFetch(uRule, ivec3(p, 0), 0) - uRate.x * o1 * uRate.y / (sqrt(o2 * uRate.z) + 1e-8);
}`;
