import { describe, expect, it } from "vitest";
import { crossings, inItself } from "../../../../docs/tools/crossings.mjs";
import { finish } from "../../../unit";
import { CUT, FOLDED, momentOf, onwards, OPEN } from "./act";
import { survey } from "./corridors";
import { linesOf, printed } from "./creases";
import { moved } from "./flat";
import { glyphs, sheetOf, sheetsFor } from "./letters";
import { depthAt } from "./front";
import { filmOf, LINE_LOOKS, LOOKS, type Mesh, meshOf, PAPER_LOOKS, resting, WIDE } from "./mesh";
import { motion, waysOf } from "./motion";
import { fold } from "./search";
import { areaOf, isInside } from "./shape";
import { levelsOf } from "./stack";
import { folder } from "./work";

const shape = sheetOf(glyphs("LI", ""), [3], 2);
const { creased: sheet, flat: lying, heights } = finish(fold(survey(linesOf(shape))))!;
const moves = finish(motion(sheet, lying, heights));
const { points, edges, faces } = sheet;
const at = (frame: number, point: number) =>
  [0, 1, 2].map((axis) => moves.frames[3 * (frame * moves.points + point) + axis]);
const last = moves.count - 1;

describe("the way from flat to folded", () => {
  it("begins with the sheet as it is, in the middle of the table", () => {
    points.forEach(([x, y], i) => {
      const [u, v, w] = at(0, i);
      expect(Math.hypot(u - x + shape.width / 2, v - y + shape.height / 2, w)).toBeLessThan(1e-4);
    });
  });

  it("ends with every corner where the folds put it", () => {
    const home = new Map(
      faces.flatMap((corners, face) =>
        face ? corners.map((corner) => [corner, lying.facetOf[face]] as const) : [],
      ),
    );
    const wanted = points.map((point, i) => moved(lying.facets[home.get(i)!].move, point));
    const off = at(last, 0)[0] - wanted[0][0];
    wanted.forEach(([x, y], i) => {
      const [u, v, w] = at(last, i);
      expect(Math.hypot(u - x - off, v - y, w)).toBeLessThan(0.02);
    });
  });

  it("goes in small steps, never far from the length that each line has", () => {
    expect(moves.stretch.whole).toBeGreaterThan(0);
    expect(moves.stretch.whole).toBeLessThan(0.05);
    // No line gives more than the one that gives most, and that one is measured again here.
    let most = 0;
    for (let k = 0; k < moves.count; k++)
      for (const { from, to } of edges) {
        const [a, b] = [from, to].map((i) =>
          moves.frames.slice(3 * (k * moves.points + i)).slice(0, 3),
        );
        const flat = Math.hypot(points[from][0] - points[to][0], points[from][1] - points[to][1]);
        most = Math.max(
          most,
          Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / flat - 1),
        );
      }
    expect(moves.stretch.most).toBeCloseTo(most, 9);
    let furthest = 0;
    for (let k = 1; k < moves.count; k++)
      for (let i = 0; i < points.length; i++) {
        const [a, b] = [at(k - 1, i), at(k, i)];
        furthest = Math.max(furthest, Math.hypot(...a.map((v, axis) => v - b[axis])));
      }
    expect(furthest).toBeLessThan(0.12 * shape.width);
    // In the middle it stands up from the table, and never goes below it.
    const heightAt = (k: number) => points.map((_, i) => at(k, i)[2]);
    expect(Math.max(...heightAt(last >> 1))).toBeGreaterThan(1);
    for (let k = 0; k < moves.count; k++) expect(Math.min(...heightAt(k))).toBeGreaterThan(-1e-4);
  });

  /** The length of folds that bend the way they should at a moment, and the other way. Flat ones have no side. */
  const bentAt = (k: number) => {
    const ways = waysOf(sheet, lying, heights);
    let [right, wrong] = [0, 0];
    edges.forEach(({ from, to, left, right: other }, edge) => {
      if (!ways[edge]) return;
      const middle = (face: number) =>
        [0, 1, 2].map(
          (axis) => faces[face].reduce((sum, i) => sum + at(k, i)[axis], 0) / faces[face].length,
        );
      const [a, b, l, r] = [at(k, from), at(k, to), middle(left), middle(other)];
      const [u, v, w] = [b, l, r].map((p) => p.map((x, axis) => x - a[axis]));
      const across = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      // Above the plane of its neighbour is towards the eye.
      const above = across.reduce((sum, x, axis) => sum + x * w[axis], 0);
      if (Math.abs(above) < 0.05 * Math.hypot(...across) * Math.hypot(...w)) return;
      const length = Math.hypot(...u);
      if (Math.sign(above) === -ways[edge]) right += length;
      else wrong += length;
    });
    return { right, wrong };
  };

  it("bends every fold to the side that it is meant for, once all have begun", () => {
    const { right, wrong } = bentAt(18);
    expect(right).toBeGreaterThan(100);
    expect(wrong).toBe(0);
  });

  it("comes to lie in the order that was found", () => {
    // Nearly folded, what still stands open stands open to the right side.
    for (const k of [22, 28]) {
      const { right, wrong } = bentAt(k);
      expect(right).toBeGreaterThan(80);
      expect(wrong).toBe(0);
    }
    for (const k of [31, 34]) {
      const { right, wrong } = bentAt(k);
      expect(right).toBeGreaterThan(30);
      // The paper gives a little, and the shortest folds may give the most.
      expect(wrong).toBeLessThan(0.1 * right);
    }
    // And then nothing stands open any more.
    expect(bentAt(38)).toEqual({ right: 0, wrong: 0 });
  });

  it("opens the folds that clasp most of the stack first, which keeps paper out of paper", () => {
    // The count itself: two squares of two panels that cross in a line of length 1, and that lie side by side.
    const square = (x: number, up: boolean) =>
      [0, 1, 3, 2].map((n) => {
        const [u, v] = [(n & 1) - 0.5, (n >> 1) - 0.5];
        return up ? [x, u, v] : [u, v, 0];
      });
    const two = [0, 4].flatMap((n) => [
      [n, n + 1, n + 2, n],
      [n, n + 2, n + 3, n],
    ]);
    expect(crossings([...square(0, false), ...square(0.1, true)], two)).toBeCloseTo(1, 9);
    expect(crossings([...square(0, false), ...square(0.6, true)], two)).toBe(0);

    const word = finish(fold(survey(linesOf(sheetsFor("HELLO", "")[0]))))!;
    const [apart, together] = [undefined, 0].map((spread) => {
      const way = finish(motion(word.creased, word.flat, word.heights, spread));
      const length = inItself(word.creased, word.flat.facetOf, way).reduce((sum, v) => sum + v, 0);
      return { length, gives: way.stretch.whole };
    });
    expect(apart.length).toBeLessThan(0.6 * together.length);
    expect(apart.gives).toBeLessThan(0.9 * together.gives);
  });
});

