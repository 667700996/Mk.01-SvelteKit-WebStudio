// Rebuilds six of the seven diagram image pairs in docs/media/diagrams.
//
// Every Mermaid block in README.md that is followed by a folded image fallback
// is rendered again into that image, so the fallback can't drift from the
// diagram. Light uses Mermaid's default theme and dark its dark theme (the pair
// GitHub uses), both on a transparent background. The bundle sankey
// (js-flow-*.svg) is not rebuilt here: it was rendered from js-flow.mmd and
// then recoloured to the README palette.
//
// Usage: node docs/tools/diagrams.mjs
// Mermaid CLI 12.2.0 is fetched with npx unless MMDC names a local binary;
// MMDC_PUPPETEER may name a Puppeteer config file (for a local Chrome).
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const mmdc = process.env.MMDC
  ? [process.env.MMDC]
  : ["npx", "--yes", "@mermaid-js/mermaid-cli@12.2.0"];
const puppeteer = process.env.MMDC_PUPPETEER ? ["-p", process.env.MMDC_PUPPETEER] : [];

function render(input, output, theme) {
  const [cmd, ...pre] = mmdc;
  const args = [...pre, "-q", "-i", input, "-o", ROOT + output, "-t", theme, "-b", "transparent"];
  execFileSync(cmd, [...args, ...puppeteer], { stdio: "pipe" });
}

const md = readFileSync(ROOT + "README.md", "utf8");
const tmp = mkdtempSync(tmpdir() + "/diagrams-");
const after =
  /^\s*(?:<sub>[\s\S]*?<\/sub>\s*)?<details>\s*<summary><b>Static image of this diagram<\/b><\/summary>(?:(?!<\/details>)[\s\S])*?<picture>\s*<source media="\(prefers-color-scheme: dark\)" srcset="([^"]+)">\s*<img src="([^"]+)"/;
let n = 0;
for (const b of md.matchAll(/```mermaid\n([\s\S]*?)\n```/g)) {
  const m = md.slice(b.index + b[0].length, b.index + b[0].length + 1200).match(after);
  if (!m) continue;
  const [, dark, light] = m;
  writeFileSync(tmp + "/in.mmd", b[1]);
  render(tmp + "/in.mmd", light, "default");
  render(tmp + "/in.mmd", dark, "dark");
  console.log("rendered", light, dark);
  n++;
}

console.log(n, "diagram pairs");
const folds = md.split("<b>Static image of this diagram</b>").length - 1;
if (n !== folds) {
  console.error(
    `README.md has ${folds} folded diagram images; ${folds - n} matched no Mermaid block.`,
  );
  process.exitCode = 1;
}
