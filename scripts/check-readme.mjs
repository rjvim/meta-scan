// Checks that the README snippets match the file built in dist/:
// the pinned version, the sha384 hash, and the size claims.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const root = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, root));
const pkg = JSON.parse(read("package.json").toString("utf8"));
const readme = read("README.md").toString("utf8");
const built = read("dist/auto.global.js");

const hash = "sha384-" + createHash("sha384").update(built).digest("base64");
const rawKb = (built.length / 1000).toFixed(1);
const gzKb = (gzipSync(built, { level: 9 }).length / 1000).toFixed(1);

const problems = [];

const pins = [...readme.matchAll(/meta-scan@(\d+\.\d+\.\d+[\w.-]*)/g)].map((m) => m[1]);
if (pins.length === 0) problems.push("README pins no version");
for (const v of new Set(pins)) {
  if (v !== pkg.version) problems.push(`README pins ${v}, package.json is ${pkg.version}`);
}

const hashes = [...readme.matchAll(/sha384-[A-Za-z0-9+/]+=*/g)].map((m) => m[0]);
if (hashes.length === 0) problems.push("README has no integrity hash");
for (const h of new Set(hashes)) {
  if (h !== hash) problems.push(`README hash ${h} is not the built file's ${hash}`);
}

const gzClaims = [...readme.matchAll(/about ([\d.]+) kB gzipped/g)].map((m) => m[1]);
const rawClaims = [...readme.matchAll(/([\d.]+) kB raw/g)].map((m) => m[1]);
if (gzClaims.length === 0) problems.push("README has no gzipped size claim");
if (rawClaims.length === 0) problems.push("README has no raw size claim");
for (const gz of gzClaims) {
  if (gz !== gzKb) problems.push(`README says ${gz} kB gzipped, built file is ${gzKb} kB`);
}
for (const raw of rawClaims) {
  if (raw !== rawKb) problems.push(`README says ${raw} kB raw, built file is ${rawKb} kB`);
}

if (problems.length > 0) {
  for (const p of problems) console.error("check:readme: " + p);
  process.exit(1);
}
console.log(`check:readme ok: ${pkg.version} ${hash} ${gzKb} kB gzipped, ${rawKb} kB raw`);