/** What sorts of line there are on it. */
const linesOn = ({ lines }: Mesh) =>
  new Set(lines.looks.filter((_, i) => i % LINE_LOOKS === LINE_LOOKS - 1));

describe("the sheet for the GPU", () => {
  const folding = {
    facetOf: lying.facetOf,
    upright: lying.facets.map(({ upright }) => upright),
    levels: levelsOf(lying, heights),
    heights,
    ways: waysOf(sheet, lying, heights),
  };
  const film = filmOf(sheet, moves);
  const place = (mesh: { points: number }, frame: number, id: number) =>
    film.texels.subarray(4 * (frame * mesh.points + id), 4 * (frame * mesh.points + id) + 3);

  it("covers the paper once, seen from above", () => {
    const mesh = meshOf(sheet, folding);
    const { ids, count } = mesh.paper;
    expect(film.texels.length).toBe(4 * WIDE * film.rows);
    let area = 0;
    for (let i = 0; i < count; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => place(mesh, 0, ids[3 * (i + k)]));
      const part = ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
      expect(part).toBeGreaterThan(-1e-3);
      area += part;
    }
    expect(area).toBeCloseTo(shape.width * shape.height, 1);
  });

  it("prints a word for which there are no folds, in pieces that are fans too", () => {
    const word = sheetOf(glyphs("종이접기", ""), [3], 2);
    const plain = printed(word);
    let [all, blue] = [0, 0];
    plain.faces.forEach((corners, face) => {
      if (!face) return;
      const loop = corners.map((i) => plain.points[i]);
      loop.forEach(([x, y], i) => {
        const [[a, b], [c, d]] = [1, 2].map((k) => loop[(i + k) % loop.length]);
        expect((a - x) * (d - y) - (b - y) * (c - x)).toBeGreaterThan(-1e-6);
      });
      const middle = [0, 1].map((k) => loop.reduce((sum, p) => sum + p[k], 0) / loop.length);
      all += areaOf(loop);
      if (isInside(word, [middle[0], middle[1]])) blue += areaOf(loop);
    });
    expect(all).toBeCloseTo(word.width * word.height, 4);
    expect(blue).toBeCloseTo(
      word.loops.reduce((sum, loop) => sum + areaOf(loop), 0),
      4,
    );
    // Nothing on it looks like a fold.
    expect(linesOn(meshOf(plain, null))).toEqual(new Set([LOOKS.rim, LOOKS.cut]));
  });

  it("closes every fold with a strip, and knows a cut from a fold", () => {
    const [plain, known] = [meshOf(sheet, null), meshOf(sheet, folding)];
    const folds = folding.ways.reduce((sum, way) => sum + Math.abs(way), 0);
    expect(known.paper.count - plain.paper.count).toBe(6 * folds);
    expect(linesOn(known)).toEqual(new Set([LOOKS.away, LOOKS.towards, LOOKS.rim, LOOKS.cut]));
    // As long as nothing is known, a fold is only a line.
    expect(linesOn(plain).has(LOOKS.away)).toBe(false);
  });

  it("draws half of each line on either face beside it, with the face on its left", () => {
    const { lines } = meshOf(sheet, folding);
    const drawn = edges.filter(
      ({ kind }, i) => folding.ways[i] || kind === "rim" || kind === "cut",
    );
    const halves = drawn.reduce(
      (sum, { left, right }) => sum + Number(!!left) + Number(!!right),
      0,
    );
    expect(lines.count).toBe(halves);
    for (let i = 0; i < lines.count; i++) {
      const [a, b, heart] = lines.ids.subarray(3 * i, 3 * i + 3);
      const own = faces[heart - points.length + 1];
      expect(own).toContain(a);
      const middle = [0, 1].map((k) => own.reduce((sum, n) => sum + points[n][k], 0) / own.length);
      const [[x, y], [u, v]] = [points[a], points[b]];
      expect((u - x) * (middle[1] - y) - (v - y) * (middle[0] - x)).toBeGreaterThan(0);
    }
  });

  it("knows the place of all paper in the stack, and which of it will lie on its face", () => {
    const { looks, count } = meshOf(sheet, folding).paper;
    // The top comes first, so that nobody has to draw what is under it.
    for (let i = 3; i < count; i += 3)
      expect(Math.abs(looks[PAPER_LOOKS * i + 2])).toBeLessThanOrEqual(
        Math.abs(looks[PAPER_LOOKS * (i - 3) + 2]),
      );
    const places = new Set<number>();
    for (let i = 0; i < count; i++) places.add(looks[PAPER_LOOKS * i + 2]);
    const wanted = lying.facets.map(({ upright }, i) => (heights[i] + 1) * (upright ? 1 : -1));
    expect(places).toEqual(new Set(wanted));
  });

  it("goes by the order of the layers from halfway on, and by nothing else at the end", () => {
    for (const share of [0, 0.3, 0.44]) expect(depthAt(share)).toBe(0);
    // It never jumps, or paper would.
    for (let share = 0; share < 1; share += 0.01) {
      const by = depthAt(share + 0.01) - depthAt(share);
      expect(by).toBeGreaterThanOrEqual(0);
      expect(by).toBeLessThan(0.5);
    }
    // At the end the order alone counts, up to a stack of any height.
    expect(depthAt(1)).toBeGreaterThan(6);
  });

  it("knows how much room each part takes", () => {
    const [wanted, rest] = film.rooms[last];
    // Folded, what falls out lies above the line, and everything else below.
    expect(wanted[1]).toBeGreaterThan(-0.02);
    expect(rest[4]).toBeLessThan(0.02);
    const [first] = filmOf(sheet, resting(sheet)).rooms;
    expect(first[1].map(Math.abs)).toEqual(
      [shape.width / 2, shape.height / 2, 0, shape.width / 2, shape.height / 2, 0].map((v) =>
        expect.closeTo(v, 4),
      ),
    );
  });
});

