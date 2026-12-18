import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [sveltekit()],
  test: {
    // Unit tests live beside the code they prove; tests/ is Playwright's.
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
