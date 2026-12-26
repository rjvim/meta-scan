import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("./ui", () => ({ renderUI: vi.fn() }));

import { exportData } from "./index";

afterEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

describe("exportData", () => {
  it("neutralises formulas in csv and writes nested data as JSON", () => {
    document.head.innerHTML = `<title>=HYPERLINK("http://evil","x")</title>
      <script type="application/ld+json">{"a":1}</script>`;
    const csv = exportData("csv");
    expect(csv).toContain(`"'=HYPERLINK(""http://evil"",""x"")"`);
    expect(csv).not.toContain("[object Object]");
    expect(csv).not.toMatch(/^"?general"?,"?title"?,"=/m);
    const text = exportData("text");
    expect(text).not.toContain("[object Object]");
  });
});
