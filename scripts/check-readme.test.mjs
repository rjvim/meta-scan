import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkReadme } from "./check-readme.mjs";

const version = JSON.parse(readFileSync("package.json", "utf8")).version;
const built = randomBytes(10_400); // random bytes do not get smaller
const hash = "sha384-" + createHash("sha384").update(built).digest("base64");

// The real README, with the hash and sizes of the file above.
const readme = readFileSync("README.md", "utf8")
  .replace(/sha384-[A-Za-z0-9+/]+=*/g, () => hash)
  .replace(/[\d.]+ kB (gzipped|raw)/g, "10 kB $1");
const problems = (text) => checkReadme({ readme: text, version, built }).problems;

describe("check-readme", () => {
  it("accepts a README that matches", () => {
    expect(problems(readme)).toEqual([]);
  });

  it.each([
    ["the sentence above the snippets", `are for version ${version}`],
    ["the upgrade sentence", `Change \`${version}\``],
    ["the tarball name", `meta-scan-${version}.tgz`],
    ["a script address", `npm/meta-scan@${version}/dist`],
  ])("finds an old version in %s", (_name, text) => {
    expect(readme).toContain(text);
    const found = problems(readme.replace(text, () => text.replace(version, "0.1.2")));
    expect(found).toEqual([`README names version 0.1.2, package.json is ${version}`]);
  });

  it("allows less than 1 kB of difference, in whole kB only", () => {
    expect(problems(readme.replaceAll("10 kB", "11 kB"))).toEqual([]);
    expect(problems(readme.replaceAll("10 kB", "12 kB"))).toHaveLength(2);
    expect(problems(readme.replaceAll("10 kB", "10.4 kB"))).toHaveLength(2);
  });

  it("finds a wrong hash", () => {
    expect(problems(readme.replaceAll(hash, "sha384-abc"))).toHaveLength(1);
  });
});
