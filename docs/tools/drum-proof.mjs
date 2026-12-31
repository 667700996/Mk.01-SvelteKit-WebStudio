// Checks what the README claims about the drums in Glyph Suite (5 · Deep dives).
// Seven parts, run alone or all together:
//
//   node docs/tools/drum-proof.mjs shapes   # square, disc and L against their known pitches
//   node docs/tools/drum-proof.mjs twins    # two shapes, one spectrum, and a shape that differs
//   node docs/tools/drum-proof.mjs rivals   # against Lanczos without the inverse, and plain numbering
//   node docs/tools/drum-proof.mjs wave     # against the wave equation, stepped through time
//   node docs/tools/drum-proof.mjs tune     # letters bent into chords, against the wave equation, and how rough they are
//   node docs/tools/drum-proof.mjs lab      # 22 words in the lab: missed modes, times, frames
//   node docs/tools/drum-proof.mjs chords   # the same 22 words, bent into four chords
//
// `lab` and `chords` open the production build: run `npm run build` and `npm run preview`
// first. Their browser is Playwright's Chromium on the machine's own GPU, never
// SwiftShader. The rest is Node alone. esbuild comes with Vite.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const ENGINE = fileURLToPath(new URL("../../src/lib/engine/", import.meta.url));
const LAB = "http://localhost:4173/labs/glyph-suite#drum";
// The words that Holo Cascade's proof uses: none was chosen for this one.
const WORDS =
  "MK.01 FLUID HELLO INK WATER SVELTE ADJOINT 2026 WebGL Hwan LIGHT OCEAN STONE MUSIC PAPER Seoul CODE WAVES 1999 quiet GRAVITY dream";

const { outputFiles } = await build({
  stdin: {
    contents: `export * from "./membrane"; export * from "./twins"; export * from "./strike"; export * from "../random"; export * from "./tune"; export * from "./chords";`,
    resolveDir: ENGINE + "glyph",
    loader: "ts",
  },
  bundle: true,
  format: "esm",
  write: false,
});
const engine = await import(
  "data:text/javascript;base64," + Buffer.from(outputFiles[0].contents).toString("base64")
);
const {
  discover,
  modes,
  apply,
  purge,
  tridiagonal,
  polygonLevel,
  twins,
  voice,
  synthesise,
  mulberry32,
  mallets,
  blow,
  cut,
  tune,
  check,
  mistuned,
  TUNINGS,
} = engine;

const { PI, abs, max, min, hypot, sqrt } = Math;
const percent = (x, digits = 4) => (100 * x).toFixed(digits) + "%";
const median = (list) => list.toSorted((a, b) => a - b)[list.length >> 1];
const quantile = (list, q) => list.toSorted((a, b) => a - b)[Math.floor(q * (list.length - 1))];

/** A shape in its own units on a grid of `fine` cells to one. The odd offsets keep outlines off the grid. */
function string(shape, across, down, fine) {
  const level = (x, y) => shape((x - 2.37) / fine, (y - 2.41) / fine);
  return discover(level, Math.ceil(across * fine) + 6, Math.ceil(down * fine) + 6)[0];
}
function boxed(points) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [x0, y0] = [min(...xs), min(...ys)];
  const level = polygonLevel(points);
  return [(x, y) => level(x + x0, y + y0), max(...xs) - x0, max(...ys) - y0];
}
const rectangle = (w, h, count) =>
  Array.from(
    { length: 1600 },
    (_, i) => PI * PI * ((((i % 40) + 1) / w) ** 2 + ((Math.floor(i / 40) + 1) / h) ** 2),
  )
    .sort((a, b) => a - b)
    .slice(0, count);

