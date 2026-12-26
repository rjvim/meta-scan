import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const SAVED = "meta-scan-ui-state";
const renderUI = vi.fn();
vi.mock("./ui", () => ({ renderUI }));

function tag(src: string, data: Record<string, string>): HTMLScriptElement {
  const s = document.createElement("script");
  s.type = "text/plain";
  s.setAttribute("src", src);
  for (const [k, v] of Object.entries(data)) s.setAttribute(`data-${k}`, v);
  return s;
}

// The browser's currentScript is a getter on Document.prototype. A page element
// named "currentScript" becomes an own property of the document instead.
function protoOwner(): object {
  let proto: object | null = Object.getPrototypeOf(document);
  while (proto && !Object.getOwnPropertyDescriptor(proto, "currentScript")) {
    proto = Object.getPrototypeOf(proto);
  }
  return proto ?? Object.getPrototypeOf(document);
}

async function load(current: Element | null) {
  Object.defineProperty(protoOwner(), "currentScript", { get: () => current, configurable: true });
  vi.resetModules();
  await import("./auto");
  vi.runAllTimers();
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  renderUI.mockClear();
});

afterEach(() => {
  vi.useRealTimers();
  delete (document as unknown as Record<string, unknown>).currentScript;
  Object.defineProperty(protoOwner(), "currentScript", { get: () => null, configurable: true });
  document.head.innerHTML = "";
});

describe("auto entry", () => {
  it("honours data-auto-enable=false on a self-hosted file with another name", async () => {
    const own = tag("/js/seo-tool.js", { "auto-enable": "false" });
    document.head.appendChild(own);
    await load(own);
    expect(renderUI).not.toHaveBeenCalled();
  });

  it("does not take options from another script that has meta-scan in its URL", async () => {
    document.head.appendChild(tag("/x.js?meta-scan", { "auto-enable": "false" }));
    const own = tag("/js/seo-tool.js", {});
    await load(own);
    expect(renderUI).toHaveBeenCalledTimes(1);
  });

  it("falls back to a script named auto.global.js when there is no currentScript", async () => {
    document.head.appendChild(tag("/dist/auto.global.js", { "auto-enable": "false" }));
    await load(null);
    expect(renderUI).not.toHaveBeenCalled();
  });

  it("ignores an <img name=currentScript> and stays off when an own tag says false", async () => {
    document.head.appendChild(tag("/dist/auto.global.js", { "auto-enable": "false" }));
    const img = document.createElement("img");
    img.setAttribute("name", "currentScript");
    img.setAttribute("data-auto-enable", "true");
    document.body.appendChild(img);
    // The browser makes the named element a property of the document itself.
    Object.defineProperty(document, "currentScript", { value: img, configurable: true });
    vi.resetModules();
    await import("./auto");
    vi.runAllTimers();
    expect(renderUI).not.toHaveBeenCalled();
    document.body.innerHTML = "";
  });

  it("takes no option but auto-enable=false from a fallback tag", async () => {
    document.head.appendChild(tag("/dist/auto.global.js", { "enable-tap-feature": "true" }));
    await load(null);
    expect(renderUI).toHaveBeenCalledTimes(1);
  });

  it("with data-auto-enable=false, a saved choice of true turns it on", async () => {
    localStorage.setItem(SAVED, JSON.stringify({ lastEnableDisable: true }));
    const own = tag("/js/seo-tool.js", { "auto-enable": "false" });
    document.head.appendChild(own);
    await load(own);
    expect(renderUI).toHaveBeenCalledTimes(1);
  });

  it("with data-auto-enable=false, a saved choice of false keeps it off", async () => {
    localStorage.setItem(SAVED, JSON.stringify({ lastEnableDisable: false }));
    const own = tag("/js/seo-tool.js", { "auto-enable": "false" });
    document.head.appendChild(own);
    await load(own);
    expect(renderUI).not.toHaveBeenCalled();
  });

  it("enableOrDisable(true) works with no window.MetaScan", async () => {
    const own = tag("/js/seo-tool.js", {});
    document.head.appendChild(own);
    await load(own);
    const { enableOrDisable } = await import("./index");
    delete (window as unknown as Record<string, unknown>).MetaScan;
    expect(() => enableOrDisable(true)).not.toThrow();
  });
});
