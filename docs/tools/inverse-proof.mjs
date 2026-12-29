// Checks what the README claims about the inverse solver behind Holo Cascade's
// Write mode (5 · Deep dives). Four parts, run alone or all together:
//
//   node docs/tools/inverse-proof.mjs gradient  # GPU against float64, cost, divergence
//   node docs/tools/inverse-proof.mjs search    # against SPSA and random search (minutes)
//   node docs/tools/inverse-proof.mjs words     # 22 words in the lab, read back by OCR
//   node docs/tools/inverse-proof.mjs time      # time to a word, and frame intervals
//
// `words` and `time` open the production build: run `npm run build` and
// `npm run preview` first. The OCR is macOS Vision, through swift; elsewhere
// `words` prints the correlations and skips the reading. The browser is Playwright's
// Chromium on the machine's own GPU (ANGLE on Metal here), never SwiftShader:
// each part prints the renderer it ran on. esbuild comes with Vite.
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

const ENGINE = fileURLToPath(new URL("../../src/lib/engine/", import.meta.url));
const LAB = "http://localhost:4173/labs/holo-cascade";
// The parameters were chosen while looking at the first ten words, so a second
// list, fixed before any of it was ever run, is the fairer test.
const WORDS = [
  "MK.01",
  "FLUID",
  "HELLO",
  "INK",
  "WATER",
  "SVELTE",
  "ADJOINT",
  "2026",
  "WebGL",
  "Hwan",
];
const HELD_OUT = [
  "LIGHT",
  "OCEAN",
  "STONE",
  "MUSIC",
  "PAPER",
  "Seoul",
  "CODE",
  "WAVES",
  "1999",
  "quiet",
  "GRAVITY",
  "dream",
];
const GRID = [128, 80];

/** The engine modules as one script, for the browser or for Node. */
async function bundle(format) {
  const { outputFiles } = await build({
    stdin: {
      contents: `export * from "./gl"; export * from "./fluid/inverse"; export * from "./fluid/reference";
                 export * from "./fluid/spectral"; export * from "./fluid/word"; export * from "./random";`,
      resolveDir: ENGINE,
    },
    bundle: true,
    write: false,
    format,
    globalName: "engine",
    target: "es2022",
  });
  return outputFiles[0].text;
}
const inNode = async () =>
  import("data:text/javascript;base64," + Buffer.from(await bundle("esm")).toString("base64"));

const launch = () =>
  chromium.launch({
    channel: "chromium",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
  });
const renderer = () => {
  const gl = document.createElement("canvas").getContext("webgl2");
  return gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL);
};
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const at = (xs, q) =>
  [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * q))];

/** A bar and a word on the solver's grid, as the scene lays them. */
const problem = (engine, text, [width, height]) => {
  const { rasteriseWord, barCoverage, barRadius } = engine;
  const shape = rasteriseWord(text, width, height, (px) => `700 ${px}px Helvetica, Arial`);
  const half = Math.min(shape.half, width * 0.42);
  const radius = barRadius(width, height, half, shape.mass);
  const ink = Float32Array.from({ length: width * height }, (_, i) =>
    barCoverage(
      (i % width) - (width - 1) / 2,
      Math.floor(i / width) - (height - 1) / 2,
      half,
      radius,
    ),
  );
  return { width, height, ink, target: shape.coverage };
};

// ------------------------------------------------------------------ gradient

