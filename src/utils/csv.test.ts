import { describe, expect, it } from "vitest";
import { cellText, csvCell } from "./csv";

describe("csvCell", () => {
  it.each(["=1+1", "+1", "-1", "@SUM(A1)", "\tx", "\rx"])("neutralises %j", (v) => {
    expect(csvCell(v)).toBe(`"'${v}"`);
  });

  it("leaves normal text alone and escapes quotes", () => {
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell("plain")).toBe('"plain"');
  });

  it("writes objects as JSON, not [object Object]", () => {
    expect(csvCell({ a: 1 })).toBe('"{""a"":1}"');
    expect(cellText([1, 2])).toBe("[1,2]");
  });

  it("does not throw on circular objects", () => {
    const o: Record<string, unknown> = {};
    o.self = o;
    expect(cellText(o)).toBe("");
  });
});
