import { defineConfig } from "tsdown";
import fs from "node:fs";
import path from "node:path";

const banner = `/**
 * MetaScan - Metadata Extraction Tool
 * Copyright (c) ${new Date().getFullYear()}
 * MIT License
 */`;

const pkg = JSON.parse(
  fs.readFileSync(path.resolve(import.meta.dirname, "./package.json"), "utf8")
) as { version: string };
const versionDefine = JSON.stringify(pkg.version);

const nodeEnv = process.env.NODE_ENV || "development";

// Read the processed CSS file directly
const inlineProcessedCss = (): string => {
  const cssPath = path.resolve(import.meta.dirname, "./src/ui/styles.processed.css");
  if (fs.existsSync(cssPath)) {
    return fs.readFileSync(cssPath, "utf8");
  }
  console.warn(
    "Warning: styles.processed.css not found, is the CSS build step missing?"
  );
  return "";
};

const library = {
  format: ["cjs", "esm"] as ("cjs" | "esm")[],
  dts: true,
  sourcemap: true,
  target: "es2018",
  platform: "browser" as const,
  banner: { js: banner },
  define: {
    "process.env.NODE_ENV": JSON.stringify(nodeEnv),
    __META_SCAN_VERSION__: versionDefine,
  },
  css: false as const,
  deps: { onlyBundle: false as const },
  loader: { ".css": "text" as const },
  outExtensions: ({ format }: { format: string }) => ({
    js: format === "cjs" ? ".js" : ".mjs",
    dts: format === "cjs" ? ".d.ts" : ".d.mts",
  }),
  outDir: "./dist",
};

// One build per entry so no shared chunks appear in dist.
export default defineConfig([
  { ...library, entry: ["./src/index.ts"], clean: true },
  { ...library, entry: ["./src/auto.ts"], clean: false },
  // Server entry: no preact, no css, no window
  { ...library, entry: { core: "./src/core/index.ts" }, clean: false, platform: "neutral" as const },
  // Browser bundle (IIFE)
  {
    entry: { "auto.global": "./src/auto.ts" },
    format: ["iife"],
    globalName: "MetaScan",
    minify: nodeEnv === "production",
    sourcemap: true,
    clean: false,
    dts: false,
    target: "es2018",
    platform: "browser",
    banner: { js: banner },
    define: {
      "process.env.NODE_ENV": JSON.stringify(nodeEnv),
      "process.env.INLINE_CSS": JSON.stringify(inlineProcessedCss()),
      __META_SCAN_VERSION__: versionDefine,
    },
    css: false,
    loader: { ".css": "text" },
    deps: { alwaysBundle: [/.*/] },
    outExtensions: () => ({ js: ".js" }),
    outputOptions: { entryFileNames: "[name].js" },
    outDir: "./dist",
  },
]);
