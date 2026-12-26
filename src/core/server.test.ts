import { describe, expect, it } from "vitest";
import { parseHTML } from "linkedom";
import { extractMetadata, formatMetadata } from "./index";

const PAGE = `<!doctype html><html lang="en"><head>
<title>Hello</title>
<meta name="description" content="Desc">
<meta property="og:title" content="OT">
<link rel="icon" href="/f.ico">
<script type="application/ld+json">{"@type":"Thing"}</script>
</head><body><div itemscope itemtype="https://schema.org/Thing"><span itemprop="name">N</span></div></body></html>`;

const BARE = `<!doctype html><html><head><title>x</title></head><body></body></html>`;

const parse = (html: string) => parseHTML(html).document as unknown as Document;

describe("core on a linkedom document", () => {
  it("extracts metadata", () => {
    const data = extractMetadata(parse(PAGE));
    expect(data.general.title).toBe("Hello");
    expect(data.general["meta:description"]).toBe("Desc");
    expect(data.opengraph["og:title"]).toBe("OT");
    expect(data.general["link:favicon"]).toEqual(["/f.ico"]);
    expect(data.technical["html:lang"]).toBe("en");
    expect(data.structured?.jsonLd).toHaveLength(1);
    expect(data.structured?.microdata[0].properties.name).toBe("N");
  });

  it("is not stopped by elements that take over document names", () => {
    const doc = parse(PAGE);
    const img = doc.createElement("img");
    for (const name of ["querySelector", "querySelectorAll", "createElement", "body", "head"]) {
      Object.defineProperty(doc, name, { value: img, configurable: true });
    }
    const data = extractMetadata(doc);
    // linkedom computes title with querySelector itself, so title is not checked here
    expect(data.general["meta:description"]).toBe("Desc");
    expect(data.opengraph["og:title"]).toBe("OT");
    expect(data.technical["html:lang"]).toBe("en");
  });

  it("exports a page with no structured data in every format", () => {
    const data = extractMetadata(parse(BARE));
    expect(data.structured).toBeUndefined();
    expect(() => formatMetadata(data, "csv")).not.toThrow();
    expect(() => formatMetadata(data, "text")).not.toThrow();
    expect(formatMetadata(data, "csv")).toContain('"general","title","x"');
    expect(formatMetadata(data, "csv")).not.toMatch(/extractedAt/);
    expect(formatMetadata(data, "text")).toContain("title: x");
    expect(JSON.parse(formatMetadata(data, "json")).general.title).toBe("x");
  });

  it("survives a result with missing sections", () => {
    expect(() => formatMetadata({} as never, "csv")).not.toThrow();
    expect(() => formatMetadata(undefined as never, "text")).not.toThrow();
  });
});
