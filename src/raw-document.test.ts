import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Every read of the page's document goes through src/utils/safe-dom.ts, because
 * a page element named like a document property (<img name="body">) replaces
 * that property on the document object. This test finds raw `document.<name>`
 * in src, outside safe-dom, tests and comments.
 */
const ALLOWED: string[] = [
  // "path:trimmed line" entries that may stay. Empty on purpose.
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("raw document reads", () => {
  it("none outside safe-dom", () => {
    const found: string[] = [];
    for (const file of sourceFiles("src")) {
      if (file.endsWith("safe-dom.ts")) continue;
      readFileSync(file, "utf8").split("\n").forEach((line) => {
        const text = line.trim();
        if (text.startsWith("*") || text.startsWith("//") || text.startsWith("/*")) return;
        if (/\bdocument\.[A-Za-z]/.test(text) || /\bdoc\.(?!ownerDocument)[A-Za-z]/.test(text)) {
          const entry = `${file}:${text}`;
          if (!ALLOWED.includes(entry)) found.push(entry);
        }
      });
    }
    expect(found).toEqual([]);
  });
});