async function gradient() {
  const browser = await launch();
  const page = await browser.newPage();
  await page.addScriptTag({ content: await bundle("iife") });
  await page.addScriptTag({ content: `var problem = ${problem}` });
  console.log("renderer", await page.evaluate(renderer));

  // Every force of every step, on a grid small enough for float64 in JavaScript.
  const agreement = await page.evaluate(() => {
    const [W, H] = [48, 30];
    const params = { ...engine.inverseDefaults, steps: 12 };
    const ctx = engine.createGL(document.createElement("canvas"));
    const { gl } = ctx;
    const solver = engine.createInverseSolver(ctx, W, H, params);
    const reference = new engine.Reference(W, H, params);
    const task = problem(engine, "INK", [W, H]);
    const start = new Float32Array(W * H * 4);
    task.ink.forEach((value, i) => (start[i * 4 + 2] = value));
    gl.bindTexture(gl.TEXTURE_2D, solver.start.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.FLOAT, start);
    solver.pose(task.target);
    const [bw, bh] = [engine.bandwidth(params, W), engine.bandwidth(params, H)];
    const columns = Math.min(params.steps, Math.floor(4096 / bw));
    const rows = [];
    for (let attempt = 0; attempt < 12; attempt++) {
      const before = solver.read("force");
      while (!solver.work(1));
      const measured = solver.read("gradient");
      if (attempt % 4 !== 3 && attempt !== 0) continue;
      const forces = [];
      for (let k = 0; k < params.steps; k++) {
        const force = new Float64Array(2 * W * H);
        for (let y = 0; y < bh; y++)
          for (let x = 0; x < bw; x++) {
            const from =
              4 * ((Math.floor(k / columns) * bh + y) * columns * bw + (k % columns) * bw + x);
            force[2 * (y * W + x)] = before[from];
            force[2 * (y * W + x) + 1] = before[from + 1];
          }
        forces.push(force);
      }
      const exact = reference.gradient(task, forces);
      let [aa, bb, ab, dd] = [0, 0, 0, 0];
      for (let k = 0; k < params.steps; k++)
        for (let y = 0; y < bh; y++)
          for (let x = 0; x < bw; x++) {
            const from =
              4 * ((Math.floor(k / columns) * bh + y) * columns * bw + (k % columns) * bw + x);
            const q2 = engine.wave(x, W) ** 2 + engine.wave(y, H) ** 2;
            const smooth = Math.exp(-0.5 * engine.reach(params, k) ** 2 * q2);
            for (const c of [0, 1]) {
              const a = exact.gradient[k][2 * (y * W + x) + c];
              const b = measured[from + c] * smooth;
              aa += a * a;
              bb += b * b;
              ab += a * b;
              dd += (a - b) ** 2;
            }
          }
      rows.push({ attempt, cosine: ab / Math.sqrt(aa * bb), error: Math.sqrt(dd / aa) });
    }
    solver.release();
    ctx.dispose();
    return rows;
  });
  console.log("GPU float32 against CPU float64, 48 × 30, 12 steps");
  for (const { attempt, cosine, error } of agreement)
    console.log(
      `  attempt ${attempt + 1}: cosine ${cosine.toFixed(10)}, relative error ${error.toExponential(1)}`,
    );

  const full = await page.evaluate(async ([W, H]) => {
    const params = engine.inverseDefaults;
    const ctx = engine.createGL(document.createElement("canvas"));
    const { gl } = ctx;
    const solver = engine.createInverseSolver(ctx, W, H, params);
    const task = problem(engine, "FLUID", [W, H]);
    const start = new Float32Array(W * H * 4);
    task.ink.forEach((value, i) => (start[i * 4 + 2] = value));
    gl.bindTexture(gl.TEXTURE_2D, solver.start.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.FLOAT, start);
    solver.pose(task.target);
    const whole = () => {
      while (!solver.work(1));
    };
    for (let i = 0; i < 20; i++) whole();
    await solver.settled();

    // The price of a gradient, in runs of the fluid. Alternated, so a busy machine slows both.
    const timed = async (run) => {
      const began = performance.now();
      for (let i = 0; i < 5; i++) run();
      await solver.settled();
      return (performance.now() - began) / 5;
    };
    const attempts = [];
    const runs = [];
    for (let i = 0; i < 8; i++) {
      attempts.push(await timed(whole));
      runs.push(
        await timed(() => {
          solver.take();
          solver.flow(params.steps - 1);
        }),
      );
    }
    for (let i = solver.attempts; i < 100; i++) whole();
    const fit = await solver.fit();
    solver.take();

    // What projection leaves: the cosine transform of ∇·u against that of |∇u|, in float64.
    const reference = new engine.Reference(W, H, params);
    const spill = [];
    for (let k = 0; k < params.steps; k += 5) {
      const flow = solver.flow(k);
      const data = new Float32Array(W * H * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, flow.framebuffer);
      gl.readPixels(0, 0, W, H, gl.RGBA, gl.FLOAT, data);
      const field = engine.createField(W * H);
      for (let i = 0; i < W * H; i++) for (const c of [0, 1, 2]) field[c][i] = data[i * 4 + c];
      const hat = reference.transform(field);
      let [divergence, slope] = [0, 0];
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const [a, b] = [
            engine.wave(x, W) * hat[0][y * W + x],
            engine.wave(y, H) * hat[1][y * W + x],
          ];
          divergence += (a + b) ** 2;
          slope += a * a + b * b;
        }
      spill.push(Math.sqrt(divergence / slope));
    }
    const checks = [];
    for (let seed = 1; seed <= 10; seed++) checks.push(await solver.check(seed));
    return { attempts, runs, fit, spill, checks, unknowns: solver.unknowns, error: gl.getError() };
  }, GRID);
  const ratio = full.attempts.map((a, i) => a / full.runs[i]);
  console.log(
    `${GRID.join(" × ")}, 36 steps, ${full.unknowns.toLocaleString("en")} forces, GL error ${full.error}`,
  );
  console.log(
    `  attempt ${at(full.attempts, 0.5).toFixed(1)} ms, forward run ${at(full.runs, 0.5).toFixed(1)} ms, ratio ${at(ratio, 0.5).toFixed(2)} (median of 8 × 5)`,
  );
  console.log(`  divergence left, relative: at most ${Math.max(...full.spill).toExponential(1)}`);
  console.log(
    `  after 100 attempts: correlation ${full.fit.correlation.toFixed(4)}, ink over the word's ${full.fit.ink.toFixed(4)}`,
  );
  const apart = full.checks.map(({ adjoint, measured }) => Math.abs(measured / adjoint - 1));
  console.log(
    `  the page's own check, 10 directions: median ${(at(apart, 0.5) * 100).toFixed(2)}% apart, worst ${(Math.max(...apart) * 100).toFixed(2)}%`,
  );
  await browser.close();
}

