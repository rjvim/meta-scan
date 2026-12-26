import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const renderUI = vi.fn();
vi.mock("./ui", () => ({ renderUI }));

function tag(src: string, data: Record<string, string>): HTMLScriptElement {
  const s = document.createElement("script");
  s.type = "text/plain";
  s.setAttribute("src", src);
  for (const [k, v] of Object.entries(data)) s.setAttribute(`data-${k}`, v);
  return s;
}

async function load(current: HTMLScriptElement | null) {
  Object.defineProperty(document, "currentScript", { value: current, configurable: true });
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
});
