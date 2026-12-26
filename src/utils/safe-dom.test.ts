import { describe, expect, it } from "vitest";
import { parseHTML } from "linkedom";
import { getBody, getTitle, queryAll, queryOne, createElement } from "./safe-dom";

const HTML = `<html lang="en"><head><title>T</title></head><body><p class="x">a</p></body></html>`;

const docs: [string, () => Document][] = [
  ["happy-dom", () => {
    const d = document.implementation.createHTMLDocument("");
    d.documentElement.innerHTML = HTML;
    return d;
  }],
  ["linkedom", () => parseHTML(HTML).document as unknown as Document],
];

describe.each(docs)("safe-dom on %s", (_name, make) => {
  it("reads normally", () => {
    const doc = make();
    expect(getTitle(doc)).toBe("T");
    expect(queryAll(doc, ".x")).toHaveLength(1);
    expect(getBody(doc)?.tagName).toBe("BODY");
    expect(createElement(doc, "div").tagName).toBe("DIV");
  });

  it("ignores page elements that take over document names", () => {
    const doc = make();
    const img = doc.createElement("img");
    for (const name of ["querySelector", "querySelectorAll", "createElement", "body", "title"]) {
      Object.defineProperty(doc, name, { value: img, configurable: true });
    }
    expect(queryOne(doc, ".x")?.textContent).toBe("a");
    expect(queryAll(doc, ".x")).toHaveLength(1);
    expect(getBody(doc)?.tagName).toBe("BODY");
    expect(getTitle(doc)).toBe("T");
    expect(createElement(doc, "div").tagName).toBe("DIV");
  });
});
