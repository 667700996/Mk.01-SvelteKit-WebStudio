/**
 * How true Hang True hangs, with the code of the page on one thread. For every letter of a list of
 * words: how far its mould is from it, and then three checks of that mould. What comes out of it is hung
 * up by a search that knows nothing of the letter. It is let go, and swings for ten seconds until the air
 * becomes thick. And it is hung up once more with every triangle cut in four, as a body that nobody made
 * the mould for, and asked there whether it would rather lean over. That tells how far the page is off.
 * Then the mould that the page saves, which it works out once more with finer pieces: whether it is found
 * and closed all around, and, where the page is far off, how far it hangs off itself with each of those
 * pieces cut in four. At last the plain way, in the same gel: cast the letter, see how far off
 * it hangs, move every point of the mould by as much, and so on.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/hang-proof.mjs [kPa, 24] [words]   # in another
 */
import { chromium } from "@playwright/test";
import { bundle, load } from "./bundle.mjs";

const KPA = Number(process.argv[2] ?? 24);
const WORDS = process.argv[3]?.split(",") ?? [
  ...[
    "JELLY",
    "WOBBLY",
    "DROP",
    "KNOT",
    "SOFT",
    "LIGHT",
    "HEAVY",
    "GRAVITY",
    "HANG",
    "jelly",
    "QUICK",
    "WORDS",
    "MK.01",
  ],
  ...["그네", "젤리", "무게", "중력", "빛", "물질", "한글", "꽃", "신호"],
];
/** Where the page is farther off than this, in millimetres, it is looked at what it saves. */
const FAR = 0.5;
/** The plain way is over when it is so near, in millimetres, or after so many rounds. */
const NEAR = 0.1;
const ROUNDS = 60;
const E = await load([
  "soft/work",
  "soft/mould",
  "soft/body",
  "soft/rest",
  "soft/rubber",
  "soft/swing",
  "ground/mesh",
]);
const DOWN = [0, -E.EARTH, 0];

// Only a browser knows what the letters look like.
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:4173/labs/hang-true#word=I");
await page.addScriptTag({ content: await bundle(["soft/letters"], "letters") });
const drawn = await page.evaluate(async (words) => {
  const { fontFamily } = getComputedStyle(document.body);
  const all = [];
  for (const word of words) {
    await document.fonts.load(`800 64px ${fontFamily}`, word);
    all.push({ word, ...window.letters.hangable(word, fontFamily) });
  }
  return all;
}, WORDS);
await browser.close();

const middle = (numbers) => numbers.toSorted((a, b) => a - b)[numbers.length >> 1];
const last = (all) => [...all].at(-1);
const farthest = (a, b) => {
  let most = 0;
  for (let i = 0; i < a.length; i += 3)
    most = Math.max(most, Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]));
  return most;
};
/** What comes of it, and how many milliseconds it takes: the middle of so many times. */
const timed = (work, often = 1) => {
  let answer;
  const all = Array.from({ length: often }, () => {
    const began = performance.now();
    answer = work();
    return performance.now() - began;
  });
  return [answer, middle(all)];
};
const round = (v) => (v < 10 ? v.toFixed(2) : v.toFixed(0));

/** What the six points of a curved triangle count for at a place in it. */
const shares = (s, t) => {
  const r = 1 - s - t;
  return [r * (2 * r - 1), s * (2 * s - 1), t * (2 * t - 1), 4 * r * s, 4 * s * t, 4 * t * r];
};
/** The corners of its four parts, and the middles of their sides, as places in it. */
const FOUR = [
  [0, 0, 0.5, 0, 0, 0.5],
  [0.5, 0, 1, 0, 0.5, 0.5],
  [0, 0.5, 0.5, 0.5, 0, 1],
  [0.5, 0, 0.5, 0.5, 0, 0.5],
].map(([s0, t0, s1, t1, s2, t2]) => [
  [s0, t0],
  [s1, t1],
  [s2, t2],
  [(s0 + s1) / 2, (t0 + t1) / 2],
  [(s1 + s2) / 2, (t1 + t2) / 2],
  [(s2 + s0) / 2, (t2 + t0) / 2],
]);

