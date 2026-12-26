import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, createIsolatedContainer, getHost } from "./shadow-dom";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("createIsolatedContainer", () => {
  it("returns host and mount, and the page cannot reach the shadow root", () => {
    const { host, mount } = createIsolatedContainer();
    expect(host.id).toBe("meta-scan-root");
    expect(host.shadowRoot).toBeNull();
    expect(mount.className).toBe("meta-scan-mount");
    expect(host.isConnected).toBe(true);
    expect(getHost()).toBe(host);
  });

  it("is not fooled by another element with the same id", () => {
    document.body.innerHTML = `<div id="meta-scan-root"></div>`;
    const decoy = document.getElementById("meta-scan-root");
    const { host } = createIsolatedContainer();
    expect(getHost()).toBe(host);
    expect(getHost()).not.toBe(decoy);
    cleanup();
    expect(host.isConnected).toBe(false);
    expect(decoy?.isConnected).toBe(true);
    expect(getHost()).toBeNull();
  });

  it("falls back to a <style> element when a constructed sheet is not possible", () => {
    vi.stubGlobal("CSSStyleSheet", class {
      constructor() { throw new TypeError("not supported"); }
    });
    const roots: ShadowRoot[] = [];
    const original = Element.prototype.attachShadow;
    const spy = vi.spyOn(Element.prototype, "attachShadow").mockImplementation(function (this: Element, init) {
      const root = original.call(this, init);
      roots.push(root);
      return root;
    });
    try {
      createIsolatedContainer();
      expect(roots).toHaveLength(1);
      expect(roots[0].querySelector("style")).not.toBeNull();
    } finally {
      spy.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});
