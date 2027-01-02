import { beforeAll, describe, expect, it } from "vitest";
import { createMover } from "../gas/gas";
import { REACH } from "../gas/work";
import { mulberry32 } from "../random";
import { through, type Hand } from "../relay/hands/hand";
import { blank, eye, likeness, stroke, type Picture } from "../relay/picture";
import { hands } from "../relay/stations";
import { digest, hex } from "../works/pieces/digest";
import { causeIn, checksum, isPng, withCause } from "../works/pieces/png";
import { DEGREES, harmed, harms } from "./harm";
import { KINDS, type Causes, type Kind } from "./kinds";
import { pack, PieceError, unpack, type Piece } from "./piece";
import { commission, type CommissionJob, type CommissionNews } from "./work";

/** A T, thick enough for all of them. */
function wish() {
  const to = blank();
  stroke(
    to,
    [
      [180, 80],
      [330, 80],
    ],
    26,
  );
  stroke(
    to,
    [
      [255, 80],
      [255, 180],
    ],
    26,
  );
  return to;
}
const wanted = eye(wish());
/** Deep, and quick with a million numbers, which toEqual is not. */
function same(a: unknown, b: unknown): boolean {
  if (ArrayBuffer.isView(a) && ArrayBuffer.isView(b)) {
    const [p, q] = [a, b] as unknown as [number[], number[]];
    return p.length === q.length && p.every((v, i) => v === q[i]);
  }
  if (typeof a !== "object" || !a || !b) return Object.is(a, b);
  const [p, q] = [a, b] as Record<string, unknown>[];
  const keys = Object.keys(p);
  return keys.length === Object.keys(q).length && keys.every((key) => same(p[key], q[key]));
}
const text = (words: string) => new TextEncoder().encode(words);

describe("the digest", () => {
  it("is SHA-256, by the examples of its standard", () => {
    const known: [string, string][] = [
      ["", "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"],
      ["abc", "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"],
      [
        "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq",
        "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
      ],
    ];
    for (const [message, hash] of known) expect(hex(digest(text(message)))).toBe(hash);
  });

  it("agrees with the browser's own at every length around a block", async () => {
    const random = mulberry32(2);
    for (let length = 50; length < 140; length += 3) {
      const message = Uint8Array.from({ length }, () => 256 * random());
      const own = new Uint8Array(await crypto.subtle.digest("SHA-256", message));
      expect(digest(message)).toEqual(own);
    }
  });
});

/** The smallest PNG there is: one grey point. */
const POINT = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNoAAAAggCBd81ytgAAAABJRU5ErkJggg==",
  ),
  (sign) => sign.charCodeAt(0),
);

describe("a picture that carries a cause", () => {
  it("has the checksums that PNG asks for", () => {
    // Of the end of every PNG file.
    expect(checksum(text("IEND"))).toBe(0xae426082);
  });

  it("gives the bytes back, and is the same picture otherwise", () => {
    const cause = Uint8Array.from({ length: 999 }, (_, i) => i % 251);
    const file = withCause(POINT, cause);
    expect(isPng(file)).toBe(true);
    expect(causeIn(file)).toEqual(cause);
    expect(causeIn(POINT)).toBeNull();
    // Everything before it, and the last chunk after it, are as they were.
    const end = POINT.length - 12;
    expect(file.slice(0, end)).toEqual(POINT.slice(0, end));
    expect(file.slice(-12)).toEqual(POINT.slice(-12));
  });
});