/** The same letter with every triangle cut in four, and the mould as it lies in there. */
function inFour({ mesh, floors, flat }, made) {
  const known = new Map();
  const points = [];
  /** For every new point the six it lies between, and what each counts for. */
  const from = [];
  const middle = (k, [s, t]) => {
    const six = mesh.triangles[k];
    const much = shares(s, t);
    const at = [0, 1].map((i) => six.reduce((sum, p, n) => sum + much[n] * mesh.points[p][i], 0));
    // Two triangles have the same side, and the same points on it.
    const name = at.map((v) => v.toFixed(5)).join();
    if (!known.has(name)) {
      known.set(name, points.push(at) - 1);
      from.push({ six, much });
    }
    return known.get(name);
  };
  const triangles = mesh.triangles.flatMap((_, k) =>
    FOUR.map((places) => places.map((place) => middle(k, place))),
  );
  const top = Math.max(...mesh.points.map(([, y]) => y));
  const fine = E.bodyOf({ points, triangles, rim: [] }, E.THICK, (_, y) => y > top - 1e-6);
  const on = new Float64Array(fine.wish.length);
  from.forEach(({ six, much }, p) => {
    for (let floor = 0; floor < floors; floor++)
      for (let i = 0; i < 3; i++)
        on[3 * (floor * fine.flat + p) + i] = six.reduce(
          (sum, q, n) => sum + much[n] * made[3 * (floor * flat + q) + i],
          0,
        );
  });
  return { fine, on };
}

/** Lets it go from the mould, and waits. */
function swung(body, made, stuff) {
  const swing = E.createSwing(body, made, stuff);
  const around = { pull: DOWN, grip: null };
  for (let i = 0; i < 300; i++) swing.step(1 / 30, { ...around, calm: 1 });
  for (let i = 0; i < 60; i++) swing.step(1 / 12, { ...around, calm: 20 });
  return farthest(swing.now, body.wish);
}

/** Moves every point of the mould by what it misses, until it misses nothing, or for too long. */
function plainWay(body, stuff) {
  let made = body.wish;
  for (let round = 1; round <= ROUNDS; round++) {
    const there = last(E.hung(body, made, stuff, DOWN, 3));
    if (there?.share !== 1) return { round, off: null };
    const off = farthest(there.now, body.wish);
    if (off < NEAR) return { round, off };
    made = made.map((v, i) => v - there.now[i] + body.wish[i]);
  }
  return { round: ROUNDS, off: null };
}

/** How far off a mould hangs in a body that is cut finer than the one it was made for. */
function missed(body, made, stuff) {
  const { fine, on } = inFour(body, made);
  const there = last(E.hung(fine, on, stuff, DOWN, 3));
  if (there?.share !== 1) return { miss: Infinity, leans: 0 };
  return { miss: farthest(there.now, fine.wish), leans: E.leans(fine, on, there.now, stuff) };
}

/** How many sides of triangles have no other triangle on them: none, if they close around something. */
function gaps(faces) {
  const sides = new Map();
  const name = (p) => p.map(Math.fround).join();
  for (const face of faces)
    face.forEach((p, i) => {
      const side = `${name(p)}|${name(face[(i + 1) % 3])}`;
      sides.set(side, (sides.get(side) ?? 0) + 1);
    });
  return [...sides].filter(
    ([side, often]) => often !== 1 || !sides.has(side.split("|").reverse().join("|")),
  ).length;
}

