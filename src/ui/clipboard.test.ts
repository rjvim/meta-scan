import { afterEach, describe, expect, it, vi } from "vitest";
import { copyToClipboard, toClipboardText } from "./clipboard";

afterEach(() => vi.unstubAllGlobals());

describe("toClipboardText", () => {
  it("turns tab, CR and LF into a space so a paste stays in one cell", () => {
    expect(toClipboardText('Nice page\t=IMPORTDATA("x")\r\nmore')).toBe(
      'Nice page =IMPORTDATA("x")  more'
    );
  });

  it("removes control and bidi characters", () => {
    expect(toClipboardText("a\u0000b\u202Ec\u2066d\u200Fe")).toBe("abcde");
  });

  it("puts an apostrophe before a leading formula character", () => {
    for (const lead of ["=", "+", "-", "@"]) {
      expect(toClipboardText(`${lead}SUM(A1)`)).toBe(`'${lead}SUM(A1)`);
    }
  });

  it("leaves a handle alone", () => {
    expect(toClipboardText("@site_1")).toBe("@site_1");
  });

  it("copies objects as JSON", () => {
    const text = toClipboardText({ a: "=1+1", b: [1] });
    expect(JSON.parse(text)).toEqual({ a: "=1+1", b: [1] });
    expect(text).not.toContain("[object Object]");
  });
});

describe("copyToClipboard", () => {
  it("writes the cleaned text and waits for the write", async () => {
    let done = false;
    const writeText = vi.fn(async () => {
      await Promise.resolve();
      done = true;
    });
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    await copyToClipboard("=1+1");
    expect(writeText).toHaveBeenCalledWith("'=1+1");
    expect(done).toBe(true);
  });

  it("rejects when the browser refuses", async () => {
    vi.stubGlobal("navigator", {
      clipboard: { writeText: () => Promise.reject(new Error("denied")) },
    });
    await expect(copyToClipboard("x")).rejects.toThrow("denied");
  });

  it("rejects when there is no clipboard", async () => {
    vi.stubGlobal("navigator", {});
    await expect(copyToClipboard("x")).rejects.toThrow();
  });
});
