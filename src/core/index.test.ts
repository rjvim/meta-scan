import { describe, expect, it } from "vitest";
import {
  LIMITS,
  METADATA_SCHEMA,
  detectMissingMetadata,
  extractMetadata,
} from "./index";

function makeDoc(html: string): Document {
  const doc = document.implementation.createHTMLDocument("");
  doc.documentElement.innerHTML = html;
  return doc;
}

const FULL = `<html lang="en"><head>
<title>Hello</title>
<meta name="description" content="Desc">
<meta name="author" content="Me">
<meta name="keywords" content="a, b ,, c">
<meta name="theme-color" content="#fff">
<link rel="icon" href="/f.ico">
<link rel="apple-touch-icon" href="/a.png">
<meta property="og:title" content="OT">
<meta property="og:description" content="OD">
<meta property="og:image" content="/o.png">
<meta property="og:url" content="https://x.test">
<meta property="og:type" content="website">
<meta property="og:site_name" content="X">
<meta name="twitter:title" content="TT">
<meta name="twitter:description" content="TD">
<meta name="twitter:image" content="/t.png">
<meta name="twitter:card" content="summary">
<meta name="twitter:site" content="@x">
<meta name="twitter:creator" content="@y">
<meta name="viewport" content="width=device-width">
<link rel="canonical" href="https://x.test/">
<meta name="robots" content="index">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'">
<meta http-equiv="Strict-Transport-Security" content="max-age=1">
</head><body></body></html>`;

describe("extractMetadata categories", () => {
  const meta = extractMetadata(makeDoc(FULL));

  it("reads general", () => {
    expect(meta.general["title"]).toBe("Hello");
    expect(meta.general["meta:description"]).toBe("Desc");
    expect(meta.general["meta:author"]).toBe("Me");
    expect(meta.general["meta:keywords"]).toEqual(["a", "b", "c"]);
    expect(meta.general["link:favicon"]).toEqual(["/f.ico", "/a.png"]);
    expect(meta.general["meta:theme-color"]).toBe("#fff");
  });

  it("reads opengraph", () => {
    expect(meta.opengraph["og:title"]).toBe("OT");
    expect(meta.opengraph["og:image"]).toBe("/o.png");
    expect(meta.opengraph["og:site_name"]).toBe("X");
  });

  it("reads twitter", () => {
    expect(meta.twitter["twitter:card"]).toBe("summary");
    expect(meta.twitter["twitter:creator"]).toBe("@y");
  });

  it("reads technical", () => {
    expect(meta.technical["meta:viewport"]).toBe("width=device-width");
    expect(meta.technical["link:canonical"]).toBe("https://x.test/");
    expect(meta.technical["meta:robots"]).toBe("index");
    expect(meta.technical["html:lang"]).toBe("en");
    expect(meta.technical["meta:content-security-policy"]).toContain("default-src");
    expect(meta.technical["header:strict-transport-security"]).toBe("max-age=1");
    expect(meta.technical["meta:charset"]).toBeTruthy();
  });

  it("reports nothing missing and no truncation on a full page", () => {
    expect(meta.missing?.hasCritical).toBe(false);
    expect(meta.missing?.general).toEqual([]);
    expect(meta.truncated).toBeUndefined();
    expect(meta.structured).toBeUndefined();
  });
});

