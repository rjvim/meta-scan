/**
 * Injected into the top frame of the current page, in the isolated world,
 * on a click of the toolbar icon. A first run opens the panel, the next run
 * on the same page closes it. Nothing is read from the page except its
 * metadata and nothing is sent anywhere.
 */
import { stateManager } from "~/state";
import { renderUI, unmountUI } from "~/ui";
import { getBody, queryAll } from "~/utils/safe-dom";
import { getHost } from "~/utils/shadow-dom";
import type { PanelResult } from "./panel-result";
import { createChromeStoragePort } from "./storage";

// The page's script tag panel and the panel of a reloaded extension use this
// id too. The marker below lives in the isolated world, which the page
// cannot reach.
const HOST_ID = "meta-scan-root";
const MARKER = "__metaScanExtension";
// On the extension's own host: a new run can tell a leftover from the site's panel.
const OWN_ATTR = "data-meta-scan-extension";
// On a site panel that is hidden: its inline display from before. It stays on
// the element, so the panel can come back after the extension was reloaded.
const HIDDEN_ATTR = "data-meta-scan-display";

const HTML_NS = "http://www.w3.org/1999/xhtml";

interface Marker {
  close(): void;
}
const world = globalThis as unknown as Record<string, Marker | undefined>;

/** Removes leftovers of this extension and hides the site's own panels. */
function clearTheWay(): HTMLElement[] {
  const hidden: HTMLElement[] = [];
  for (const el of queryAll(document, `#${HOST_ID}`) as HTMLElement[]) {
    if (el.hasAttribute(OWN_ATTR)) {
      el.remove();
      continue;
    }
    if (!el.hasAttribute(HIDDEN_ATTR)) {
      el.setAttribute(HIDDEN_ATTR, el.style.getPropertyValue("display"));
    }
    el.style.setProperty("display", "none", "important");
    hidden.push(el);
  }
  return hidden;
}

function showAgain(hidden: HTMLElement[]): void {
  for (const el of hidden) {
    el.style.removeProperty("display");
    el.style.setProperty("display", el.getAttribute(HIDDEN_ATTR) ?? "");
    el.removeAttribute(HIDDEN_ATTR);
  }
}

/** False for XML, SVG, a frameset, or a page that has no body yet. */
function canMount(): boolean {
  const body = getBody(document);
  return body?.namespaceURI === HTML_NS && body.tagName.toUpperCase() === "BODY";
}

async function open(): Promise<PanelResult> {
  if (!canMount()) return "failed";
  let hidden: HTMLElement[] = [];
  const marker: Marker = {
    close() {
      unmountUI();
      showAgain(hidden);
      hidden = [];
      delete world[MARKER];
    },
  };
  // Claim the world first so a second click while loading cannot open two.
  world[MARKER] = marker;
  try {
    const port = await createChromeStoragePort();
    if (world[MARKER] !== marker) return "closed"; // closed while loading
    hidden = clearTheWay();
    stateManager.setStorage(port);
    stateManager.updateState({ isOpen: true });
    renderUI();
    getHost()?.setAttribute(OWN_ATTR, "");
    return "opened";
  } catch {
    marker.close();
    return "failed";
  }
}

function toggle(): Promise<PanelResult> {
  const existing = world[MARKER];
  if (!existing) return open();
  existing.close();
  return Promise.resolve("closed");
}

// The build ends panel.js with this name, so executeScript gives the result
// to the background script.
globalThis.__metaScanResult = toggle();
