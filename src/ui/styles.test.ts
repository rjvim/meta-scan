import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import postcss, { type AcceptedPlugin, type Root, type Rule } from "postcss";
import { beforeAll, describe, expect, it } from "vitest";

/** The stylesheet as `build:css` makes it. */
let root: Root;

beforeAll(async () => {
  const load = createRequire(resolve("package.json"));
  const { plugins } = load("./postcss.config.js") as { plugins: AcceptedPlugin[] };
  const from = resolve("src/ui/styles.css");
  const result = await postcss(plugins).process(readFileSync(from, "utf8"), { from });
  root = postcss.parse(result.css);
}, 30_000);

/** The value that wins for a property among the rules with exactly this selector. */
function valueOf(selector: string, prop: string): string | undefined {
  let value: string | undefined;
  root.walkRules((rule: Rule) => {
    if (!rule.selectors.includes(selector)) return;
    rule.walkDecls((decl) => {
      if (decl.prop === "all") value = undefined;
      if (decl.prop === prop) value = decl.value;
    });
  });
  return value;
}

describe("panel stylesheet", () => {
  it("has no size that follows the page's root font size", () => {
    const found: string[] = [];
    root.walkDecls((decl) => {
      if (/\drem\b/.test(decl.value)) found.push(decl.toString());
    });
    expect(found).toEqual([]);
    expect(valueOf(".text-sm", "font-size")).toBe("14px");
    expect(valueOf(".top-4", "top")).toBe("16px");
  });

  it("takes nothing from the page and sets its own base values", () => {
    for (const selector of [":host", ".meta-scan-mount"]) {
      expect(valueOf(selector, "all"), selector).toBe("initial");
      expect(valueOf(selector, "display"), selector).toBe("block");
    }
    expect(valueOf(".meta-scan-mount", "font-size")).toBe("16px");
    expect(valueOf(".meta-scan-mount", "line-height")).toBe("1.5");
    expect(valueOf(".meta-scan-mount", "direction")).toBe("ltr");
    expect(valueOf(".meta-scan-mount", "font-family")).toContain("system-ui");
  });

  it("keeps position, z-index and both themes", () => {
    expect(valueOf(".fixed", "position")).toBe("fixed");
    expect(valueOf(".z-50", "z-index")).toBe("50");
    expect(valueOf(".bg-white", "background-color")).toContain("255 255 255");
    expect(valueOf(".text-black", "color")).toContain("0 0 0");
    const css = root.toString();
    expect(css).toMatch(/\.dark\\:bg-gray-900:is\(\.dark \*\)/);
    expect(css).toMatch(/\.dark\\:text-white:is\(\.dark \*\)/);
  });
});
