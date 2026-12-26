import { describe, expect, it, vi } from "vitest";
import { createChromeStoragePort } from "./storage";
import { STORAGE_KEY } from "~/state/storage";

const area = (items: Record<string, unknown>) => ({
  get: vi.fn(async () => items),
  set: vi.fn(async () => {}),
});

describe("chrome storage port", () => {
  it("loads the saved text once and writes through", async () => {
    const a = area({ [STORAGE_KEY]: '{"theme":"dark"}' });
    const port = await createChromeStoragePort(a as never);
    expect(port.load()).toBe('{"theme":"dark"}');
    port.save('{"theme":"light"}');
    expect(port.load()).toBe('{"theme":"light"}');
    expect(a.set).toHaveBeenCalledWith({ [STORAGE_KEY]: '{"theme":"light"}' });
    expect(a.get).toHaveBeenCalledTimes(1);
  });

  it("ignores a value that is not text and survives a failing area", async () => {
    expect((await createChromeStoragePort(area({ [STORAGE_KEY]: { x: 1 } }) as never)).load()).toBeNull();
    const broken = { get: vi.fn(async () => { throw new Error("x"); }), set: vi.fn(async () => { throw new Error("y"); }) };
    const port = await createChromeStoragePort(broken as never);
    expect(port.load()).toBeNull();
    expect(() => port.save("{}")).not.toThrow();
  });

  it("state loaded from it is checked by the validator and never touches localStorage", async () => {
    localStorage.clear();
    vi.resetModules();
    const stored = JSON.stringify({ position: "nowhere", theme: "dark", isOpen: "yes" });
    const port = await createChromeStoragePort(area({ [STORAGE_KEY]: stored }) as never);
    const { stateManager } = await import("~/state");
    stateManager.setStorage(port);
    expect(stateManager.getState().theme).toBe("dark");
    expect(stateManager.getState().position).toBe("bottom-right");
    expect(stateManager.getState().isOpen).toBe(false);
    stateManager.updateState({ theme: "light" });
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
