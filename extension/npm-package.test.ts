import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/** The npm package holds the plug-in only; nothing of the extension goes in. */
const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const built = fs.existsSync(path.join(dist, "auto.global.js"));

// These read the output of `pnpm build`; the release job runs it before the tests.
describe.skipIf(!built)("npm package", () => {
  it("lists dist, README, LICENSE and package.json only", () => {
    const out = execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const parsed = JSON.parse(out) as unknown;
    // A list in npm 11 and older, an object by package name in newer ones.
    const [pack] = Object.values(parsed as object) as { files: { path: string }[] }[];
    const files = pack.files.map((file) => file.path);
    expect(files).toContain("dist/auto.global.js");
    expect(files.filter((file) => !file.startsWith("dist/")).sort()).toEqual([
      "LICENSE",
      "README.md",
      "package.json",
    ]);
  }, 30_000);

  it("has no call to a chrome API and no extension source in dist", () => {
    for (const name of fs.readdirSync(dist, { recursive: true, encoding: "utf8" })) {
      const file = path.join(dist, name);
      if (fs.statSync(file).isDirectory()) continue;
      const text = fs.readFileSync(file, "utf8");
      expect(/\bchrome\s*\??\./.test(text), `${name} uses chrome.*`).toBe(false);
      expect(text.includes("extension/src"), `${name} holds extension source`).toBe(false);
    }
  });
});
