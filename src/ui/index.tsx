/**
 * UI components for MetaScan
 */
import { render } from "preact";
import { createIsolatedContainer } from "../utils/shadow-dom";
import { extractMetadata } from "../core";
import { App } from "./app";
import "./styles.css";
import { logger } from "~/utils/logger";

let container: HTMLElement | null = null;
let hostElement: HTMLElement | null = null;

type Created = HTMLElement | { host: HTMLElement; mount: HTMLElement };

/**
 * Render the UI into the shadow DOM
 */
export function renderUI(): void {
  if (!container) {
    const created = createIsolatedContainer() as Created;
    const mount = created instanceof Element ? created : created.mount;
    hostElement = created instanceof Element ? null : created.host;
    container = mount;
    const metadata = extractMetadata();

    render(<App initialMetadata={metadata} />, mount);

    logger.info("UI rendered");
  }
}

/**
 * The host element of the panel, or null before renderUI has run.
 * Kept here so nothing has to look it up in the page by id.
 */
export function getRootElement(): HTMLElement | null {
  return hostElement;
}

/**
 * Hide the UI
 */
export function hideUI(): void {
  // This doesn't destroy the component, just hides it
  // if (container) {
  //   container.classList.add("meta-scan-hidden");
  // }
}
