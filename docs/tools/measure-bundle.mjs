// Measures the client JavaScript each page loads, from the production build.
// The README's byte figures (Performance) come from this script.
//
//   npm run build
//   npm run preview                     # serves the build on :4173; leave it running
//   node docs/tools/measure-bundle.mjs  # in a second terminal
//
// It opens /, each lab, the relay and the pieces, and Glyph Suite's Drum mode, in Playwright's Chromium, records every .js request,
// gzips each file at level 9 and prints one JSON object. Chunk names hash
// differently per build, so totals move by a few bytes between builds.
import { chromium } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const client = ROOT + ".svelte-kit/output/client";
const raw = (s) => readFileSync(client + s).length;
const gz = (s) => gzipSync(readFileSync(client + s), { level: 9 }).length;
const sum = (fs, f = gz) => fs.reduce((a, x) => a + f(x), 0);
const LABS = [
  "caustic-lens",
  "hang-true",
  "one-cut",
  "nine-points",
  "bone-script",
  "holo-cascade",
  "flicker-field",
  "sonic-orbit",
  "glyph-suite",
  "sense-grid",
  "quantum-docs",
  "relay",
  "pieces",
];
const b = await chromium.launch();
async function visit(path, until = "networkidle") {
  const p = await b.newPage();
  const seen = new Set();
  p.on("request", (r) => {
    const u = new URL(r.url());
    if (u.pathname.endsWith(".js")) seen.add(u.pathname);
  });
  await p.goto("http://localhost:4173" + path, { waitUntil: until });
  await p.waitForTimeout(until === "load" ? 3000 : 800);
  await p.close();
  return seen;
}
const home = await visit("/");
const labs = {};
for (const s of LABS) labs[s] = [...(await visit("/labs/" + s))].filter((x) => !home.has(x));
// Drum stops the particles' worker while it loads, which Playwright counts as a request without
// an end, so the network never looks idle.
const drum = [...(await visit("/labs/glyph-suite#drum", "load"))].filter(
  (x) => !home.has(x) && !labs["glyph-suite"].includes(x),
);
await b.close();
const uses = new Map();
for (const l of Object.values(labs)) for (const f of l) uses.set(f, (uses.get(f) ?? 0) + 1);
const all = [];
const walk = (d) => {
  for (const n of readdirSync(client + d)) {
    const p = d + "/" + n;
    if (statSync(client + p).isDirectory()) walk(p);
    else if (p.endsWith(".js")) all.push(p);
  }
};
walk("/_app");
const used = new Set([...home, ...Object.values(labs).flat()]);
const rest = all.filter((f) => !used.has(f));
// What a lab fetches only when it needs it: Drum, the workers of a mode or a question, and the
// solvers for browsers without workers.
const manifest = JSON.parse(readFileSync(client + "/.vite/manifest.json", "utf8"));
const keyOf = Object.fromEntries(
  Object.entries(manifest).map(([key, { file }]) => ["/" + file, key]),
);
const reach = (key, seen = new Set()) => {
  const { file, imports = [], dynamicImports = [] } = manifest[key];
  if (seen.has("/" + file)) return seen;
  seen.add("/" + file);
  [...imports, ...dynamicImports].forEach((k) => reach(k, seen));
  return seen;
};
const lazy = Object.fromEntries(
  LABS.map((s) => {
    const files = [
      ...labs[s]
        .filter((f) => uses.get(f) === 1 && keyOf[f])
        .reduce((seen, f) => reach(keyOf[f], seen), new Set()),
    ];
    // The manifest does not list workers, but the files that hire them name them.
    const text = files.map((f) => readFileSync(client + f, "utf8")).join("");
    const mine = (f) =>
      files.includes(f) || (f.includes("/workers/") && text.includes(f.split("/").pop()));
    return [s, rest.filter(mine)];
  }),
);
for (const l of Object.values(lazy)) for (const f of l) uses.set(f, (uses.get(f) ?? 0) + 1);
const allLazy = new Set(Object.values(lazy).flat());
const shared = [...uses].filter(([, c]) => c > 1).map(([f]) => f);
const out = {
  measured: new Date().toISOString(),
  home: { files: home.size, raw: sum([...home], raw), gzip: sum([...home]) },
  beyondHome: Object.fromEntries(
    LABS.map((s) => [s, { files: labs[s].length, gzip: sum(labs[s]) }]),
  ),
  openingDrum: { files: drum.length, gzip: sum(drum) },
  own: Object.fromEntries(
    LABS.map((s) => {
      const own = [...labs[s], ...lazy[s]].filter((f) => uses.get(f) === 1);
      return [s, { files: own.length, gzip: sum(own) }];
    }),
  ),
  sharedByLabs: { files: shared.length, gzip: sum(shared) },
  otherPages: { files: rest.length - allLazy.size, gzip: sum(rest) - sum([...allLazy]) },
  all: { files: all.length, gzip: sum(all) },
};
console.log(JSON.stringify(out, null, 1));
