import { afterEach, describe, expect, it, vi } from "vitest";

const mountEl = document.createElement("div");
const hostEl = document.createElement("div");
vi.mock("../utils/shadow-dom", () => ({
  createIsolatedContainer: () => ({ host: hostEl, mount: mountEl }),
}));

import { getRootElement, renderUI } from "./index";

afterEach(() => { document.body.innerHTML = ""; });

describe("renderUI", () => {
  it("is null before render and returns the host after", () => {
    expect(getRootElement()).toBeNull();
    renderUI();
    expect(getRootElement()).toBe(hostEl);
  });
});