/** Zeros of J₀…J₁₁ below 14, by bisection on the integral that defines them. */
function discPitches(count) {
  const bessel = (n, x) => {
    let sum = 0;
    for (let i = 0; i < 400; i++) {
      const t = (PI * (i + 0.5)) / 400;
      sum += Math.cos(n * t - x * Math.sin(t));
    }
    return sum / 400;
  };
  const zeros = [];
  for (let n = 0; n < 12; n++)
    for (let x = n + 0.5; x < 14; x += 0.05) {
      let [lo, hi] = [x, x + 0.05];
      if (bessel(n, lo) * bessel(n, hi) > 0) continue;
      for (let i = 0; i < 50; i++) {
        const mid = (lo + hi) / 2;
        if (bessel(n, lo) * bessel(n, mid) > 0) lo = mid;
        else hi = mid;
      }
      zeros.push(...(n ? [lo * lo, lo * lo] : [lo * lo]));
    }
  return zeros.sort((a, b) => a - b).slice(0, count);
}

// Two letters in straight lines, one unit to a stroke's length or so.
const LETTERS = {
  F: [
    [0, 0],
    [0.32, 0],
    [0.32, 0.62],
    [0.95, 0.62],
    [0.95, 0.9],
    [0.32, 0.9],
    [0.32, 1.32],
    [1.05, 1.32],
    [1.05, 1.62],
    [0, 1.62],
  ],
  M: [
    [0, 0],
    [0.32, 0],
    [0.32, 1.1],
    [0.72, 0.1],
    [0.98, 0.1],
    [1.38, 1.1],
    [1.38, 0],
    [1.7, 0],
    [1.7, 1.62],
    [1.26, 1.62],
    [0.85, 0.55],
    [0.44, 1.62],
    [0, 1.62],
  ],
};

/**
 * Strikes a skin, steps u″ = ∇²u through time, and looks for peaks near the pitches it should
 * have. One point is the ear, or, in a letter that keeps its notes apart, one for each note.
 */
function listen(skin, width, values, phi, apart = false) {
  const n = skin.size;
  const omega = Array.from(values, sqrt);
  // A step may not outrun the stiffest point, which is one that the outline all but touches.
  let stiffest = 0;
  const [rows, cols, data] = [new Int32Array(n + 1), [], []];
  for (let i = 0; i < n; i++) {
    for (let j = skin.first[i]; j <= i; j++) {
      const a = skin.values[skin.start[i] + j - skin.first[i]];
      if (a) [cols[cols.length], data[data.length]] = [j, a];
    }
    rows[i + 1] = cols.length;
    stiffest = max(stiffest, data.at(-1));
  }
  const [C, V] = [Int32Array.from(cols), Float64Array.from(data)];
  const dt = min(0.25, 1.2 / sqrt(2 * stiffest));
  const steps = 1 << 16;
  const loudest = (shape) =>
    shape.reduce((best, p, i) => (abs(p) > abs(shape[best]) ? i : best), 0);
  const one = Math.floor(mulberry32(5)() * n);
  const ears = phi.map((shape) => (apart ? loudest(shape) : one));
  const struck = apart ? ears : [Math.floor(n * 0.4)];
  const u = new Float64Array(n);
  const v = new Float64Array(n);
  for (const point of struck)
    for (let i = 0; i < n; i++) {
      const dx = (skin.cells[i] % width) - (skin.cells[point] % width);
      const dy = Math.floor(skin.cells[i] / width) - Math.floor(skin.cells[point] / width);
      v[i] += Math.exp(-(dx * dx + dy * dy) / 4);
    }
  const heard = ears.map(() => new Float64Array(steps));
  const force = new Float64Array(n);
  for (let s = 0; s < steps; s++) {
    force.fill(0);
    for (let i = 0; i < n; i++)
      for (let e = rows[i]; e < rows[i + 1]; e++) {
        const j = C[e];
        force[i] += V[e] * u[j];
        if (j < i) force[j] += V[e] * u[i];
      }
    for (let i = 0; i < n; i++) v[i] -= dt * force[i];
    for (let i = 0; i < n; i++) u[i] += dt * v[i];
    ears.forEach((ear, k) => (heard[k][s] = u[ear] * (0.5 - 0.5 * Math.cos((2 * PI * s) / steps))));
  }
  const bin = (2 * PI) / (steps * dt);
  const errors = [];
  omega.forEach((w, k) => {
    // The time step bends high pitches a little: sin(ω dt / 2) = dt √λ / 2. Look around that,
    // two bins to each side. A mode that stands still at the ear is silent there.
    if (abs(phi[k][ears[k]]) * sqrt(n) < 0.05) return;
    w = (2 / dt) * Math.asin((dt * w) / 2);
    const near = Array.from({ length: 81 }, (_, i) => w + ((i - 40) / 20) * bin);
    const heights = near.map((w) => {
      let [re, im] = [0, 0];
      for (let s = 0; s < steps; s++) {
        re += heard[k][s] * Math.cos(w * s * dt);
        im += heard[k][s] * Math.sin(w * s * dt);
      }
      return hypot(re, im);
    });
    errors.push(near[heights.indexOf(max(...heights))] / bin - w / bin);
  });
  return { errors, bin, omega, steps };
}

