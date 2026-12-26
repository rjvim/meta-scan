import { afterEach, describe, expect, it } from "vitest";
import { findFallbackScripts, readFallbackOptions, readScriptOptions } from "./script-options";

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

describe("findFallbackScripts", () => {
  it("accepts auto.global.js, auto.js and /meta-scan paths", () => {
    for (const src of [
      "/js/auto.global.js",
      "https://cdn.example/x/auto.js",
      "/vendor/meta-scan/loader.js",
    ]) {
      document.head.innerHTML = "";
      const s = tag(src);
      expect(findFallbackScripts(document)).toEqual([s]);
    }
  });

  it("rejects a script that only has meta-scan in its query or host", () => {
    tag("/js/other.js?meta-scan");
    tag("https://meta-scan.evil.example/x.js");
    expect(findFallbackScripts(document)).toEqual([]);
  });
});

describe("readFallbackOptions", () => {
  it("is off when any own-looking tag says false, even if another says true", () => {
    tag("/a/auto.global.js", { "auto-enable": "true" });
    tag("/b/auto.global.js", { "auto-enable": "false" });
    expect(readFallbackOptions(document).autoEnable).toBe(false);
  });

  it("ignores every other option", () => {
    tag("/a/auto.global.js", { "enable-tap-feature": "true", position: "top-left", theme: "dark" });
    expect(readFallbackOptions(document)).toEqual({
      found: true,
      autoEnable: true,
      autoUpdate: true,
      enableTapFeature: false,
    });
  });
});
