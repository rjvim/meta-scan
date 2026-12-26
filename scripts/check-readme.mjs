// Checks that the README matches the file built in dist/: every version it
// names, the sha384 hash, and the size claims.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

// "meta-scan@1.2.3", "meta-scan-1.2.3.tgz", "version 1.2.3", "Change `1.2.3`"
const VERSIONS = /(?:meta-scan[@-]|\bversion\s+`?|\bchange\s+`)(\d+\.\d+\.\d+(?:-[0-9a-z]+(?:\.\d+)*)?)/gi;

function checkSize(claims, bytes, label) {
  if (claims.length === 0) return [`README has no ${label} size claim`];
  const kb = bytes / 1000;
  return claims.flatMap((claim) => {
    if (!/^\d+$/.test(claim)) return [`README says ${claim} kB ${label}, write whole kB`];
    // Under 1 kB off is fine: the gzipped size differs a little between Node versions.
    if (Math.abs(Number(claim) - kb) < 1) return [];
    return [`README says ${claim} kB ${label}, built file is ${Math.round(kb)} kB`];
  });
}

export function checkReadme({ readme, version, built }) {
  const hash = "sha384-" + createHash("sha384").update(built).digest("base64");
  const gzipped = gzipSync(built, { level: 9 }).length;
  const all = (pattern) => [...new Set([...readme.matchAll(pattern)].map((m) => m[1]))];
  const problems = [];

  const versions = all(VERSIONS);
  if (versions.length === 0) problems.push("README names no version");
  for (const v of versions) {
    if (v !== version) problems.push(`README names version ${v}, package.json is ${version}`);
  }

  const hashes = all(/(sha384-[A-Za-z0-9+/]+=*)/g);
  if (hashes.length === 0) problems.push("README has no integrity hash");
  for (const h of hashes) {
    if (h !== hash) problems.push(`README hash ${h} is not the built file's ${hash}`);
  }

  problems.push(...checkSize(all(/([\d.]+) kB gzipped/g), gzipped, "gzipped"));
  problems.push(...checkSize(all(/([\d.]+) kB raw/g), built.length, "raw"));

  const summary = `${version} ${hash} ${Math.round(gzipped / 1000)} kB gzipped, ${Math.round(built.length / 1000)} kB raw`;
  return { problems, summary };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url));
  const { problems, summary } = checkReadme({
    readme: read("README.md").toString("utf8"),
    version: JSON.parse(read("package.json").toString("utf8")).version,
    built: read("dist/auto.global.js"),
  });
  if (problems.length > 0) {
    for (const p of problems) console.error("check:readme: " + p);
    process.exit(1);
  }
  console.log(`check:readme ok: ${summary}`);
}
