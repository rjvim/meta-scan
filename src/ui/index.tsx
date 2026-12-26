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
 * Hide the UI
 */
export function hideUI(): void {
  // This doesn't destroy the component, just hides it
  // if (container) {
  //   container.classList.add("meta-scan-hidden");
  // }
}
