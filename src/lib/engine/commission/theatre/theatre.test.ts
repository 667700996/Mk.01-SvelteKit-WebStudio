import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { mulberry32 } from "../../random";
import { through, type Hand } from "../../relay/hands/hand";
import { blank, eye, HIGH, likeness, stroke, WIDE } from "../../relay/picture";
import { hands } from "../../relay/stations";
import { KINDS, type Causes, type Kind } from "../kinds";
import { pack, type Piece } from "../piece";
import { SoftCanvas, SoftPath, type SoftBrush } from "./brush.testing";
import { contours } from "./contours";
import { createDirector, playOf, type Report } from "./director";
import { css, tones, type Brush, type Ink, type Play } from "./stage";

/** An F: like nothing that is turned round, or seen in a mirror. */
function wish() {
  const to = blank();
  for (const line of [
    [
      [200, 75],
      [200, 180],
    ],
    [
      [200, 75],
      [310, 75],
    ],
    [
      [200, 125],
      [280, 125],
    ],
  ])
    stroke(to, line as [number, number][], 26);
  return eye(to);
}
const ink: Ink = { paper: [1, 1, 1], ink: [0, 0, 0], accent: [0.2, 0.3, 0.9] };
/** What is on the canvas where the picture is to be, as far as it is not paper. */
function shown(brush: SoftBrush) {
  const { width, height } = brush.canvas;
  const top = (height - HIGH) / 2;
  const seen = blank();
  for (let i = 0; i < WIDE * HIGH; i++) {
    const at = 4 * ((Math.floor(i / WIDE) + top) * width + (i % WIDE));
    const light = (brush.points[at] + brush.points[at + 1] + brush.points[at + 2]) / 765;
    seen.ink[i] = 1 - light;
  }
  return eye(seen);
}

const pieces = {} as Record<Kind, Piece>;
const handOf = (kind: Kind) => hands[kind] as unknown as Hand<Causes[Kind]>;
beforeAll(() => {
  vi.stubGlobal("Path2D", SoftPath);
  vi.stubGlobal("OffscreenCanvas", SoftCanvas);
  for (const kind of KINDS)
    pieces[kind] = pack(kind, through(handOf(kind).find(wish())) as never) as Piece;
});
afterAll(() => void vi.unstubAllGlobals());

describe("the plays", () => {
  const draw = (play: Play, at: number) => {
    const { brush } = new SoftCanvas(WIDE, 640);
    brush.fillStyle = css(ink.paper);
    brush.fillRect(0, 0, WIDE, 640);
    play.draw(
      {
        ...{ g: brush as unknown as Brush, width: WIDE, height: 640, still: false },
        ...{ ink: ink.ink, tone: tones(ink), paper: css(ink.paper) },
      },
      at,
    );
    return shown(brush);
  };

  it.each(KINDS)("%s says nothing at first, and in the end what really comes of it", (kind) => {
    const come = handOf(kind).happen(pieces[kind].cause);
    const out = eye("next" in come ? through(come) : come);
    const play = playOf(pieces[kind]);
    // In this order, and with nothing worked out before.
    expect(likeness(draw(play, 1), out)).toBeGreaterThan(0.85);
    const first = draw(play, 0);
    expect(first).toContain(1);
    // As much alike as two pictures of the same middle of a sheet are anyway.
    expect(likeness(first, wish())).toBeLessThan(0.45);
  });

  it.each(KINDS)("%s has something to show all the way", (kind) => {
    const play = playOf(pieces[kind]);
    while (!play.ahead.next().done);
    for (const at of [0.2, 0.5, 0.8, 0.97]) {
      expect(play.can(at)).toBe(true);
      const much = draw(play, at).reduce((sum, v) => sum + v, 0);
      expect(much).toBeGreaterThan(200);
      expect(much).toBeLessThan(0.75 * WIDE * HIGH);
    }
  });
});

