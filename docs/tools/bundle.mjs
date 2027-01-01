/** Parts of the engine as they stand in src, for the tools in this folder: in Node, or in a page. */
import { fileURLToPath } from "node:url";
import { build } from "vite";

const ENGINE = fileURLToPath(new URL("../../src/lib/engine/", import.meta.url));

/** All that these modules export, as one script. A page finds it under `name`. */
export async function bundle(modules, name) {
  const all = {
    name: "all",
    resolveId: (id) => (id.endsWith("engine-parts") ? "engine-parts" : null),
    load: (id) =>
      id === "engine-parts"
        ? modules.map((one) => `export * from ${JSON.stringify(ENGINE + one)};`).join("\n")
        : null,
  };
  const [{ output }] = await build({
    configFile: false,
    logLevel: "warn",
    plugins: [all],
    build: {
      write: false,
      minify: false,
      target: "es2022",
      lib: { entry: "engine-parts", formats: [name ? "iife" : "es"], name },
    },
  });
  return output[0].code;
}

/** The same modules here and now. */
export const load = async (modules) =>
  import("data:text/javascript;base64," + Buffer.from(await bundle(modules)).toString("base64"));
