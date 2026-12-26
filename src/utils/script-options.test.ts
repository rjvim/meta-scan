import { afterEach, describe, expect, it } from "vitest";
import { findFallbackScript, readScriptOptions } from "./script-options";

afterEach(() => {
  document.head.innerHTML = "";
});

function tag(src: string, data: Record<string, string> = {}): HTMLScriptElement {
  const s = document.createElement("script");
  s.type = "text/plain";
  s.src = src;
  for (const [k, v] of Object.entries(data)) s.setAttribute(`data-${k}`, v);
  document.head.appendChild(s);
  return s;
}

describe("readScriptOptions", () => {
  it("has safe defaults when there is no tag", () => {
    expect(readScriptOptions(null)).toMatchObject({
      found: false,
      autoEnable: true,
      enableTapFeature: false,
    });
  });

  it("reads switch-off and tap options from the tag", () => {
    const s = tag("/js/seo-tool.js", {
      "auto-enable": "false",
      "enable-tap-feature": "true",
      position: "top-left",
      theme: "dark",
    });
    expect(readScriptOptions(s)).toEqual({
      found: true,
      autoEnable: false,
      autoUpdate: true,
      enableTapFeature: true,
      position: "top-left",
      theme: "dark",
    });
  });
});

describe("findFallbackScript", () => {
  it("accepts auto.global.js, auto.js and /meta-scan paths", () => {
    for (const src of [
      "/js/auto.global.js",
      "https://cdn.example/x/auto.js",
      "/vendor/meta-scan/loader.js",
    ]) {
      document.head.innerHTML = "";
      const s = tag(src);
      expect(findFallbackScript(document)).toBe(s);
    }
  });

  it("rejects a script that only has meta-scan in its query or host", () => {
    tag("/js/other.js?meta-scan");
    tag("https://meta-scan.evil.example/x.js");
    expect(findFallbackScript(document)).toBeNull();
  });
});