/** A letter as opacities, four pixels to a cell, with room around it, and nobody next to it. */
function cutLetter(points, tall) {
  const [level, across, down] = boxed(points);
  const fine = tall / down;
  const [w, h] = [across, down].map((length) => 4 * (Math.ceil(length * fine) + 28));
  const alpha = Uint8Array.from({ length: w * h }, (_, i) => {
    const [x, y] = [i % w, Math.floor(i / w)];
    const inside = level(((x + 0.5) / 4 - 14) / fine, ((y + 0.5) / 4 - 14) / fine) * fine * 4;
    return 255 * min(1, max(0, inside + 0.5));
  });
  return cut(alpha, new Uint8Array(w * h), w, h, 4);
}

/**
 * How rough a sound is to the ear: the curve that Plomp and Levelt measured in 1965, as
 * Sethares wrote it in 1993, for every two partials. A sound twice as loud counts the same.
 */
function roughness(pitches, loud) {
  const all = loud.reduce((sum, a) => sum + a, 0);
  let sum = 0;
  for (let i = 0; i < pitches.length; i++)
    for (let j = 0; j < i; j++) {
      const [low, high] = [min(pitches[i], pitches[j]), max(pitches[i], pitches[j])];
      const apart = (0.24 / (0.021 * low + 19)) * (high - low);
      sum += min(loud[i], loud[j]) * (Math.exp(-3.5 * apart) - Math.exp(-5.75 * apart));
    }
  return (100 * sum) / all;
}