// -------------------------------------------------------------------- search

/**
 * The same loss, the same forces, the same budget in runs of the fluid, without
 * a gradient. Each method gets several settings, in all the modes and in the
 * lowest 8 × 8 only (fewer numbers to guess), and keeps the best loss it ever saw.
 */
function search(engine, { task, setting, budget }) {
  const { Reference, inverseDefaults: params, bandwidth, mulberry32 } = engine;
  const { width: W, height: H } = task;
  const reference = new Reference(W, H, params);
  const random = mulberry32(setting.seed);
  const [bw, bh] = setting.low ? [8, 8] : [bandwidth(params, W), bandwidth(params, H)];
  const size = 2 * W * H;
  const map = (fill) =>
    Array.from({ length: params.steps }, (_, k) => {
      const out = new Float64Array(size);
      for (let y = 0; y < bh; y++)
        for (let x = 0; x < bw; x++)
          for (const c of [0, 1]) out[2 * (y * W + x) + c] = fill(k, 2 * (y * W + x) + c);
      return out;
    });
  const loss = (forces) =>
    reference.loss(reference.forward(task.ink, forces).ink, task.target).value;
  const gaussian = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

  let forces = map(() => 0);
  const first = loss(forces);
  let best = first;
  let early = first; // the best at the price of the adjoint's own attempts
  if (setting.method === "SPSA") {
    for (let i = 0; i < budget / 2; i++) {
      const c = setting.probe / (i + 1) ** 0.101;
      const flip = map(() => (random() < 0.5 ? -1 : 1));
      const ahead = loss(map((k, j) => forces[k][j] + c * flip[k][j]));
      const behind = loss(map((k, j) => forces[k][j] - c * flip[k][j]));
      const slope = (ahead - behind) / (2 * c);
      const step = (setting.rate * slope) / (1 + i / 10) ** 0.602;
      forces = map((k, j) => forces[k][j] - step * flip[k][j]);
      best = Math.min(best, ahead, behind);
      if (2 * (i + 1) <= setting.fair) early = best;
    }
    best = Math.min(best, loss(forces));
  } else {
    let sigma = setting.sigma;
    for (let i = 0; i < budget; i++) {
      const next = map((k, j) => forces[k][j] + sigma * gaussian());
      const value = loss(next);
      // The one-fifth rule: widen after a success, narrow after a failure.
      if (value < best) [best, forces, sigma] = [value, next, sigma * 1.5];
      else sigma *= 1.5 ** -0.25;
      if (i < setting.fair) early = best;
    }
  }
  return { ...setting, first, early, best };
}

