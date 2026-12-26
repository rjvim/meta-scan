import { defineConfig } from "vitest/config";
import path from "node:path";

// The built stylesheet may not exist in a fresh checkout; tests never need it.
const stubProcessedCss = {
  name: "stub-processed-css",
  enforce: "pre" as const,
  resolveId(id: string) {
    return id.endsWith("styles.processed.css") ? "\0processed-css" : null;
  },
  load(id: string) {
    return id === "\0processed-css" ? "export default '';" : null;
  },
};

export default defineConfig({
  plugins: [stubProcessedCss],
  resolve: {
    alias: { "~": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    environment: "happy-dom",
    include: ["src/**/*.test.ts"],
  },
});