describe("missing tags", () => {
  it("flags every rule on an empty page", () => {
    const meta = extractMetadata(makeDoc("<head></head>"));
    const total = Object.values(METADATA_SCHEMA).reduce((n, r) => n + r.length, 0);
    const found =
      meta.missing!.general.length +
      meta.missing!.opengraph.length +
      meta.missing!.twitter.length +
      meta.missing!.technical.length;
    // html:lang is the only rule a bare document may satisfy; charset has no rule
    expect(found).toBe(total);
    expect(meta.missing!.hasCritical).toBe(true);
  });

  it("flags only the missing critical tag", () => {
    const meta = extractMetadata(makeDoc(FULL.replace(/<meta name="viewport"[^>]*>/, "")));
    expect(meta.missing!.technical.map((t) => t.key)).toEqual(["meta:viewport"]);
    expect(meta.missing!.hasCritical).toBe(true);
  });

  it("treats empty arrays and empty strings as missing, and ignores inherited keys", () => {
    const meta = extractMetadata(makeDoc(FULL));
    meta.general["meta:keywords"] = [];
    meta.general["title"] = "";
    (meta.general as Record<string, unknown>)["constructor"] = "x";
    const missing = detectMissingMetadata(meta);
    expect(missing.general.map((t) => t.key)).toEqual(["title", "meta:keywords"]);
  });
});

describe("server-like documents", () => {
  it("does not throw when characterSet and documentElement are missing", () => {
    const real = makeDoc(FULL);
    const fake = {
      title: "T",
      characterSet: undefined,
      documentElement: null,
      querySelector: (s: string) => real.querySelector(s),
      querySelectorAll: (s: string) => real.querySelectorAll(s),
    } as unknown as Document;
    const meta = extractMetadata(fake);
    expect(meta.technical["meta:charset"]).toBeUndefined();
    expect(meta.technical["html:lang"]).toBeUndefined();
    expect(meta.general["meta:description"]).toBe("Desc");
  });

  it("reads from the document it is given, not the global one", () => {
    document.title = "GLOBAL";
    const meta = extractMetadata(makeDoc("<head><title>Other</title></head>"));
    expect(meta.general["title"]).toBe("Other");
  });
});

describe("JSON-LD", () => {
  const ld = (json: string) =>
    makeDoc(`<head><script type="application/ld+json">${json}</script></head>`);

  it("parses valid blocks", () => {
    const meta = extractMetadata(ld('{"@type":"Thing","name":"x"}'));
    expect(meta.structured?.jsonLd).toEqual([{ "@type": "Thing", name: "x" }]);
  });

  it("records malformed blocks as an error entry", () => {
    const meta = extractMetadata(ld("{nope"));
    const entry = meta.structured!.jsonLd[0];
    expect(entry.__error).toBe("Failed to parse JSON-LD");
    expect(entry.__rawContent).toBe("{nope");
  });

  it("drops __proto__, constructor and prototype keys without touching Object.prototype", () => {
    const meta = extractMetadata(
      ld('{"__proto__":{"polluted":true},"constructor":{"x":1},"prototype":1,"ok":1,"n":{"__proto__":{"deep":1}}}')
    );
    const block = meta.structured!.jsonLd[0];
    expect(block).toEqual({ ok: 1, n: {} });
    expect(Object.getPrototypeOf(block)).toBe(Object.prototype);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(({} as Record<string, unknown>).deep).toBeUndefined();
  });

  it("cuts deep nesting instead of crashing and says so", () => {
    const depth = 500;
    const json = '{"a":'.repeat(depth) + "1" + "}".repeat(depth);
    const meta = extractMetadata(ld(json));
    expect(() => JSON.stringify(meta)).not.toThrow();
    expect(meta.truncated?.join()).toContain("nesting");
  });

  it("survives nesting too deep for JSON.parse", () => {
    const depth = 200_000;
    const json = "[".repeat(depth) + "]".repeat(depth);
    const meta = extractMetadata(ld(json));
    expect(meta.structured?.jsonLd).toHaveLength(1);
    expect(() => JSON.stringify(meta)).not.toThrow();
  });

  it("caps the number of blocks", () => {
    const n = LIMITS.maxJsonLdBlocks + 5;
    const html = Array.from({ length: n }, (_, i) => `<script type="application/ld+json">{"i":${i}}</script>`).join("");
    const meta = extractMetadata(makeDoc(`<head>${html}</head>`));
    expect(meta.structured!.jsonLd).toHaveLength(LIMITS.maxJsonLdBlocks);
    expect(meta.truncated?.join()).toContain("JSON-LD blocks");
  });

  it("rejects oversized blocks", () => {
    const big = JSON.stringify({ x: "a".repeat(LIMITS.maxJsonLdChars) });
    const meta = extractMetadata(ld(big));
    expect(meta.structured!.jsonLd[0].__error).toBe("Failed to parse JSON-LD");
  });
});

