/**
 * A reader that has nothing to do with this site: macOS Vision, through ocr.swift. What it reads is what
 * somebody else would. Elsewhere than on macOS there is none.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("ocr.swift", import.meta.url));

/** What is read in each of these pictures, or null for each where there is no Vision. */
export function vision(files, word = "") {
  if (process.platform !== "darwin" || !files.length) return files.map(() => null);
  const env = { ...process.env, LANGUAGES: /\p{Script=Hangul}/u.test(word) ? "ko-KR" : "en-US" };
  const lines = execFileSync("swift", [SCRIPT, ...files], { encoding: "utf8", env }).split("\n");
  return lines.slice(0, files.length);
}

/** Two texts are the same but for spaces, and for large and small letters. */
export const alike = (one, other) =>
  one !== null && one.replace(/\s/g, "").toLowerCase() === other.replace(/\s/g, "").toLowerCase();

/** A folder for pictures: the one that was asked for, or a new one. */
export const folderFor = (name) => mkdtempSync(join(tmpdir(), `${name}-`));

/** Writes greys as a picture that every program opens: 0 is white, 1 is black. */
export function savePgm(path, { width, height, ink }, larger = 1) {
  const rows = new Uint8Array(width * larger * height * larger);
  for (let y = 0; y < height * larger; y++)
    for (let x = 0; x < width * larger; x++)
      rows[y * width * larger + x] =
        255 *
        (1 -
          Math.min(1, Math.max(0, ink[Math.floor(y / larger) * width + Math.floor(x / larger)])));
  writeFileSync(
    path,
    Buffer.concat([Buffer.from(`P5 ${width * larger} ${height * larger} 255\n`), rows]),
  );
}
