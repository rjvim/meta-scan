import { beforeEach, describe, expect, it, vi } from "vitest";

const executeScript = vi.fn();
const setBadgeText = vi.fn();
const setTitle = vi.fn();
let click: (tab: chrome.tabs.Tab) => void;

beforeEach(async () => {
  vi.resetModules();
  executeScript.mockReset().mockResolvedValue([]);
  setBadgeText.mockReset().mockResolvedValue(undefined);
  setTitle.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal("chrome", {
    scripting: { executeScript },
    action: {
      setBadgeText,
      setTitle,
      onClicked: { addListener: (fn: typeof click) => (click = fn) },
    },
  });
  await import("./background");
});

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("background", () => {
  it("injects the panel once, top frame only, in the isolated world", async () => {
    click({ id: 7 } as chrome.tabs.Tab);
    await flush();
    expect(executeScript).toHaveBeenCalledTimes(1);
    expect(executeScript).toHaveBeenCalledWith({
      target: { tabId: 7, allFrames: false },
      files: ["panel.js"],
      world: "ISOLATED",
    });
    expect(setBadgeText).toHaveBeenCalledWith({ tabId: 7, text: "" });
  });

  it("shows a badge and a title on a page that allows no scripts, and does not throw", async () => {
    executeScript.mockRejectedValue(new Error("Cannot access a chrome:// URL"));
    click({ id: 3 } as chrome.tabs.Tab);
    await flush();
    expect(setBadgeText).toHaveBeenCalledWith({ tabId: 3, text: "n/a" });
    expect(setTitle).toHaveBeenCalledWith({ tabId: 3, title: expect.stringContaining("cannot run") });
  });

  it("shows the badge when the script ran but the panel could not open, and clears it on a good run", async () => {
    executeScript.mockResolvedValue([{ frameId: 0, documentId: "a", result: "failed" }]);
    click({ id: 5 } as chrome.tabs.Tab);
    await flush();
    expect(setBadgeText).toHaveBeenLastCalledWith({ tabId: 5, text: "n/a" });
    expect(setTitle).toHaveBeenLastCalledWith({ tabId: 5, title: expect.stringContaining("cannot run") });
    for (const result of ["opened", "closed"]) {
      executeScript.mockResolvedValue([{ frameId: 0, documentId: "a", result }]);
      click({ id: 5 } as chrome.tabs.Tab);
      await flush();
      expect(setBadgeText).toHaveBeenLastCalledWith({ tabId: 5, text: "" });
    }
  });

  it("does nothing for a click without a tab id", async () => {
    click({} as chrome.tabs.Tab);
    await flush();
    expect(executeScript).not.toHaveBeenCalled();
  });
});