async function compare() {
  const browser = await launch();
  const page = await browser.newPage();
  await page.addScriptTag({ content: await bundle("iife") });
  await page.addScriptTag({ content: `var problem = ${problem}` });
  const task = await page.evaluate((grid) => {
    const { width, height, ink, target } = problem(engine, "FLUID", grid);
    return { width, height, ink: [...ink], target: [...target] };
  }, GRID);
  await browser.close();

  const attempts = 60;
  const fair = Math.round(attempts * 2.2); // what an attempt costs in runs; see `gradient`
  const budget = attempts * 4;
  const solve = (jobs) => {
    const results = [];
    const queue = [...jobs];
    const lane = async () => {
      while (queue.length) {
        const job = queue.shift();
        const result = await new Promise((resolve, reject) => {
          const worker = new Worker(fileURLToPath(import.meta.url), {
            workerData: { task, ...job },
          });
          worker.once("message", resolve).once("error", reject);
        });
        results.push(result);
        console.log(" ", JSON.stringify(result));
      }
    };
    return Promise.all(Array.from({ length: 5 }, lane)).then(() => results);
  };

  const settings = [];
  for (const low of [false, true]) {
    for (const rate of [1e-4, 5e-4, 1e-3, 1e-2])
      settings.push({ method: "SPSA", low, rate, probe: low ? 0.2 : 0.02 });
    for (const sigma of [0.02, 0.2]) settings.push({ method: "(1+1)-ES", low, sigma });
  }
  const trial = (setting, seed) => ({ setting: { ...setting, seed, fair }, budget });
  const [adjoint, ...others] = (
    await solve([
      { setting: { method: "adjoint" }, attempts },
      ...settings.map((setting) => trial(setting, 1)),
    ])
  ).sort((a, b) => (b.method === "adjoint") - (a.method === "adjoint"));
  // The best setting of each method gets two more seeds.
  const finest = (list, key = "best") => list.reduce((a, b) => (a[key] < b[key] ? a : b));
  const again = ["SPSA", "(1+1)-ES"].flatMap((method) => {
    const { first, early, best, seed, ...setting } = finest(
      others.filter((r) => r.method === method),
    );
    return [2, 3].map((seed) => trial(setting, seed));
  });
  others.push(...(await solve(again)));

  console.log(`loss at rest ${adjoint.first.toFixed(2)}`);
  console.log(`adjoint, ${attempts} attempts: ${adjoint.best.toFixed(2)}`);
  for (const [runs, key] of [
    [fair, "early"],
    [budget, "best"],
  ]) {
    const best = finest(others, key);
    console.log(
      `best of ${others.length} searches after ${runs} runs: ${best[key].toFixed(2)} (${best.method}), ${(best[key] / adjoint.best).toFixed(1)} times the adjoint's`,
    );
  }
}

/** The optimiser of inverse.ts, on the float64 gradient. */
function descend(engine, { task, attempts }) {
  const { Reference, inverseDefaults: params, schedule } = engine;
  const reference = new Reference(task.width, task.height, params);
  const size = 2 * task.width * task.height;
  const zero = () => Array.from({ length: params.steps }, () => new Float64Array(size));
  const [forces, momentum] = [zero(), zero()];
  const scale = new Float64Array(params.steps);
  let first = 0;
  for (let i = 1; i <= attempts; i++) {
    const { value, gradient } = reference.gradient(task, forces);
    if (i === 1) first = value;
    const rate = schedule(params, i - 1);
    gradient.forEach((g, k) => {
      let square = 0;
      for (const x of g) square += x * x;
      scale[k] = 0.99 * scale[k] + 0.01 * (square / (size / 2));
      const norm = Math.sqrt(scale[k] / (1 - 0.99 ** i) + 1e-12);
      for (let j = 0; j < size; j++) {
        momentum[k][j] = 0.9 * momentum[k][j] + 0.1 * g[j];
        forces[k][j] -= (rate * momentum[k][j]) / (1 - 0.9 ** i) / norm;
      }
    });
  }
  const best = reference.loss(reference.forward(task.ink, forces).ink, task.target).value;
  return { method: "adjoint", first, best };
}

// --------------------------------------------------------------------- words

const status = (page) =>
  page.evaluate(() => {
    const read = (name) =>
      [...document.querySelectorAll(".telemetry dt")].find((dt) => dt.textContent === name)
        ?.nextElementSibling.textContent;
    return {
      hud: document.querySelector(".hud")?.textContent ?? "",
      attempts: parseInt(read("Attempts") ?? "0"),
      correlation: parseFloat(read("Correlation")),
      ink: parseFloat(read("Ink / word’s")),
      grid: read("Solver grid"),
    };
  });