describe("lines of equal height", () => {
  const field = (of: (x: number, y: number) => number, width = 40, height = 30) => ({
    width,
    height,
    values: Float64Array.from({ length: width * height }, (_, i) =>
      of(i % width, Math.floor(i / width)),
    ),
  });

  it("go round a hill once, where it is that high", () => {
    const { values, width, height } = field((x, y) => -Math.hypot(x - 19.3, y - 14.6));
    const lines = contours(values, width, height, -9);
    expect(lines).toHaveLength(1);
    expect(lines[0].closed).toBe(true);
    for (const [x, y] of lines[0].points)
      expect(Math.abs(Math.hypot(x - 19.3, y - 14.6) - 9)).toBeLessThan(0.02);
  });

  it("begin and end at the edge of a slope", () => {
    const { values, width, height } = field((x, y) => x + 0.25 * y);
    const [line, ...others] = contours(values, width, height, 20.1);
    expect(others).toEqual([]);
    expect(line.closed).toBe(false);
    expect([line.points[0][1], line.points.at(-1)![1]].sort((a, b) => a - b)).toEqual([0, 29]);
  });

  it("use every side that they cross once, however wild the field", () => {
    const random = mulberry32(5);
    const { values, width, height } = field(() => random());
    let crossed = 0;
    for (let i = 0; i < values.length; i++) {
      const [x, y] = [i % width, Math.floor(i / width)];
      if (x + 1 < width && values[i] < 0.5 !== values[i + 1] < 0.5) crossed += 1;
      if (y + 1 < height && values[i] < 0.5 !== values[i + width] < 0.5) crossed += 1;
    }
    const lines = contours(values, width, height, 0.5);
    expect(lines.reduce((sum, { points }) => sum + points.length, 0)).toBe(crossed);
  });
});

describe("the director", () => {
  function open() {
    const frames: ((now: number) => void)[] = [];
    vi.stubGlobal("requestAnimationFrame", (one: (now: number) => void) => frames.push(one));
    const said: Report[] = [];
    const director = createDirector((report) => said.push(report));
    const canvas = new SoftCanvas(160, 200);
    let now = 1000;
    /** Goes on for so many frames, as long as there is anything to do. */
    const run = (count: number) => {
      let done = 0;
      while (done < count && frames.length) {
        frames.shift()!((now += 50));
        done += 1;
      }
      return done;
    };
    director.order({ type: "stage", canvas: canvas as unknown as OffscreenCanvas });
    director.order({ type: "piece", piece: pieces.life });
    director.order({ type: "look", ink, width: 160, height: 200 });
    return { director, said, run, canvas };
  }
  const sheet = ({ canvas }: ReturnType<typeof open>) => canvas.brush.points.slice();

  it("rests when it is there, and says so", () => {
    const one = open();
    expect(one.run(20)).toBeLessThan(5);
    expect(one.said).toEqual([{ type: "came", to: 0 }]);
    one.director.order({ type: "go", to: 1 });
    // 2.6 seconds at 20 frames a second.
    expect(Math.abs(one.run(200) - 53)).toBeLessThan(4);
    expect(one.said.at(-1)).toEqual({ type: "came", to: 1 });
  });

  it("turns back from wherever it is, by the same way", () => {
    const one = open();
    one.run(20);
    const poster = sheet(one);
    one.director.order({ type: "go", to: 1 });
    one.run(20);
    one.director.order({ type: "go", to: 0 });
    expect(Math.abs(one.run(200) - 20)).toBeLessThan(4);
    expect(sheet(one)).toEqual(poster);
    expect(one.said.filter(({ type }) => type === "came")).toEqual([
      { type: "came", to: 0 },
      { type: "came", to: 0 },
    ]);
  });

  it("is there at once if it is to jump, and stays there with another cause", () => {
    const one = open();
    one.director.order({ type: "go", to: 1, jump: true });
    one.run(3);
    expect(one.said.at(-1)).toEqual({ type: "came", to: 1 });
    const whole = sheet(one);
    one.director.order({ type: "harm", degree: 8 });
    one.run(3);
    expect(sheet(one)).not.toEqual(whole);
    one.director.order({ type: "harm", degree: 0 });
    one.run(3);
    expect(sheet(one)).toEqual(whole);
  });

  it("prints the poster and nothing else, whatever is going on", () => {
    const one = open();
    one.run(3);
    const poster = sheet(one);
    one.director.order({ type: "harm", degree: 5 });
    one.director.order({ type: "go", to: 1, jump: true });
    one.run(3);
    one.director.order({ type: "print", ink, width: 160, height: 200 });
    const print = one.said.find((report) => report.type === "print")!;
    const { brush } = print.picture as unknown as SoftCanvas;
    expect(brush.points).toEqual(poster);
  });
});
