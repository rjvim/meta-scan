import { describe, expect, it } from "vitest";
import pkg from "../package.json";
import { VERSION } from "./version";

describe("version", () => {
  it("comes from package.json", () => {
    expect(VERSION).toBe(pkg.version);
  });

  it("ignores a value the page puts on window", () => {
    (window as unknown as Record<string, unknown>).META_SCAN_VERSION = "x:../../evil";
    expect(VERSION).toBe(pkg.version);
    delete (window as unknown as Record<string, unknown>).META_SCAN_VERSION;
  });
});