describe("the three acts", () => {
  it("folds, cuts and opens, with no jump between them", () => {
    expect(momentOf(0)).toEqual({ share: 0, knife: null, back: 0, apart: 0, open: 0 });
    expect(momentOf(FOLDED).share).toBe(1);
    expect(momentOf(CUT)).toMatchObject({ share: 1, knife: null, apart: 1, open: 0 });
    expect(momentOf(OPEN)).toMatchObject({ share: 0, apart: 1, open: 1 });
    for (let time = 0; time < OPEN; time += 0.01) {
      const [a, b] = [momentOf(time), momentOf(time + 0.01)];
      for (const key of ["share", "apart", "open"] as const)
        expect(Math.abs(b[key] - a[key])).toBeLessThan(0.05);
      expect(Math.abs(b.back - a.back)).toBeLessThan(0.15);
      // Whenever there is a knife, the eye is far enough back to see all of it. It comes and goes by degrees.
      if (a.knife && a.knife.size > 0.1) expect(a.back).toBeGreaterThan(0.9);
      expect(Math.abs((b.knife?.size ?? 0) - (a.knife?.size ?? 0))).toBeLessThan(0.2);
    }
    // The knife goes one way only, and is down while it does. The cut comes open behind it.
    for (let time = 1.1; time < 1.88; time += 0.01) {
      const [now, next] = [momentOf(time), momentOf(time + 0.01)];
      const [knife, on] = [now.knife!, next.knife!];
      expect(on.along).toBeGreaterThanOrEqual(knife.along);
      if (on.along > knife.along) expect(Math.min(knife.lift, on.lift)).toBeLessThan(1e-9);
      if (knife.along < 1) expect(now.apart).toBeLessThanOrEqual(knife.along);
    }
  });

  it("rests at the end of each act, and stops at the end of the last", () => {
    let state = { time: 0, rest: 0 };
    const stops: number[] = [];
    let seconds = 0;
    while (state.time < OPEN && seconds < 60) {
      state = onwards(state.time, state.rest, 0.05);
      if (state.rest === 0.3) stops.push(state.time);
      seconds += 0.05;
    }
    expect(stops).toEqual([FOLDED, CUT, OPEN]);
    expect(seconds).toBeGreaterThan(7);
    // Who comes by sees the word fall out before ten seconds are over.
    expect(seconds).toBeLessThan(9);
  });
});

describe("the work", () => {
  it("shows the sheet, then its folds, then how it moves", () => {
    const seen = [...folder(sheetOf(glyphs("T", ""), [3], 2))];
    const order = seen.map(({ type }) => type).filter((type, i, all) => type !== all[i - 1]);
    expect(order).toEqual(["laid", "looking", "folded", "moving", "moved"]);
    const news = seen.find((one) => one.type === "folded")!;
    if (news.type !== "folded") throw new Error("not folded");
    const { facts, levels, ways } = news.sheet;
    expect(facts.mountains + facts.valleys).toBeGreaterThan(facts.facets / 2);
    expect(facts.mountains + facts.valleys).toBeLessThanOrEqual(ways.filter(Boolean).length);
    expect(facts.facets).toBe(levels.length);
  });
});