async function words() {
  const folder = mkdtempSync(join(tmpdir(), "inverse-proof-"));
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(LAB);
  console.log("renderer", await page.evaluate(renderer));
  // The readout sits on the ink; hide it, so the reader sees ink alone.
  const bare = await page.addStyleTag({ content: ".hud, .transport { opacity: 0 !important }" });
  await bare.evaluate((style) => (style.media = "print"));
  const rows = [];
  for (const word of [...WORDS, ...HELD_OUT]) {
    await page.getByLabel("Word", { exact: true }).fill("");
    await page.waitForTimeout(400);
    await page.getByLabel("Word", { exact: true }).fill(word);
    const time = page.getByRole("slider", { name: "Time" });
    await time.waitFor({ timeout: 60_000 });
    await bare.evaluate((style) => (style.media = "all"));
    const shots = {};
    const steps = await time.evaluate((input) => Math.round(+input.max - 14));
    for (const [name, step] of [
      ["first", 0],
      ["last", steps],
    ]) {
      await time.fill(String(step));
      await page.waitForTimeout(250);
      shots[name] = join(folder, `${word}-${name}.png`);
      await page.locator(".stage").screenshot({ path: shots[name] });
    }
    // The telemetry now measures the frame just photographed.
    rows.push({ word, ...(await status(page)), ...shots });
    await bare.evaluate((style) => (style.media = "print"));
  }
  await browser.close();

  let read = null;
  if (process.platform === "darwin") {
    const script = fileURLToPath(new URL("ocr.swift", import.meta.url));
    const files = rows.flatMap(({ first, last }) => [first, last]);
    read = execFileSync("swift", [script, ...files], { encoding: "utf8" }).split("\n");
  }
  rows.forEach((row, i) => {
    const [first, last] = read ? [read[2 * i], read[2 * i + 1]] : ["", ""];
    row.right = last.replace(/\s/g, "").toLowerCase() === row.word.toLowerCase();
    row.blank = first.trim() === "";
    console.log(
      `  ${row.word.padEnd(8)} correlation ${row.correlation.toFixed(2)}, ink ${row.ink}%, ${row.grid}, attempt ${row.attempts}` +
        (read ? `  first frame reads "${first}", last reads "${last}"` : ""),
    );
  });
  for (const [name, part] of [
    ["tuned on", rows.slice(0, WORDS.length)],
    ["held out", rows.slice(WORDS.length)],
  ]) {
    const count = (key) => part.filter((r) => r[key]).length;
    console.log(
      `${name}: mean correlation ${mean(part.map((r) => r.correlation)).toFixed(3)}` +
        (read
          ? `, last frame read ${count("right")} of ${part.length}, first frame ${part.length - count("blank")}`
          : ""),
    );
  }
  console.log("pictures in", folder);
}

// ---------------------------------------------------------------------- time

async function time() {
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(LAB);
  console.log("renderer", await page.evaluate(renderer));
  await page.evaluate(() => {
    window.frames = [];
    let last = 0;
    const tick = (now) => {
      if (last) window.frames.push([now, now - last]);
      last = now;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.getByRole("slider", { name: "Time" }).waitFor({ timeout: 60_000 });
  const ready = [];
  const solving = [];
  const playing = [];
  for (let i = 0; i < 6; i++) {
    const began = await page.evaluate(() => performance.now());
    await page.getByRole("button", { name: ["HELLO", "INK"][i % 2], exact: true }).click();
    await page.getByRole("progressbar").waitFor();
    await page.getByRole("slider", { name: "Time" }).waitFor({ timeout: 60_000 });
    const found = await page.evaluate(() => performance.now());
    // The solver polishes the word for another forty attempts; then only playback is left.
    await page.waitForFunction(
      () => +document.querySelector(".telemetry dl > div:nth-child(2) dd").textContent >= 100,
      null,
      { timeout: 60_000 },
    );
    const done = await page.evaluate(() => performance.now());
    await page.waitForTimeout(5000);
    const frames = await page.evaluate(() => window.frames);
    ready.push((found - began) / 1000);
    solving.push(...frames.filter(([t]) => t > began + 300 && t < found).map(([, d]) => d));
    playing.push(...frames.filter(([t]) => t > done + 100).map(([, d]) => d));
  }
  const { grid } = await status(page);
  await browser.close();
  console.log(
    `solver grid ${grid}; time to a word, s: ${ready.map((s) => s.toFixed(1)).join(", ")}; median ${at(ready, 0.5).toFixed(1)}`,
  );
  for (const [name, xs] of [
    ["solving", solving],
    ["playing", playing],
  ])
    console.log(
      `frame interval while ${name}: p50 ${at(xs, 0.5).toFixed(1)}, p95 ${at(xs, 0.95).toFixed(1)}, p99 ${at(xs, 0.99).toFixed(1)} ms (${xs.length} frames)`,
    );
}

if (!isMainThread) {
  const engine = await inNode();
  const run = workerData.setting.method === "adjoint" ? descend : search;
  parentPort.postMessage(run(engine, workerData));
} else {
  const parts = { gradient, search: compare, words, time };
  const asked = process.argv.slice(2);
  for (const name of asked.length ? asked : Object.keys(parts)) {
    console.log("— " + name);
    await parts[name]();
  }
}
