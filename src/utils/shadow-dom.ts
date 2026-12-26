// Import processed CSS
import processedStyles from "../ui/styles.processed.css";
import { logger } from "./logger";
import { createElement, getBody } from "./safe-dom";

// CSS styles to be inserted into shadow DOM
let cssContent = processedStyles;

// The host element and its closed shadow root are kept here. Nothing looks
// them up by id, so a page element with the same id cannot take their place.
let host: HTMLElement | null = null;

/** The panel's host element, or null when it is not mounted. */
export function getHost(): HTMLElement | null {
  return host;
}

function addStyles(shadowRoot: ShadowRoot): void {
  // A constructed stylesheet is not blocked by a page CSP that bans inline
  // styles. Fall back to a <style> element where it is not supported.
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(cssContent);
    shadowRoot.adoptedStyleSheets = [sheet];
    return;
  } catch {
    // fall through
  }
  const style = createElement(document, "style");
  style.textContent = cssContent;
  shadowRoot.appendChild(style);
}

/**
 * Creates an isolated container using a closed Shadow DOM
 * @returns The host element and the mount point inside the shadow root
 */
export function createIsolatedContainer(): { host: HTMLElement; mount: HTMLElement } {
  const container = createElement(document, "div");
  container.id = "meta-scan-root";

  const shadowRoot = container.attachShadow({ mode: "closed" });
  addStyles(shadowRoot);

  const mount = createElement(document, "div");
  mount.className = "meta-scan-mount";
  shadowRoot.appendChild(mount);

  getBody(document)?.appendChild(container);
  host = container;

  logger.info("Shadow DOM container created");
  return { host: container, mount };
}

/**
 * Sets the CSS content to be used in the shadow DOM
 * This is called during build process to inject processed CSS
 */
export function setStyleContent(styles: string): void {
  cssContent = styles;
  logger.info("Shadow DOM styles set");
}

/**
 * Removes the container from DOM
 */
export function cleanup(): void {
  if (host) {
    host.remove();
    host = null;
    logger.info("Shadow DOM container removed");
  }
}
