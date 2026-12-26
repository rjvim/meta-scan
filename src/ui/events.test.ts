import { describe, expect, it, vi } from "vitest";
import { onTrusted } from "./events";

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