describe("pieces", () => {
  const found = {} as { [K in Kind]: Causes[K] };
  const pieces = {} as Record<Kind, Piece>;
  beforeAll(() => {
    for (const kind of KINDS) {
      found[kind] = through((hands[kind] as unknown as Hand<Causes[Kind]>).find(wanted)) as never;
      pieces[kind] = pack(kind, found[kind]);
    }
  });
  const happen = (kind: Kind, cause: Causes[Kind]): Picture => {
    const come = (hands[kind] as unknown as Hand<Causes[Kind]>).happen(cause);
    return "next" in come ? through(come) : come;
  };

  it.each(KINDS)("%s opens as what was saved, bit for bit", (kind) => {
    const { cause, bytes, name } = pieces[kind];
    const file = withCause(POINT, bytes);
    const opened = unpack(file);
    expect(same(opened, { kind, cause, bytes, name })).toBe(true);
    // Writing it down again changes nothing more.
    expect(same(pack(kind, opened.cause).bytes, bytes)).toBe(true);
    const [a, b] = [happen(kind, cause), happen(kind, opened.cause)];
    expect(a.ink.every((v, i) => v === b.ink[i])).toBe(true);
    expect(likeness(wanted, eye(a))).toBeGreaterThan(kind === "life" ? 0.7 : 0.8);
  });

  it("loses nothing that a workshop could tell by rounding", () => {
    const most = (a: ArrayLike<number>, b: ArrayLike<number>) =>
      Array.from(a).reduce((far, v, i) => Math.max(far, Math.abs(v - b[i])), 0);
    const opened = <K extends Kind>(kind: K) => pieces[kind].cause as Causes[K];
    // Millimetres, and shares of the loudest a sound can be.
    expect(most(found.glass.relief, opened("glass").relief)).toBeLessThan(5.1e-6);
    for (const k of [0, 1, 2])
      expect(most(found.machine.works.cams[k], opened("machine").works.cams[k])).toBeLessThan(
        5.1e-6,
      );
    expect(most(found.sound, opened("sound"))).toBeLessThan(1 / 65_000);
    expect(same(opened("solid"), found.solid)).toBe(true);
    expect(opened("life").before).toEqual(found.life.before);
  });

  it("keeps the gas to the last bit, though not the order of the marbles", () => {
    const places = ({ now, before }: Causes["marbles"]) =>
      Array.from({ length: now.length / 2 }, (_, i) =>
        [now[2 * i], now[2 * i + 1], before[2 * i], before[2 * i + 1]].join(),
      ).sort();
    const kept = pieces.marbles.cause as Causes["marbles"];
    expect(places(kept)).toEqual(places(found.marbles));
    // And the order is nothing to the laws of motion.
    const later = [found.marbles, kept].map(({ now, before }) => {
      const gas = { now: now.slice(), before: before.slice() };
      createMover(now.length / 2)(gas, REACH);
      return places(gas);
    });
    expect(later[1]).toEqual(later[0]);
  });

  it("refuses a file with a single bit changed, wherever it is", () => {
    const random = mulberry32(8);
    const { bytes } = pieces.life;
    const file = withCause(POINT, bytes);
    for (let at = 0; at < file.length; at++) {
      const bent = file.slice();
      bent[at] ^= 1 << Math.floor(8 * random());
      // Without its signature it is no picture. Everywhere else somebody has been at it.
      expect(() => unpack(bent)).toThrow(at < 8 ? PieceError : /damaged|no cause/);
    }
    for (let k = 0; k < 60; k++) {
      const bent = bytes.slice();
      bent[Math.floor(random() * bytes.length)] ^= 1 << Math.floor(8 * random());
      expect(() => unpack(bent)).toThrow(PieceError);
      // Also where somebody has put it into a picture again.
      expect(() => unpack(withCause(POINT, bent))).toThrow(PieceError);
    }
  });

  it("refuses a cause in another picture than its own", () => {
    const file = withCause(POINT, pieces.life.bytes);
    const chunk = file.slice(POINT.length - 12, -12);
    const other = POINT.slice();
    // Another grey, with the checksum that it asks for.
    const from = other.findIndex(
      (_, i) => String.fromCharCode(...other.subarray(i, i + 4)) === "IDAT",
    );
    const size = new DataView(other.buffer).getUint32(from - 4);
    other[from + 6] ^= 1;
    new DataView(other.buffer).setUint32(
      from + 4 + size,
      checksum(other.subarray(from, from + 4 + size)),
    );
    const moved = Uint8Array.of(...other.slice(0, -12), ...chunk, ...other.slice(-12));
    expect(causeIn(other)).toBeNull();
    expect(() => unpack(moved)).toThrow(/damaged/);
  });

  it("refuses a well sealed file that asks for more than is ever made", () => {
    const { before } = pieces.life.cause as Causes["life"];
    const huge = { ...before, width: 600, height: 600, cells: new Uint8Array(360_000) };
    const cause = { ...(pieces.life.cause as Causes["life"]), before: huge };
    // Whoever writes it down has to know better already.
    expect(() => pack("life", cause)).toThrow(/damaged/);
    expect(() => pack("sound", new Float32Array(4e5))).toThrow(/damaged/);
    expect(() => pack("sound", new Float32Array())).toThrow(/damaged/);
    // All of the gas in one place would never have done with pushing.
    const { now } = pieces.marbles.cause as Causes["marbles"];
    const heap = now.map((_, i) => now[i % 2]);
    expect(() => pack("marbles", { now: heap, before: heap })).toThrow(/damaged/);
    const [quick, still] = [now.map((v) => v - 2 ** 23), now];
    expect(() => pack("marbles", { now: still, before: quick })).toThrow(/damaged/);
    // Cams that touch their shaft, and glass a metre thick.
    const { works, ...rest } = pieces.machine.cause as Causes["machine"];
    const flat = works.cams.map((cam) => cam.map(() => 0)) as typeof works.cams;
    expect(() => pack("machine", { ...rest, works: { ...works, cams: flat } })).toThrow(/damaged/);
    const { relief, pane } = pieces.glass.cause as Causes["glass"];
    expect(() => pack("glass", { pane, relief: relief.map((z) => 1000 * z) })).toThrow(/damaged/);
  });

  it("says what is wrong with a file that is no piece", () => {
    expect(() => unpack(POINT)).toThrow(/no cause/);
    expect(() => unpack(text("Lorem ipsum dolor sit amet"))).toThrow(/no cause/);
    expect(() => unpack(new Uint8Array())).toThrow(/no cause/);
    const later = pieces.life.bytes.slice();
    later[0] = 9;
    expect(() => unpack(withCause(POINT, later))).toThrow(/later version/);
  });

  it.each(KINDS)("%s is harmed by degrees, the same way each time", (kind) => {
    const cause = pieces[kind].cause as never;
    const out = eye(happen(kind, cause));
    expect(harms[kind].degrees).toHaveLength(DEGREES);
    const like = [0, DEGREES - 1].map((degree) =>
      likeness(out, eye(happen(kind, harmed(kind, cause, degree)))),
    );
    expect(same(harmed(kind, cause, 3), harmed(kind, cause, 3))).toBe(true);
    expect(like[1]).toBeLessThan(0.75);
    // The gas alone does not get over the least there is.
    if (kind === "marbles") expect(like[0]).toBeLessThan(0.8);
    else expect(like[0]).toBeGreaterThan(kind === "life" ? 0.8 : 0.95);
  });
});

