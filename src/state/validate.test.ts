import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseCorner, parseStoredState, parseTheme } from "./validate";
import type { MetaScanUIState } from "../types";

const defaults: MetaScanUIState = {
  position: "bottom-right",
  isOpen: false,
  theme: "auto",
  extractedAt: "2020-01-01T00:00:00.000Z",
};

describe("parseStoredState", () => {
  it("keeps valid values", () => {
    const raw = JSON.stringify({
      position: "top-left",
      isOpen: true,
      theme: "dark",
      extractedAt: "2024-05-05T00:00:00.000Z",
      lastEnableDisable: false,
    });
    expect(parseStoredState(raw, defaults)).toEqual({
      position: "top-left",
      isOpen: true,
      theme: "dark",
      extractedAt: "2024-05-05T00:00:00.000Z",
      lastEnableDisable: false,
    });
  });

  it("falls back per key for unknown values", () => {
    const raw = JSON.stringify({
      position: "<img onerror=x>",
      theme: "neon",
      isOpen: "yes",
      extractedAt: "not a date",
      lastEnableDisable: "true",
    });
    expect(parseStoredState(raw, defaults)).toEqual(defaults);
  });

  it("ignores unknown keys and prototype keys", () => {
    const raw = '{"position":"top-left","evil":"x","__proto__":{"polluted":1}}';
    const state = parseStoredState(raw, defaults) as unknown as Record<string, unknown>;
    expect(state.evil).toBeUndefined();
    expect(state.polluted).toBeUndefined();
    expect(Object.keys(state)).not.toContain("evil");
  });

  it.each(["", null, "{bad", "null", "[]", "42", '"str"'])("returns defaults for %j", (raw) => {
    expect(parseStoredState(raw as string | null, defaults)).toEqual(defaults);
  });

  it("does not leave lastEnableDisable set unless stored as a boolean", () => {
    const state = parseStoredState('{"lastEnableDisable":1}', defaults);
    expect("lastEnableDisable" in state).toBe(false);
  });
});

describe("parsers", () => {
  it("accept only known values", () => {
    expect(parseCorner("top-right")).toBe("top-right");
    expect(parseCorner("middle")).toBeUndefined();
    expect(parseCorner(undefined)).toBeUndefined();
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("x")).toBeUndefined();
  });
});

describe("stateManager with hostile localStorage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it("ignores bad stored values", async () => {
    localStorage.setItem(
      "meta-scan-ui-state",
      JSON.stringify({ position: "nowhere", theme: {}, isOpen: "x" })
    );
    const { stateManager } = await import("./index");
    const s = stateManager.getState();
    expect(s.position).toBe("bottom-right");
    expect(s.theme).toBe("auto");
    expect(s.isOpen).toBe(false);
  });

  it("uses stored valid values", async () => {
    localStorage.setItem("meta-scan-ui-state", JSON.stringify({ position: "top-left" }));
    const { stateManager } = await import("./index");
    expect(stateManager.getState().position).toBe("top-left");
  });
});
