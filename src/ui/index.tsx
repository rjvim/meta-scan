/**
 * UI components for MetaScan
 */
import { render } from "preact";
import { cleanup, createIsolatedContainer } from "../utils/shadow-dom";
import { extractMetadata } from "../core";
import { App } from "./app";
import "./styles.css";
import { logger } from "~/utils/logger";

let container: HTMLElement | null = null;

/**
 * Render the UI into the shadow DOM
 */
export function renderUI(): void {
  if (!container) {
    const { mount } = createIsolatedContainer();
    container = mount;
    const metadata = extractMetadata();

    render(<App initialMetadata={metadata} />, mount);

    logger.info("UI rendered");
  }
}

/**
 * Remove the UI and run its cleanups (listeners, timers). A later renderUI
 * starts again with fresh data.
 */
export function unmountUI(): void {
  if (container) {
    render(null, container);
    container = null;
  }
  cleanup();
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