const all = [];
/** A letter that comes twice is looked at once. */
const known = new Set();
console.log(
  `${KPA} kPa\nletter · gel · mould off · hangs off · swings to · cut finer · saved, cut finer still · plain way · time`,
);
for (const { word, names, pieces } of drawn) {
  console.log(`\n${word}`);
  for (const [i, piece] of pieces.entries()) {
    const part = i - pieces.findIndex(({ letter }) => letter === piece.letter);
    const name = `${names[piece.letter]} ${part + 1}`;
    if (known.has(name)) continue;
    known.add(name);
    const body = E.cutUp(piece);
    const [cast, took] = timed(() => body && last(E.mouldFor(body, KPA)));
    if (!cast?.done) {
      console.log(`  ${names[piece.letter]}: no mould`);
      all.push({ none: true });
      continue;
    }
    const { kPa } = cast;
    const stuff = E.gel(kPa);
    const moved = farthest(cast.made, body.wish);
    const there = last(E.hung(body, cast.made, stuff, DOWN, 3));
    const off = there?.share === 1 ? farthest(there.now, body.wish) : Infinity;
    const rests = swung(body, cast.made, stuff);
    const { miss, leans } = missed(body, cast.made, stuff);
    const fine = E.cutUp(piece, E.FINE, E.ROUND);
    const [saved, working] = timed(() => fine && last(E.mouldFor(fine, kPa)));
    const holes = saved?.done ? gaps(E.mouldFaces(fine.mesh, saved.made, fine.floors)) : Infinity;
    const wrong =
      saved?.done && miss > FAR ? missed(fine, saved.made, E.gel(saved.kPa)).miss : null;
    const [plain, slow] = timed(() => plainWay(body, stuff), 3);
    // What this page takes for the same question: one gel, and no search for it.
    const [, quick] = timed(() => last(E.castOf(body, stuff, DOWN, 3)), 3);
    const firmer = saved?.kPa > 1.01 * kPa;
    const file = { holes, wrong, working, firmer };
    all.push({ took, moved, off, rests, miss, leans, plain, slow, quick, kPa, ...file });
    console.log(
      `  ${names[piece.letter]}: ${kPa.toFixed(0)} kPa · ${round(moved)} mm · ${off.toExponential(0)} mm · ${round(rests)} mm · ${round(miss)} mm${leans ? ", and leans" : ""} · ${holes ? "no file" : wrong === null ? "—" : `${round(wrong)} mm`}${firmer ? ` at ${saved.kPa.toFixed(0)} kPa` : ""} · ${plain.off === null ? `lost in round ${plain.round}` : `${plain.round} rounds`} · ${(took / 1000).toFixed(1)} s`,
    );
  }
}
const good = all.filter(({ none }) => !none);
const of = (key) => good.map((one) => one[key]);
const count = (test) => `${good.filter(test).length} of ${good.length}`;
console.log(
  `\n${all.length} pieces, ${good.length} moulds, ${count(({ kPa }) => kPa < KPA * 1.01)} in the gel asked for`,
);
console.log(
  `mould off: up to ${round(Math.max(...of("moved")))} mm, ${round(middle(of("moved")))} in the middle`,
);
console.log(
  `hangs off: ${Math.max(...of("off")).toExponential(1)} mm at most; let go, they rest within ${round(Math.max(...of("rests")))} mm`,
);
const hanging = of("miss").filter((v) => v < Infinity);
console.log(
  `cut finer: ${hanging.length} hang, off by ${round(middle(hanging))} mm in the middle and ${round(Math.max(...hanging))} at most; within 1.5 mm: ${count(({ miss }) => miss < 1.5)}; ${good.filter(({ leans }) => leans).length} of them lean over`,
);
console.log(
  `saved: ${count(({ holes }) => !holes)} are whole and pass all tests again, ${good.filter(({ firmer }) => firmer).length} in a firmer gel; worked out in ${(middle(of("working")) / 1000).toFixed(1)} s in the middle, ${(Math.max(...of("working")) / 1000).toFixed(1)} s at most`,
);
const finished = good.filter(({ wrong }) => wrong !== null);
console.log(
  `${finished.length} of ${good.filter(({ miss }) => miss > FAR).length} that are more than ${FAR} mm off, as saved and cut finer still: off by ${round(middle(finished.map(({ wrong }) => wrong)))} mm in the middle and ${round(Math.max(...finished.map(({ wrong }) => wrong)))} at most`,
);
console.log(
  `plain way: ${count(({ plain }) => plain.off !== null)} come within ${NEAR} mm, in ${middle(good.filter(({ plain }) => plain.off !== null).map(({ plain }) => plain.round))} rounds in the middle; of those cast more than 30 mm off: ${good.filter(({ plain, moved }) => moved > 30 && plain.off !== null).length} of ${good.filter(({ moved }) => moved > 30).length}`,
);
console.log(
  `time for the same gel: ${middle(of("quick")).toFixed(0)} ms in the middle, and ${middle(of("slow")).toFixed(0)} ms the plain way; ${middle(good.map(({ quick, slow }) => slow / quick)).toFixed(1)} times as long in the middle`,
);
console.log(
  `time with the search for a gel: ${middle(of("took")).toFixed(0)} ms in the middle, ${(Math.max(...of("took")) / 1000).toFixed(1)} s at most`,
);
