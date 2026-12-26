import { describe, expect, it } from "vitest";
import { releaseUrl, resolveVersion } from "./version";

describe("version", () => {
  it("accepts only a version shape", () => {
    expect(resolveVersion("1.2.3")).toBe("1.2.3");
    expect(resolveVersion("1.2.3-beta.1")).toBe("1.2.3-beta.1");
    expect(resolveVersion("x:../../../evil")).toBe("0.0.0");
    expect(resolveVersion({ href: "x" })).toBe("0.0.0");
    expect(resolveVersion(undefined)).toBe("0.0.0");
  });
  it("builds the release link only from a valid version", () => {
    expect(releaseUrl("0.15.0")).toBe("https://github.com/rjvim/meta-scan/releases/tag/v0.15.0");
    expect(releaseUrl("x:../../evil")).toBe("https://github.com/rjvim/meta-scan/releases");
  });
});
