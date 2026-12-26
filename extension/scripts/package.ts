/** Zips dist-extension/ into meta-scan-extension-<version>.zip next to it. */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const { version } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) as { version: string };
const zip = path.join(root, `dist-extension-${version}.zip`);
fs.rmSync(zip, { force: true });
execFileSync("zip", ["-r", "-q", zip, "."], { cwd: path.join(root, "dist-extension") });
console.log(zip);