describe("a commission", () => {
  const run = (job: CommissionJob) => [...commission(job)];
  const made = (news: CommissionNews[]) => news[0] as Extract<CommissionNews, { type: "piece" }>;

  it("makes a piece, opens it and tests it", () => {
    const { piece, said, outcome } = made(
      run({ type: "make", kind: "life", picture: wish(), sizes: [] }),
    );
    expect(said).toMatch(/generations? ago/);
    expect(outcome.like).toBeGreaterThan(0.7);
    expect(outcome.reading).toBeNull();

    const opened = made(run({ type: "open", bytes: piece.bytes, sizes: [] }));
    expect(opened.piece).toEqual(piece);
    // Nobody who opens it is told what it was meant to be.
    expect(same(opened.outcome, { ...outcome, like: null })).toBe(true);

    const tests = run({ type: "test", bytes: piece.bytes, sizes: [] });
    expect(tests.map((one) => one.type === "harmed" && one.degree)).toEqual([...Array(8).keys()]);
  });

  it("does not call it a cause if something else comes of it", () => {
    // Smaller than a cell of Life, which is there or is not.
    const speck = blank();
    stroke(speck, [[256, 128]], 4);
    expect(() => run({ type: "make", kind: "life", picture: speck, sizes: [] })).toThrow(
      /nothing like it/,
    );
  });

  it("has nothing to make of an empty sheet", () => {
    expect(() => run({ type: "make", kind: "life", picture: blank(), sizes: [] })).toThrow();
  });
});
