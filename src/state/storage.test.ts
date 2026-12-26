import { beforeEach, describe, expect, it, vi } from "vitest";
import { localStoragePort } from "./storage";

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});

describe("storage port", () => {
  it("uses localStorage by default", async () => {
    const { stateManager } = await import("./index");
    stateManager.updateState({ isOpen: true });
    expect(localStorage.getItem("meta-scan-ui-state")).toContain('"isOpen":true');
    expect(localStoragePort.load()).toContain('"isOpen":true');
  });

  it("reads and writes through a port set before the first render", async () => {
    let saved: string | null = JSON.stringify({
      position: "top-left",
      isOpen: true,
      theme: "dark",
      extractedAt: new Date().toISOString(),
    });
    const port = { load: () => saved, save: (v: string) => void (saved = v) };
    const { stateManager } = await import("./index");
    stateManager.setStorage(port);
    expect(stateManager.getState().position).toBe("top-left");
    stateManager.updateState({ isOpen: false });
    expect(saved).toContain('"isOpen":false');
    expect(localStorage.getItem("meta-scan-ui-state")).toBeNull();
  });

  it("init() passes the port on", async () => {
    vi.doMock("../ui", () => ({ renderUI: vi.fn() }));
    const save = vi.fn();
    const { init } = await import("../index");
    const { stateManager } = await import("./index");
    init({ storage: { load: () => null, save } });
    stateManager.updateState({ isOpen: true });
    expect(save).toHaveBeenCalled();
  });
});
