import { describe, expect, it } from "vitest";
import { getJsonLdType, getTypeFromUrl } from "./type-name";

describe("type names", () => {
  it("handles a @type of any shape without throwing", () => {
    for (const bad of [1, true, {}, [], [1], null, undefined]) {
      expect(getTypeFromUrl(bad)).toBe("Unknown");
      expect(() => getJsonLdType({ "@type": bad })).not.toThrow();
      expect(() => getJsonLdType({ "@graph": [{ "@type": bad }] })).not.toThrow();
    }
  });
  it("still reads normal types", () => {
    expect(getTypeFromUrl("http://schema.org/Person")).toBe("Person");
    expect(getJsonLdType({ "@type": ["schema:Article", "x"] })).toBe("Article");
    expect(getJsonLdType({ "@graph": [{ "@type": "WebSite" }] })).toBe("Graph (WebSite)");
    expect(getJsonLdType({})).toBe("Generic");
  });
});
