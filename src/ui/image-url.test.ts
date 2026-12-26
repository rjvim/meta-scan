import { describe, expect, it } from "vitest";
import { safeImageUrl } from "./image-url";

describe("safeImageUrl", () => {
  it("resolves a relative address against the base", () => {
    expect(safeImageUrl("/a.png", "https://example.com/x/y")).toBe("https://example.com/a.png");
  });
  it("allows http and https only", () => {
    expect(safeImageUrl("http://a.test/p.png", "https://b.test/")).toBe("http://a.test/p.png");
    expect(safeImageUrl("javascript:alert(1)", "https://b.test/")).toBeNull();
    expect(safeImageUrl("data:image/png;base64,AAAA", "https://b.test/")).toBeNull();
    expect(safeImageUrl("file:///etc/passwd", "https://b.test/")).toBeNull();
  });
  it("returns null for an address that cannot be parsed", () => {
    expect(safeImageUrl("http://", "https://b.test/")).toBeNull();
  });
});
