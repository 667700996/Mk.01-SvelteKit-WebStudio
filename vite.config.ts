import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [sveltekit()],
  build: {
    rollupOptions: {
      output: {
        // What a page and its solver both need gets a chunk of its own. Left inside the page's, the
        // solver would import the page, and SvelteKit would no longer know which CSS the page needs.
        manualChunks: (id) => (id.endsWith("/engine/bone/sheet.ts") ? "sheet" : undefined),
      },
    },
  },
  test: {
    // Unit tests live beside the code they prove; tests/ is Playwright's.
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
