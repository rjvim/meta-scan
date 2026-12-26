import { describe, expect, it, vi } from "vitest";
import { cleanup, initDOMWatcher } from "./dom-watcher";

describe("dom-watcher listeners", () => {
  it("removes load and beforeunload listeners on cleanup", () => {
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    initDOMWatcher(() => {});
    const added = add.mock.calls.filter(([t]) => t === "load" || t === "beforeunload");
    expect(added).toHaveLength(2);
    cleanup();
    for (const [type, fn] of added) {
      expect(remove).toHaveBeenCalledWith(type, fn);
    }
  });

  it("stops calling back on load after cleanup", () => {
    const cb = vi.fn();
    initDOMWatcher(cb);
    cleanup();
    window.dispatchEvent(new Event("load"));
    expect(cb).not.toHaveBeenCalled();
  });
});
