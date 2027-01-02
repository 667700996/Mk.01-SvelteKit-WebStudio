/**
 * Finds the relief of a pane, on the GPU.
 *
 * Every attempt sends the light of each lamp through the pane to each of its cards, and the mistake
 * back the same way (Fresnel 1818; two transforms of Fourier's for each word). What comes back
 * tells every square whether it should be deeper for that word. The advice of all words is added
 * up, and every square takes a step of its own length (Kingma and Ba 2015). The phase of the light
 * is free, which is how nine words can be pleased at once.
 *
 * The picture has one point for every grain of the light. Asked for these alone, the light would be
 * rough in between, so every attempt looks at other points: the four corners between them in turn.
 */
import {
  createPass,
  createSwap,
  createTarget,
  download,
  formats,
  settled,
  type GLContext,
  type Target,
} from "../gl";
import type { Random } from "../random";
import { createFourier } from "./fourier";
import { CARD, DEEP, LAMPS, PIXEL, PLACES, shareOf } from "./light";
import { type Drawing, type Line, linesAt, shareFor, wanted, type Words } from "./wish";

const HEADER = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
out vec4 o;
const float TURN = 6.283185307;
`;

/** Two lamps behind the pane, or one lamp for two cards. A wave that is to meet at a distance is
 * bent like a bowl, counted in turns without the whole ones, for the numbers of a GPU are short.
 * The half turn on every other square puts the middle of the picture into the middle. */
const WAVES = /* glsl */ `
uniform sampler2D uPane, uHoles;
uniform vec2 uAhead, uBend;
uniform vec2 uNudge;             // how far beside its points the picture is looked at, in steps
uniform float uEtched;           // how deep the glass came out, of how deep it was to be
vec4 waves(ivec2 at) {
  vec2 many = vec2(textureSize(uPane, 0)), step = vec2(at) + 0.5 - 0.5 * many, from = step * ${PIXEL.toFixed(1)};
  float deep = uEtched * texelFetch(uPane, at, 0).r;
  vec2 turns = fract(-uAhead * deep) + fract(uBend * dot(from, from)) - dot(uNudge, step / many) + 0.5 * float((at.x + at.y) & 1);
  vec2 a = TURN * fract(turns);
  return vec4(cos(a.x), sin(a.x), cos(a.y), sin(a.y));
}`;
const SEND = `${HEADER}${WAVES}
uniform bool uWhole;             // as if nothing were missing
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  o = waves(at) * (uWhole ? 1.0 : texelFetch(uHoles, at, 0).r);
}`;

/** A square lets less light go aside than straight on. */
const FADING = /* glsl */ `
vec2 steps(vec2 many) { return floor(gl_FragCoord.xy) - 0.5 * many; }
float aside(vec2 steps, vec2 many) {
  vec2 a = max(abs(0.5 * TURN * steps / many), 1e-4);
  vec2 s = sin(a) / a;
  return s.x * s.y;
}`;
const MISS = `${HEADER}${FADING}
uniform sampler2D uFields, uWantOne, uWantTwo;
uniform vec3 uOne, uTwo;         // which colour of the drawing is meant
uniform vec2 uGain;              // how bright the ink is to be
uniform vec2 uNudge;
uniform vec4 uCards;             // half the card, in steps, for each
vec2 wrong(vec2 field, float want, vec2 card, vec2 place) {
  // The edge of the card is soft, or the light would pile up behind it.
  vec2 over = abs(place) - card;
  float inside = clamp(0.5 - 0.1 * max(over.x, over.y), 0.0, 1.0);
  float size = length(field);
  return inside * (size - want) * field / max(size, 1e-6);
}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec2 many = vec2(textureSize(uFields, 0)), place = steps(many);
  float less = aside(place, many);
  vec4 fields = texelFetch(uFields, at, 0) * less;
  vec2 from = (vec2(at) + 0.5 + uNudge) / many;
  vec2 want = uGain * sqrt(vec2(dot(uOne, texture(uWantOne, from).rgb), dot(uTwo, texture(uWantTwo, from).rgb)));
  o = less * vec4(wrong(fields.xy, want.x, uCards.xy, place), wrong(fields.zw, want.y, uCards.zw, place));
}`;

/** What came back, against what was sent: by how much the mistake grows with the depth of each square. */
const ADVISE = `${HEADER}${WAVES}
uniform sampler2D uBack, uSlope;
uniform vec2 uUsed;              // 0 where there was no second word left
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 sent = waves(at), back = texelFetch(uBack, at, 0);
  vec2 slope = back.yw * sent.xz - back.xz * sent.yw;
  o = vec4(texelFetch(uSlope, at, 0).r - 2.0 * TURN * dot(slope, uAhead * uUsed), 0.0, 0.0, 1.0);
}`;

/** The pane keeps its depth, and what it remembers of the advice: its mean, and that of its square. */
const STEP = `${HEADER}
uniform sampler2D uPane, uSlope;
uniform vec2 uWarm;              // how much of the two means is there yet
uniform float uStep;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec3 pane = texelFetch(uPane, at, 0).rgb;
  float slope = texelFetch(uSlope, at, 0).r;
  vec2 mean = vec2(mix(slope, pane.g, 0.9), mix(slope * slope, pane.b, 0.99));
  float deep = pane.r - uStep * (mean.x / uWarm.x) / (sqrt(mean.y / uWarm.y) + 1e-9);
  o = vec4(clamp(deep, 0.0, ${DEEP.toFixed(1)}), mean, 1.0);
}`;

/** Brightness, where 1 is the mean over all that a lamp can light. The second pass adds the third lamp. */
const SEE = `${HEADER}${FADING}
uniform sampler2D uFields, uBefore;
uniform bool uThird;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec2 many = vec2(textureSize(uFields, 0));
  vec4 fields = texelFetch(uFields, at, 0) * aside(steps(many), many);
  vec2 light = vec2(dot(fields.xy, fields.xy), dot(fields.zw, fields.zw));
  o = uThird ? vec4(texelFetch(uBefore, at, 0).rg, light.x, 1.0) : vec4(light, 0.0, 1.0);
}`;

/** Twice as many make the letters a twentieth brighter, which nobody would see. */
export const ATTEMPTS = 100;
/** Where each of four attempts looks, in steps of the picture: in the middle between it and its corners. */
const CORNERS = [
  [-0.25, -0.25],
  [0.25, 0.25],
  [0.25, -0.25],
  [-0.25, 0.25],
] as const;
const HERE = [0, 0] as const;
/** The longest step in depth. It stays so for half of the search, and then goes down to nearly none. */
const LONGEST = 0.04 * DEEP;
const stepAt = (attempt: number) => {
  const late = Math.max(0, (2 * attempt) / ATTEMPTS - 1);
  return LONGEST * (0.02 + 0.49 * (1 + Math.cos(Math.PI * late)));
};

export interface Search {
  many: number;
  attempts: number;
  /** Starts from a pane that is rough all over, and throws the light everywhere. */
  begin(words: Words, drawings: readonly Drawing[], random: Random): void;
  attempt(): void;
  /** The light that falls on a card at this distance, as the glass is now, or as if it were
   * `whole`. It goes into one texture, the same every time. It can be looked at `beside` its
   * points, in steps. */
  light(away: number, etched?: number, whole?: boolean, beside?: readonly [number, number]): Target;
  /** In the reds of this, in micrometres. */
  readonly pane: Target;
  /** Where there is still glass: 1, or 0. What is missing is covered. */
  readonly holes: Target;
  /** Takes this glass for the holes, in the reds of its texels. */
  cover(texels: Uint8Array): void;
  depths(): Promise<Float32Array>;
  settled(): Promise<void>;
  release(): void;
}

export function createSearch(ctx: GLContext, many: number): Search {
  const { gl } = ctx;
  const kinds = formats(gl);
  const exact = { ...kinds.rgba32f, filter: gl.NEAREST };
  const fourier = createFourier(ctx, many);
  const pane = createSwap(ctx, many, many, exact);
  const slope = createSwap(ctx, many, many, { ...kinds.rg32f, filter: gl.NEAREST });
  const fields = createSwap(ctx, many, many, exact);
  const light = createSwap(ctx, many, many, kinds.rgba16f);
  const holes = createTarget(ctx, many, many, { ...kinds.rgba8, filter: gl.NEAREST });
  const wishes = PLACES.map(() =>
    createTarget(ctx, many, many, { ...kinds.rgba8, filter: gl.LINEAR }),
  );
  const passes = {
    send: createPass(ctx, SEND),
    miss: createPass(ctx, MISS),
    advise: createPass(ctx, ADVISE),
    step: createPass(ctx, STEP),
    see: createPass(ctx, SEE),
  };
  const fill = (to: Target, texels: Uint8Array | Float32Array) => {
    gl.bindTexture(gl.TEXTURE_2D, to.texture);
    const type = texels instanceof Uint8Array ? gl.UNSIGNED_BYTE : gl.FLOAT;
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, many, many, gl.RGBA, type, texels);
  };
  fill(holes, new Uint8Array(4 * many * many).fill(255));

  /** One card under one lamp. */
  interface Card {
    lamp: number;
    away: number;
  }
  const bend = ({ lamp, away }: Card) => 1 / (2 * LAMPS[lamp].wave * away);
  const sent = (pair: readonly Card[], uNudge: readonly number[], uEtched = 1) => ({
    uPane: pane.read,
    uAhead: pair.map(({ lamp }) => LAMPS[lamp].ahead),
    uBend: pair.map(bend),
    uNudge,
    uEtched,
  });
  const send = (pair: readonly Card[], nudge: readonly number[], etched = 1, uWhole = true) => {
    passes.send.run(fields.write, { ...sent(pair, nudge, etched), uHoles: holes, uWhole });
    fields.swap();
    fourier.run(fields);
  };

  /** Everything that is to be seen, and everything that is to stay dark, two by two. */
  let pairs: { cards: Card[]; given: Record<string, readonly number[] | Target> }[] = [];
  let attempts = 0;

  return {
    many,
    get attempts() {
      return attempts;
    },
    get pane() {
      return pane.read;
    },
    holes,
    cover: (texels) => fill(holes, texels),
    begin(words, drawings, random) {
      attempts = 0;
      const gain = many * Math.sqrt(shareFor(wanted(words)));
      const cards = PLACES.flatMap((away, place) => {
        fill(wishes[place], drawings[place].texels);
        const lines = linesAt(words, place);
        // A lamp has to keep off a card that has nothing for it to write, if others write there.
        return lines.length ? LAMPS.map((_, lamp) => ({ lamp, away, place, lines })) : [];
      });
      const gainOf = ({ lamp, place, lines }: { lamp: number; place: number; lines: Line[] }) =>
        lines.some((line) => line.lamp === lamp) ? gain / Math.sqrt(drawings[place].ink[lamp]) : 0;
      const colour = (lamp: number) => [0, 1, 2].map((k) => (k === lamp ? 1 : 0));
      const half = (lamp: number) => CARD.map((share) => (share * shareOf(LAMPS[lamp]) * many) / 2);
      pairs = [];
      for (let i = 0; i < cards.length; i += 2) {
        const [one, two = one] = cards.slice(i, i + 2);
        pairs.push({
          cards: [one, two],
          given: {
            uWantOne: wishes[one.place],
            uWantTwo: wishes[two.place],
            uOne: colour(one.lamp),
            uTwo: colour(two.lamp),
            uGain: [gainOf(one), gainOf(two)],
            uCards: [...half(one.lamp), ...half(two.lamp)],
            uUsed: [1, two === one ? 0 : 1],
          },
        });
      }
      const rough = new Float32Array(4 * many * many);
      for (let i = 0; i < rough.length; i += 4) rough[i] = DEEP * random();
      fill(pane.read, rough);
    },
    attempt() {
      if (attempts >= ATTEMPTS || !pairs.length) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, slope.read.framebuffer);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const uNudge = CORNERS[attempts % CORNERS.length];
      for (const { cards, given } of pairs) {
        send(cards, uNudge);
        passes.miss.run(fields.write, { uFields: fields.read, uNudge, ...given });
        fields.swap();
        fourier.run(fields, true);
        const advice = { ...sent(cards, uNudge), uBack: fields.read, uSlope: slope.read };
        passes.advise.run(slope.write, { ...advice, uUsed: given.uUsed });
        slope.swap();
      }
      attempts += 1;
      passes.step.run(pane.write, {
        uPane: pane.read,
        uSlope: slope.read,
        uWarm: [1 - 0.9 ** attempts, 1 - 0.99 ** attempts],
        uStep: stepAt(attempts),
      });
      pane.swap();
    },
    light(away, etched, whole = false, beside = HERE) {
      for (const [turn, lamps] of [
        [0, [0, 1]],
        [1, [2, 2]],
      ] as const) {
        send(
          lamps.map((lamp) => ({ lamp, away })),
          beside,
          etched,
          whole,
        );
        passes.see.run(light.write, {
          uFields: fields.read,
          uBefore: light.read,
          uThird: turn === 1,
        });
        light.swap();
      }
      return light.read;
    },
    async depths() {
      const all = await download(ctx, pane.read);
      return Float32Array.from({ length: many * many }, (_, i) => all[4 * i]);
    },
    settled: () => settled(ctx),
    release() {
      for (const made of [fourier, pane, slope, fields, light, holes, ...wishes]) made.release();
    },
  };
}
