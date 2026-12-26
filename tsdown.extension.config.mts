import { defineConfig } from "tsdown";
import fs from "node:fs";
import path from "node:path";

const pkg = JSON.parse(
  fs.readFileSync(path.resolve(import.meta.dirname, "./package.json"), "utf8")
) as { version: string };

// Two self-contained scripts, no chunks, no remote code.
const shared = {
  format: ["iife" as const],
  minify: true,
  sourcemap: false,
  clean: false,
  dts: false,
  target: "es2022",
  platform: "browser" as const,
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
    __META_SCAN_VERSION__: JSON.stringify(pkg.version),
  },
  css: false as const,
  loader: { ".css": "text" as const },
  deps: { alwaysBundle: [/.*/] },
  outExtensions: () => ({ js: ".js" }),
  outputOptions: { entryFileNames: "[name].js" },
  outDir: "./dist-extension",
};

export default defineConfig([
  { ...shared, entry: { background: "./extension/src/background.ts" }, clean: true },
  {
    ...shared,
    entry: { panel: "./extension/src/panel.ts" },
    // The last value of an injected file is what executeScript returns.
    // postFooter is added after minify, which would drop a bare name.
    outputOptions: { ...shared.outputOptions, postFooter: "globalThis.__metaScanResult;" },
  },
]);
