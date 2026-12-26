import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildManifest } from "./scripts/manifest";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist-extension");
const built = fs.existsSync(path.join(dist, "manifest.json"));

const ALLOWED = ["activeTab", "scripting", "storage"];
const FORBIDDEN_KEYS = ["host_permissions", "optional_permissions", "optional_host_permissions", "content_scripts", "web_accessible_resources", "externally_connectable"];

function check(manifest: Record<string, unknown>) {
  expect([...(manifest.permissions as string[])].sort()).toEqual([...ALLOWED].sort());
  for (const key of FORBIDDEN_KEYS) expect(manifest).not.toHaveProperty(key);
  expect(manifest.manifest_version).toBe(3);
  expect((manifest.content_security_policy as { extension_pages: string }).extension_pages).toBe(
    "default-src 'none'; script-src 'self'"
  );
}

describe("manifest source", () => {
  it("has the three permissions, nothing else and the package version", () => {
    const manifest = buildManifest(root);
    check(manifest);
    expect(manifest.version).toBe(JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version);
  });
});

// These read the output of `pnpm build:extension`; they run after it in the check.
describe.skipIf(!built)("built extension", () => {
  it("manifest has no permission beyond the three", () => {
    check(JSON.parse(fs.readFileSync(path.join(dist, "manifest.json"), "utf8")));
  });

  it("loads no remote URL as code", () => {
    for (const file of ["background.js", "panel.js"]) {
      const code = fs.readFileSync(path.join(dist, file), "utf8");
      expect(code, file).not.toMatch(/importScripts\s*\(/);
      expect(code, file).not.toMatch(/\bimport\s*\(\s*["'`]https?:/);
      expect(code, file).not.toMatch(/\.src\s*=\s*["'`]https?:/);
      expect(code, file).not.toMatch(/setAttribute\(\s*["']src["']\s*,\s*["'`]https?:/);
      expect(code, file).not.toMatch(/\bfrom\s*["']https?:/);
      expect(code, file).not.toMatch(/\bfetch\s*\(\s*["'`]https?:/);
    }
  });

  it("the panel script ends with its result, which executeScript hands to the background", () => {
    const code = fs.readFileSync(path.join(dist, "panel.js"), "utf8");
    expect(code.trimEnd().endsWith("globalThis.__metaScanResult;")).toBe(true);
  });

  it("the panel script does not publish window.MetaScan or read script tag options", () => {
    const code = fs.readFileSync(path.join(dist, "panel.js"), "utf8");
    expect(code).not.toMatch(/window\.MetaScan\s*=/);
    expect(code).not.toContain("data-auto-enable");
  });
});
