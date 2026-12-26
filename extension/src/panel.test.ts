import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STORAGE_KEY } from "~/state/storage";

const store: Record<string, unknown> = {};
const flush = () => new Promise((r) => setTimeout(r, 20));
const world = globalThis as unknown as Record<string, unknown>;
const shown = () =>
  [...document.querySelectorAll<HTMLElement>("#meta-scan-root")].filter((el) => el.style.display !== "none");
/** The prototype that holds `body`; the panel reads it from there. */
const bodyOwner = (): Document => {
  let proto = Object.getPrototypeOf(document);
  while (!Object.hasOwn(proto, "body")) proto = Object.getPrototypeOf(proto);
  return proto;
};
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
  if (world.__metaScanExtension) await inject();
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

  it("hides the site's own panel and shows it again on close", async () => {
    const site = document.createElement("div");
    site.id = "meta-scan-root";
    site.style.display = "flex";
    document.body.appendChild(site);
    await inject();
    expect(hosts()).toBe(2);
    expect(shown()).toHaveLength(1);
    expect(shown()[0]).not.toBe(site);
    await inject();
    expect(shown()).toEqual([site]);
    expect(site.style.display).toBe("flex");
    expect(site.attributes).toHaveLength(2); // id and style, nothing of ours
  });

  it("leaves a site panel hidden that the site itself had hidden", async () => {
    const site = document.createElement("div");
    site.id = "meta-scan-root";
    site.style.display = "none";
    document.body.appendChild(site);
    await inject();
    await inject();
    expect(site.isConnected).toBe(true);
    expect(site.style.display).toBe("none");
  });

  it("removes the panel of a reloaded extension and still brings the site's panel back", async () => {
    const site = document.createElement("div");
    site.id = "meta-scan-root";
    document.body.appendChild(site);
    await inject();
    const old = shown()[0];
    // A reloaded extension gets a new isolated world: no marker, the DOM stays.
    delete world.__metaScanExtension;
    await inject();
    expect(old.isConnected).toBe(false);
    expect(shown()).toHaveLength(1);
    expect(shown()[0]).not.toBe(site);
    await inject();
    expect(shown()).toEqual([site]);
    expect(hosts()).toBe(1);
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

  it("reports what it did", async () => {
    await inject();
    expect(await globalThis.__metaScanResult).toBe("opened");
    await inject();
    expect(await globalThis.__metaScanResult).toBe("closed");
  });

  it.each([
    ["no body", () => null],
    ["a frameset", () => document.createElement("frameset")],
    ["an SVG document", () => document.createElementNS("http://www.w3.org/2000/svg", "body")],
  ])("reports a failure on a page with %s and can try again", async (_name, body) => {
    const spy = vi.spyOn(bodyOwner(), "body", "get").mockImplementation(body as () => HTMLElement);
    await inject();
    spy.mockRestore();
    expect(await globalThis.__metaScanResult).toBe("failed");
    expect(hosts()).toBe(0);
    await inject();
    expect(await globalThis.__metaScanResult).toBe("opened");
  });

  it("puts the site's panel back when its own cannot be made", async () => {
    const site = document.createElement("div");
    site.id = "meta-scan-root";
    document.body.appendChild(site);
    const spy = vi.spyOn(Element.prototype, "attachShadow").mockImplementation(() => {
      throw new Error("not supported");
    });
    await inject();
    spy.mockRestore();
    expect(await globalThis.__metaScanResult).toBe("failed");
    expect(shown()).toEqual([site]);
    expect(world.__metaScanExtension).toBeUndefined();
  });
});
