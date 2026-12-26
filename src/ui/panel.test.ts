import { afterEach, describe, expect, it, vi } from "vitest";
import { h, render, type VNode } from "preact";
import { act } from "preact/test-utils";

import MetadataLayout, { MetadataImage, MetadataItem } from "./MetadataLayout";
import { ErrorBoundary } from "./error-boundary";
import { extractMetadata } from "../core";
import { cleanup, createIsolatedContainer } from "../utils/shadow-dom";

let host: HTMLElement;

function mount(vnode: VNode<any>): HTMLElement {
  host = document.createElement("div");
  document.body.appendChild(host);
  act(() => render(vnode, host));
  return host;
}

function trusted(event: Event): Event {
  Object.defineProperty(event, "isTrusted", { value: true });
  return event;
}

afterEach(() => {
  render(null, host);
  document.head.innerHTML = "";
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

const baseProps = {
  refreshMetadata: () => {},
  toggleTheme: () => {},
  showSettingsMenu: false,
  toggleSettingsMenu: () => {},
  showPositionMenu: false,
  togglePositionMenu: () => {},
  changePosition: () => {},
  uiState: { isOpen: true, position: "top-right", theme: "light" } as never,
  version: "1.0.0",
};

describe("MetadataImage", () => {
  it("loads nothing until the user clicks Load preview", () => {
    const root = mount(h(MetadataImage, { src: "https://a.test/p.png" }));
    expect(root.querySelector("img")).toBeNull();
    const button = root.querySelector("button")!;
    act(() => { button.dispatchEvent(new Event("click", { bubbles: true })); });
    expect(root.querySelector("img")).toBeNull();
    act(() => { button.dispatchEvent(trusted(new Event("click", { bubbles: true }))); });
    const img = root.querySelector("img")!;
    expect(img.getAttribute("referrerpolicy")).toBe("no-referrer");
    expect(img.getAttribute("loading")).toBe("lazy");
  });

  it("asks again when the page's image address changes", () => {
    const withImage = (url: string) => {
      document.head.innerHTML = `<meta property="og:image" content="${url}">`;
      return h(MetadataLayout, { ...baseProps, metadata: extractMetadata() });
    };
    const root = mount(withImage("https://a.test/one.png"));
    const load = [...root.querySelectorAll("button")].find((b) => b.textContent?.includes("Load preview"));
    expect(load).toBeDefined();
    act(() => { load!.dispatchEvent(trusted(new Event("click", { bubbles: true }))); });
    expect(root.querySelector("img")).not.toBeNull();
    act(() => render(withImage("https://a.test/two.png"), host));
    expect(root.querySelector("img")).toBeNull();
    expect([...root.querySelectorAll("button")].some((b) => b.textContent?.includes("Load preview"))).toBe(true);
  });

  it("shows a bad address as text with a note", () => {
    const root = mount(h(MetadataImage, { src: "javascript:alert(1)" }));
    expect(root.querySelector("img")).toBeNull();
    expect(root.querySelector("button")).toBeNull();
    expect(root.textContent).toContain("javascript:alert(1)");
    expect(root.textContent).toContain("no preview");
  });
});

describe("MetadataItem copy", () => {
  it("ignores an untrusted click and shows an error toast when the write fails", async () => {
    const writeText = vi.fn(() => Promise.reject(new Error("denied")));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const root = mount(h(MetadataItem, { label: "Title", value: "=x" }));
    const button = root.querySelector("button")!;
    act(() => { button.dispatchEvent(new Event("click", { bubbles: true })); });
    expect(writeText).not.toHaveBeenCalled();
    await act(async () => {
      button.dispatchEvent(trusted(new Event("click", { bubbles: true })));
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(writeText).toHaveBeenCalledWith("'=x");
    expect(root.textContent).toContain("Could not copy");
  });
});

describe("MetadataLayout", () => {
  const layoutProps = (metadata: ReturnType<typeof extractMetadata>) => ({
    metadata,
    refreshMetadata: () => {},
    toggleTheme: () => {},
    showSettingsMenu: false,
    toggleSettingsMenu: () => {},
    showPositionMenu: false,
    togglePositionMenu: () => {},
    changePosition: () => {},
    uiState: { isOpen: true, position: "top-right", theme: "light" } as never,
    version: "1.0.0",
  });

  it("renders a JSON-LD @type that is not text", () => {
    document.head.innerHTML = `<script type="application/ld+json">{"@type": 1}</script>`;
    const root = mount(h(MetadataLayout, layoutProps(extractMetadata())));
    expect(root.textContent).toContain("MetaScan");
  });

  it("says when long values were cut", () => {
    const metadata = { ...extractMetadata(), truncated: ["favicons"] };
    const root = mount(h(MetadataLayout, layoutProps(metadata)));
    expect(root.textContent).toContain("Some long values were cut.");
  });

  it("takes Ctrl+F only while focus is inside the panel", () => {
    const root = mount(h(MetadataLayout, layoutProps(extractMetadata())));
    const input = root.querySelector("input")!;
    const outside = new KeyboardEvent("keydown", { key: "f", ctrlKey: true, bubbles: true, cancelable: true });
    document.body.dispatchEvent(outside);
    expect(outside.defaultPrevented).toBe(false);
    const inside = new KeyboardEvent("keydown", { key: "f", ctrlKey: true, bubbles: true, cancelable: true });
    input.dispatchEvent(inside);
    expect(inside.defaultPrevented).toBe(true);
  });

  it("keeps Ctrl/Cmd+F and Esc working in the closed root, unseen by the page", async () => {
    const { mount: inRoot } = createIsolatedContainer();
    host = inRoot;
    const page = vi.fn();
    document.addEventListener("keydown", page);
    try {
      await act(async () => render(h(MetadataLayout, layoutProps(extractMetadata())), inRoot));
      const input = inRoot.querySelector("input")!;
      const press = (init: KeyboardEventInit) => {
        const event = new KeyboardEvent("keydown", { ...init, bubbles: true, composed: true, cancelable: true });
        act(() => { input.dispatchEvent(event); });
        return event;
      };
      // Not the real ones: happy-dom sends an extra change event on blur.
      const focus = vi.spyOn(input, "focus").mockImplementation(() => {});
      vi.spyOn(input, "blur").mockImplementation(() => {});
      expect(press({ key: "f", ctrlKey: true }).defaultPrevented).toBe(true);
      expect(press({ key: "f", metaKey: true }).defaultPrevented).toBe(true);
      expect(focus).toHaveBeenCalledTimes(2);
      input.value = "abc";
      // What typing sends. preact/compat turns onChange of a text box into this event.
      act(() => { input.dispatchEvent(new Event("input", { bubbles: true })); });
      press({ key: "Escape" });
      expect(input.value).toBe("");
      expect(page).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener("keydown", page);
      render(null, inRoot);
      cleanup();
    }
  });
});

describe("ErrorBoundary", () => {
  it("shows one plain line when the child throws", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Boom = () => { throw new Error("boom"); };
    const root = mount(h("div", null, h(ErrorBoundary, null, h(Boom, null)), h("button", null, "toggle")));
    expect(root.textContent).toContain("could not show");
    expect(root.querySelector("button")).not.toBeNull();
  });

  it("recovers when it gets fresh data", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Maybe = ({ bad }: { bad: boolean }) => {
      if (bad) throw new Error("boom");
      return h("p", null, "fine");
    };
    const tree = (key: object, bad: boolean) =>
      h(ErrorBoundary, { resetKey: key, children: h(Maybe, { bad }) });
    const first = {};
    const root = mount(tree(first, true));
    expect(root.textContent).toContain("could not show");
    act(() => render(tree(first, false), host));
    expect(root.textContent).toContain("could not show");
    act(() => render(tree({}, false), host));
    expect(root.textContent).toBe("fine");
  });
});