describe("microdata", () => {
  it("reads properties by element type", () => {
    const meta = extractMetadata(
      makeDoc(`<body><div itemscope itemtype="https://schema.org/Person">
        <span itemprop="name">Ann</span><a itemprop="url" href="/ann">x</a>
        <img itemprop="image" src="/i.png"><time itemprop="born" datetime="2000-01-01">y</time>
        <meta itemprop="m" content="mm"></div></body>`)
    );
    expect(meta.structured!.microdata[0]).toEqual({
      type: "https://schema.org/Person",
      properties: { name: "Ann", url: "/ann", image: "/i.png", born: "2000-01-01", m: "mm" },
    });
  });

  it("skips hostile itemprop names", () => {
    const meta = extractMetadata(
      makeDoc(`<body><div itemscope>
        <span itemprop="__proto__">bad</span><span itemprop="constructor">bad</span>
        <span itemprop="prototype">bad</span><span itemprop="fine">ok</span></div></body>`)
    );
    const props = meta.structured!.microdata[0].properties;
    expect(props).toEqual({ fine: "ok" });
    expect(Object.getPrototypeOf(props)).toBe(Object.prototype);
    expect(Object.prototype.hasOwnProperty.call(props, "__proto__")).toBe(false);
  });

  it("caps items and says so", () => {
    const n = LIMITS.maxMicrodataItems + 3;
    const html = '<div itemscope><span itemprop="a">1</span></div>'.repeat(n);
    const meta = extractMetadata(makeDoc(`<body>${html}</body>`));
    expect(meta.structured!.microdata).toHaveLength(LIMITS.maxMicrodataItems);
    expect(meta.truncated?.join()).toContain("microdata items");
  });

  it("caps value length and says so", () => {
    const long = "x".repeat(LIMITS.maxValueLength + 100);
    const meta = extractMetadata(
      makeDoc(`<head><meta name="description" content="${long}"></head><body><div itemscope><span itemprop="a">${long}</span></div></body>`)
    );
    expect(meta.general["meta:description"]).toHaveLength(LIMITS.maxValueLength);
    expect(meta.structured!.microdata[0].properties.a).toHaveLength(LIMITS.maxValueLength);
    expect(meta.truncated).toBeDefined();
  });
});

describe("favicon and key limits", () => {
  it("caps favicons and says so", () => {
    const n = LIMITS.maxFavicons + 5;
    const links = Array.from({ length: n }, (_, i) => `<link rel="apple-touch-icon" href="/a${i}.png">`).join("");
    const meta = extractMetadata(makeDoc(`<head>${links}</head>`));
    expect(meta.general["link:favicon"]).toHaveLength(LIMITS.maxFavicons);
    expect(meta.truncated?.join()).toContain("favicons");
  });

  it("cuts long JSON-LD keys and itemprop names and says so", () => {
    const longKey = "k".repeat(LIMITS.maxKeyLength + 50);
    const meta = extractMetadata(
      makeDoc(
        `<head><script type="application/ld+json">${JSON.stringify({ [longKey]: 1 })}</script></head>` +
          `<body><div itemscope><span itemprop="${longKey}">v</span></div></body>`
      )
    );
    const ldKeys = Object.keys(meta.structured!.jsonLd[0] as object);
    expect(ldKeys[0]).toHaveLength(LIMITS.maxKeyLength);
    expect(Object.keys(meta.structured!.microdata[0].properties)[0]).toHaveLength(LIMITS.maxKeyLength);
    expect(meta.truncated?.join()).toContain("JSON-LD key");
    expect(meta.truncated?.join()).toContain("itemprop");
  });
});
