import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STORAGE_KEY } from "~/state/storage";

const store: Record<string, unknown> = {};
const flush = () => new Promise((r) => setTimeout(r, 20));
const hosts = () => document.querySelectorAll("#meta-scan-root").length;

/** One injection of panel.js into the page. */
async function inject(): Promise<void> {
  vi.resetModules();
  await import("./panel");
  await flush();
}

beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  document.head.innerHTML = "<title>One</title>";
  vi.stubGlobal("chrome", {
    storage: {
      local: {
        get: async () => ({ ...store }),
        set: async (items: Record<string, unknown>) => void Object.assign(store, items),
      },
    },
  });
});

afterEach(async () => {
  // close whatever is left
  if (hosts()) await inject();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("panel injection", () => {
  it("opens on the first run, closes on the second, opens again on the third", async () => {
    await inject();
    expect(hosts()).toBe(1);
    await inject();
    expect(hosts()).toBe(0);
    document.title = "Two";
    await inject();
    expect(hosts()).toBe(1);
  });

  it("never shows two panels when two runs come before the first has loaded", async () => {
    vi.resetModules();
    await import("./panel");
    vi.resetModules();
    await import("./panel");
    await flush();
    expect(hosts()).toBe(0);
  });

  it("replaces a panel left by the script tag or by a reloaded extension", async () => {
    const stale = document.createElement("div");
    stale.id = "meta-scan-root";
    document.body.appendChild(stale);
    await inject();
    expect(hosts()).toBe(1);
    expect(document.querySelector("#meta-scan-root")).not.toBe(stale);
  });

  it("saves state to chrome.storage.local and never to localStorage", async () => {
    store[STORAGE_KEY] = JSON.stringify({ theme: "dark", position: "top-left" });
    localStorage.clear();
    await inject();
    expect(String(store[STORAGE_KEY])).toContain('"isOpen":true');
    expect(String(store[STORAGE_KEY])).toContain('"theme":"dark"');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect((window as unknown as { MetaScan?: unknown }).MetaScan).toBeUndefined();
  });
});
