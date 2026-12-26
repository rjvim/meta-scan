import { afterEach, describe, expect, it, vi } from "vitest";

const toggle = vi.hoisted(() => vi.fn());
vi.mock("..", () => ({ enableOrDisable: toggle }));

import { initTapDetector, onDocumentClick, checkTapFeatureEnabled } from "./tap-detector";
import { cleanup, createIsolatedContainer } from "./shadow-dom";

function fakeClick(init: { isTrusted: boolean; path?: EventTarget[] }): Event {
  return { isTrusted: init.isTrusted, composedPath: () => init.path ?? [] } as unknown as Event;
}

function tapFive(make: () => Event) {
  for (let i = 0; i < 5; i++) onDocumentClick(make());
}

afterEach(() => {
  initTapDetector(false);
  cleanup();
  document.body.innerHTML = "";
  toggle.mockClear();
});

describe("tap detector", () => {
  it("never reads the page: a tag in the page does not turn it on", () => {
    document.body.innerHTML = `<script src="x?meta-scan" data-enable-tap-feature="true"></script>`;
    // The caller passes no option. The tag in the page must not switch it on.
    initTapDetector();
    expect(checkTapFeatureEnabled()).toBe(false);
    for (let i = 0; i < 5; i++) document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(toggle).not.toHaveBeenCalled();
  });

  it("ignores clicks made by script", () => {
    initTapDetector(true);
    tapFive(() => fakeClick({ isTrusted: false }));
    expect(toggle).not.toHaveBeenCalled();
    for (let i = 0; i < 5; i++) document.body.click();
    expect(toggle).not.toHaveBeenCalled();
  });

  it("ignores clicks from inside the panel", () => {
    initTapDetector(true);
    const { host } = createIsolatedContainer();
    tapFive(() => fakeClick({ isTrusted: true, path: [host] }));
    expect(toggle).not.toHaveBeenCalled();
  });

  it("toggles after five real clicks outside the panel", () => {
    initTapDetector(true);
    tapFive(() => fakeClick({ isTrusted: true }));
    expect(toggle).toHaveBeenCalledTimes(1);
  });
});