const parts = {
  shapes() {
    const square = (x, y) => min(x, 1 - x, y, 1 - y);
    const disc = (x, y) => 1 - hypot(x - 1, y - 1);
    const corner = (x, y) => min(x, 2 - x, y, 2 - y, max(1 - x, 1 - y));
    const cases = [
      ["square", square, 1, rectangle(1, 1, 40), [25, 50, 100]],
      ["disc", disc, 2, discPitches(40), [14, 28, 56]],
      // Fox, Henrici and Moler (1967) for the first; no closed form for the rest.
      ["L", corner, 2, [9.6397238440219], [15, 30, 60, 120]],
    ];
    for (const [name, shape, size, truth, grids] of cases) {
      let last = 0;
      for (const fine of grids) {
        const skin = string(shape, size, size, fine);
        const { values, counted } = modes(skin, truth.length);
        const error = truth.map((value, i) => (values[i] * fine * fine) / value - 1);
        const worst = (n) => percent(max(...error.slice(0, n).map(abs)));
        console.log(
          `  ${name.padEnd(6)} ${String(skin.size).padStart(6)} points  first ${percent(error[0])}` +
            (truth.length > 1 ? `  worst of 20 ${worst(20)}, of 40 ${worst(40)}` : "") +
            `  found ${values.length}, counted ${counted}` +
            (last ? `  order ${Math.log2(abs(last / error[0])).toFixed(2)}` : ""),
        );
        last = error[0];
      }
    }
  },

  twins() {
    // Driscoll (1997), for tiles with legs of 2; ours are 1, so λ is four times as large.
    const published = [
      2.5379439998, 3.65550971352, 5.17555935622, 6.53755744376, 7.24807786256, 9.2092949984,
    ];
    for (const fine of [30, 60]) {
      const [a, b] = twins.map((points) => {
        const skin = string(...boxed(points), fine);
        const found = modes(skin, 40);
        return {
          ...found,
          size: skin.size,
          values: Array.from(found.values, (v) => v * fine * fine),
        };
      });
      console.log(
        `  ${a.size} and ${b.size} points, found ${a.values.length} and ${b.values.length}, counted ${a.counted} and ${b.counted}`,
      );
      console.log(
        "    apart, worst of 40:        " +
          percent(max(...a.values.map((v, i) => abs(v / b.values[i] - 1)))),
      );
      console.log(
        "    from the published first six: " +
          published.map((v, i) => percent(a.values[i] / 4 / v - 1, 3)).join("  "),
      );
    }
    const around = (points) =>
      points.reduce(
        (sum, [x, y], i) =>
          sum +
          hypot(points[(i + 1) % points.length][0] - x, points[(i + 1) % points.length][1] - y),
        0,
      );
    const p = around(twins[0]);
    const long = p / 4 + sqrt((p / 4) ** 2 - 3.5);
    const box = rectangle(long, 3.5 / long, 40);
    const [skin] = [string(...boxed(twins[0]), 60)];
    const { values } = modes(skin, 40);
    const apart = box.map((v, i) => abs((values[i] * 3600) / v - 1));
    console.log(
      `  outlines ${p.toFixed(6)} and ${around(twins[1]).toFixed(6)}; a rectangle with the same area and outline:`,
    );
    console.log(
      `    apart, first ${percent(apart[0], 1)}, median of 40 ${percent(median(apart), 1)}, worst ${percent(max(...apart), 1)}`,
    );
  },

  rivals() {
    const fine = 34;
    const skin = string(...boxed(twins[0]), fine);
    const time = (work) => {
      const took = [];
      let out;
      for (let i = 0; i < 3; i++) {
        const t = performance.now();
        out = work();
        took.push(performance.now() - t);
      }
      return [median(took), out];
    };
    const [ours, found] = time(() => modes(skin, 40));
    console.log(
      `  one drum of ${skin.size} points, 40 modes. Ours: ${ours.toFixed(0)} ms, residual ${found.residual.toExponential(1)}`,
    );
    for (const residual of [1e-3, 1e-5]) {
      const [theirs, { steps, values }] = time(() => plain(skin, 40, residual));
      const worst = max(...values.map((v, i) => abs(v / found.values[i] - 1)));
      console.log(
        `  Lanczos on A itself, to a residual of ${residual}: ${theirs.toFixed(0)} ms, ${steps} steps, ${(theirs / ours).toFixed(1)}× ours; values within ${worst.toExponential(1)}`,
      );
    }
    // The same factorisation with the cells numbered row by row, as they are stored.
    const work = ({ first }) => first.reduce((sum, f, i) => sum + (i - f) ** 2, 0) / 2e6;
    for (const [name, points] of [
      ["twin A", twins[0]],
      ["M", LETTERS.M],
    ]) {
      const waves = string(...boxed(points), 60);
      const order = [...waves.cells.keys()].sort((a, b) => waves.cells[a] - waves.cells[b]);
      const rows = renumber(waves, order);
      console.log(
        `  ${name}, ${waves.size} points: ${work(waves).toFixed(1)}M products or so to factorise, ${work(rows).toFixed(1)}M if numbered row by row`,
      );
    }
  },

  wave() {
    // Strike the skin and step u″ = ∇²u through time, with no modes anywhere;
    // then look for the peaks in what one point of it does.
    const shapes = [
      ["F", LETTERS.F, 40],
      ["twin A", twins[0], 16],
      ["twin B", twins[1], 16],
    ];
    for (const [name, points, fine] of shapes) {
      const skin = string(...boxed(points), fine);
      const { values, shapes: phi } = modes(skin, 12);
      const width = Math.ceil(boxed(points)[1] * fine) + 6;
      const { errors, bin, omega, steps } = listen(skin, width, values, phi);
      console.log(
        `  ${name.padEnd(7)} ${skin.size} points, ${steps} steps: ${errors.length} of 12 modes audible at the ear, peaks within ${(max(...errors.map(abs)) + 0.025).toFixed(3)} of a frequency bin (${percent(bin / omega[0], 2)} of the lowest pitch)`,
      );
    }
    const { pitches, decays } = voice([1, 2, 5], 1, 82, 0.7);
    const wave = synthesise({ pitches, decays }, [1, 1, 1], 48000, 0.5);
    const truth = (t) =>
      pitches.reduce((sum, hz, k) => sum + Math.exp(-decays[k] * t) * Math.sin(2 * PI * hz * t), 0);
    let worst = 0;
    for (let i = 0; i < 0.39 * 48000; i++) worst = max(worst, abs(wave[i] - truth(i / 48000)));
    console.log(
      `  the recurrence against sin() and exp(), worst sample: ${worst.toExponential(1)}`,
    );
  },

  tune() {
    const rough = [];
    for (const [name, points] of Object.entries(LETTERS))
      for (const [tuning, [{ ratios }]] of Object.entries({
        major: TUNINGS.major,
        minor: TUNINGS.minor,
      })) {
        const cutting = cutLetter(points, 80);
        const began = performance.now();
        const rounds = [...tune(cutting, ratios)];
        const took = performance.now() - began;
        const [first, last] = [rounds[0], rounds.at(-1)];
        console.log(
          `  ${name} to ${tuning.padEnd(6)} ${first.cents.toFixed(0)} cents off, after ${last.round} rounds and ${took.toFixed(0)} ms ${check(last, cutting, ratios).toFixed(2)} on a grid that had no part in it; outline moved ${percent(last.moved / 80, 1)} of its height`,
        );
        // Three mallets, one on each note, on the letter as it was and as it is.
        const [before, after] = [first, last].map(({ skin, level }) => {
          const [piece] = discover(level, cutting.width, cutting.height);
          const { values, shapes } = modes(piece, 40);
          const flat = new Float32Array(values.length * piece.size);
          shapes.forEach((shape, k) => flat.set(shape, k * piece.size));
          const drum = { cells: skin.cells, shapes: flat, width: cutting.width };
          const { pitches } = voice(values, values[0], 82, 0.7);
          const loud = new Array(values.length).fill(0);
          for (const cell of mallets(drum, 3, 3)) {
            const x = cell % drum.width;
            const push = Array.from(blow(drum, x, (cell - x) / drum.width, 3.75));
            const by = sqrt(push.reduce((sum, p, k) => sum + p ** 2 / pitches[k], 0));
            push.forEach((p, k) => (loud[k] += p ** 2 / by ** 2 / pitches[k]));
          }
          return roughness(pitches, loud);
        });
        rough.push([before, after]);
        console.log(
          `    rough to the ear, struck with three mallets: ${before.toFixed(1)} before, ${after.toFixed(1)} after`,
        );
        if (tuning === "minor") continue;
        const { errors, bin, omega } = listen(
          last.skin,
          cutting.width,
          last.found.values,
          last.found.shapes,
          true,
        );
        console.log(
          `    in the wave equation: ${errors.length} of its 3 notes audible at the ear, within ${(max(...errors.map(abs)) + 0.025).toFixed(3)} of a bin, or ${(1200 * Math.log2(1 + (bin / omega[0]) * (max(...errors.map(abs)) + 0.025))).toFixed(2)} cents`,
        );
      }
  },

  async lab() {
    const { chromium } = await import("@playwright/test");
    const browser = await chromium.launch({
      channel: "chromium",
      args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
    });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(LAB);
    const reading = (name) =>
      page.locator(".telemetry div").filter({ hasText: name }).locator("dd").innerText();
    const ready = async (word) => {
      await page
        .getByText(`“${word}” is ready to strike.`)
        .or(page.getByText(/rings, lowest at/))
        .first()
        .waitFor({ state: "attached" });
    };
    const type = async (word) => {
      await page.getByLabel("Word", { exact: true }).fill(word);
      await page.getByText(`Working out how “${word}” sounds.`).waitFor({ state: "attached" });
      await ready(word);
      const missed = await reading("Missed");
      return {
        missed,
        took: parseFloat(await reading("Solved in")),
        points: await reading("Grid points"),
        modes: await reading("Modes"),
      };
    };
    await ready("DRUM");
    console.log(
      "  " +
        (await page.evaluate(() => {
          const gl = document.createElement("canvas").getContext("webgl2");
          return gl.getParameter(
            gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
          );
        })),
    );
    const took = [];
    for (const word of WORDS.split(" ")) {
      const result = await type(word);
      took.push(result.took);
      console.log(
        `  ${word.padEnd(8)} missed ${result.missed}, ${result.points} points, ${result.modes} modes, ${result.took} ms`,
      );
    }
    console.log(`  solving, median ${median(took)} ms, worst ${max(...took)} ms`);
    const fluid = [];
    for (let i = 0; i < 5; i++) {
      await type("INK");
      fluid.push((await type("FLUID")).took);
    }
    console.log(`  FLUID, five times: ${fluid.join(", ")} ms`);

    // From the click to the end of the handler, sound included, and the frames after it.
    await page.waitForTimeout(8000);
    const { strikes, frames, tasks } = await page.evaluate(async () => {
      const keys = [...document.querySelectorAll(".keys .key:not(.all)")];
      const [strikes, frames] = [[], []];
      let tasks = 0;
      new PerformanceObserver((list) => (tasks += list.getEntries().length)).observe({
        type: "longtask",
      });
      let last = performance.now();
      let live = true;
      requestAnimationFrame(function tick(now) {
        frames.push(now - last);
        last = now;
        if (live) requestAnimationFrame(tick);
      });
      for (let i = 0; i < 40; i++) {
        const t = performance.now();
        keys[i % keys.length].click();
        strikes.push(performance.now() - t);
        await new Promise((done) => setTimeout(done, 150));
      }
      live = false;
      return { strikes, frames: frames.slice(2), tasks };
    });
    console.log(
      `  a strike, sound and all: median ${median(strikes).toFixed(1)} ms, p95 ${quantile(strikes, 0.95).toFixed(1)}, worst ${max(...strikes).toFixed(1)}`,
    );
    console.log(
      `  frames while striking: median ${median(frames).toFixed(1)} ms, p95 ${quantile(frames, 0.95).toFixed(1)}, long tasks ${tasks}`,
    );
    await browser.close();
  },

  async chords() {
    const { chromium } = await import("@playwright/test");
    const browser = await chromium.launch({
      channel: "chromium",
      args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
    });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(LAB);
    await page.getByText("“DRUM” is ready to strike.").first().waitFor({ state: "attached" });
    await page.getByRole("radio", { name: "Song" }).check();
    const reading = async (name) =>
      parseFloat(
        await page.locator(".telemetry div").filter({ hasText: name }).locator("dd").innerText(),
      );
    const all = [];
    for (const word of WORDS.split(" ")) {
      await page.getByLabel("Word", { exact: true }).fill(word);
      const said = page.locator("p[aria-live]");
      await said
        .filter({ hasText: new RegExp(`“${word}” is (in tune|as near)`) })
        .waitFor({ state: "attached", timeout: 60_000 });
      const [before, cents] = await page.evaluate(() => {
        const note = [...document.querySelectorAll(".note")].map((p) => p.innerText).join(" ");
        // "within 1 cents … up to 600 cents", or "gets: 15 cents off, and 600 cents before".
        const [, is, was] = /(?:within|gets:)\s+([\d.]+).*?(?:up to|and)\s+([\d.]+) cents/s.exec(
          note,
        );
        return [was, is].map(Number);
      });
      const took = await reading("Solved in");
      all.push({ cents, took, before });
      console.log(`  ${word.padEnd(8)} up to ${before} cents off, then ${cents}, ${took} ms`);
    }
    const of = (key) => all.map((one) => one[key]);
    console.log(
      `  the worst letter of a word, on a finer grid, median and worst: before ${median(of("before"))} and ${max(...of("before"))} cents, after ${median(of("cents"))} and ${max(...of("cents"))}`,
    );
    console.log(`  time, median ${median(of("took"))} ms, worst ${max(...of("took"))} ms`);
    await browser.close();
  },
};

