/**
 * Injected into the top frame of the current page, in the isolated world,
 * on a click of the toolbar icon. A first run opens the panel, the next run
 * on the same page closes it. Nothing is read from the page except its
 * metadata and nothing is sent anywhere.
 */
import { stateManager } from "~/state";
import { renderUI, unmountUI } from "~/ui";
import { queryAll } from "~/utils/safe-dom";
import { createChromeStoragePort } from "./storage";

// The page's script tag panel and the panel of a reloaded extension use this
// id too. The marker below lives in the isolated world, which the page
// cannot reach.
const HOST_ID = "meta-scan-root";
const MARKER = "__metaScanExtension";

interface Marker {
  close(): void;
}
const world = globalThis as unknown as Record<string, Marker | undefined>;

function removeForeignPanels(): void {
  queryAll(document, `#${HOST_ID}`).forEach((el) => el.remove());
}

async function open(): Promise<void> {
  const marker: Marker = {
    close() {
      unmountUI();
      delete world[MARKER];
    },
  };
  // Claim the world first so a second click while loading cannot open two.
  world[MARKER] = marker;
  try {
    const port = await createChromeStoragePort();
    if (world[MARKER] !== marker) return; // closed while loading
    removeForeignPanels();
    stateManager.setStorage(port);
    stateManager.updateState({ isOpen: true });
    renderUI();
  } catch (err) {
    delete world[MARKER];
    throw err;
  }
}

const existing = world[MARKER];
if (existing) existing.close();
else void open();
