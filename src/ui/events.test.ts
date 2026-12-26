import { describe, expect, it, vi } from "vitest";
import { onTrusted, startedInside } from "./events";

describe("onTrusted", () => {
  it("ignores an event that is not trusted", () => {
    const handler = vi.fn();
    onTrusted(handler)({ isTrusted: false } as Event);
    expect(handler).not.toHaveBeenCalled();
  });

  it("runs for a trusted event", () => {
    const handler = vi.fn();
    onTrusted(handler)({ isTrusted: true } as Event);
    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe("startedInside", () => {
  it("is true only when the element is on the event path", async () => {
    const inside = document.createElement("div");
    const outside = document.createElement("div");
    document.body.append(inside, outside);
    const seen: boolean[] = [];
    document.addEventListener("keydown", (e) => seen.push(startedInside(e, inside)), { once: true });
    inside.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, composed: true }));
    document.addEventListener("keydown", (e) => seen.push(startedInside(e, inside)), { once: true });
    outside.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, composed: true }));
    expect(seen).toEqual([true, false]);
    expect(startedInside(new Event("x"), null)).toBe(false);
  });
});