/** Lanczos on A, which meets the highest modes first and the lowest last. */
function plain(skin, wanted, tolerance) {
  const n = skin.size;
  const dot = (a, b) => {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += a[i] * b[i];
    return sum;
  };
  // The five entries of each row, so that a product costs what it must and no more.
  const [rows, cols, data] = [new Int32Array(n + 1), [], []];
  const lists = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++)
    for (let j = skin.first[i]; j <= i; j++) {
      const a = skin.values[skin.start[i] + j - skin.first[i]];
      if (!a) continue;
      lists[i].push([j, a]);
      if (j < i) lists[j].push([i, a]);
    }
  lists.forEach((list, i) => {
    for (const [j, a] of list) {
      cols.push(j);
      data.push(a);
    }
    rows[i + 1] = cols.length;
  });
  const [C, V] = [Int32Array.from(cols), Float64Array.from(data)];
  const random = mulberry32(1);
  let v = Float64Array.from({ length: n }, () => random() - 0.5);
  const length = sqrt(dot(v, v));
  v = v.map((x) => x / length);
  const [basis, alpha, beta] = [[], [], []];
  for (;;) {
    basis.push(v);
    const w = new Float64Array(n);
    for (let i = 0; i < n; i++) for (let e = rows[i]; e < rows[i + 1]; e++) w[i] += V[e] * v[C[e]];
    alpha.push(dot(w, v));
    const m = basis.length;
    for (let i = 0; i < n; i++) w[i] -= alpha[m - 1] * v[i];
    if (m > 1) for (let i = 0; i < n; i++) w[i] -= beta[m - 2] * basis[m - 2][i];
    const norm = purge(w, basis); // the one that ours uses
    beta.push(norm);
    v = w.map((x) => x / norm);
    if (m % 50) continue;
    const d = Float64Array.from(alpha);
    const [leak] = tridiagonal(d, Float64Array.from(beta), [m - 1]);
    const order = [...d.keys()].sort((a, b) => d[a] - d[b]).slice(0, wanted);
    if (order.every((j) => norm * abs(leak[j]) <= tolerance * d[j]))
      return { steps: m, values: order.map((j) => d[j]) };
  }
}

/** The same matrix with its unknowns in another order. */
function renumber(skin, order) {
  const place = new Int32Array(skin.size);
  order.forEach((old, i) => (place[old] = i));
  const entries = Array.from({ length: skin.size }, () => []);
  for (let i = 0; i < skin.size; i++)
    for (let j = skin.first[i]; j <= i; j++) {
      const a = skin.values[skin.start[i] + j - skin.first[i]];
      if (a) entries[max(place[i], place[j])].push([min(place[i], place[j]), a]);
    }
  const first = Int32Array.from(entries, (list) => min(...list.map(([j]) => j)));
  const start = new Int32Array(skin.size + 1);
  for (let i = 0; i < skin.size; i++) start[i + 1] = start[i] + i - first[i] + 1;
  const values = new Float64Array(start[skin.size]);
  entries.forEach((list, i) => list.forEach(([j, a]) => (values[start[i] + j - first[i]] = a)));
  return {
    size: skin.size,
    cells: Int32Array.from(order, (old) => skin.cells[old]),
    first,
    start,
    values,
  };
}

const asked = process.argv.slice(2);
for (const [name, part] of Object.entries(parts)) {
  if (asked.length && !asked.includes(name)) continue;
  console.log("— " + name);
  await part();
}
