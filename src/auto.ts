/**
 * Browser entry: reads the options from its own script tag and starts.
 */
import { MetaScan, init, enableOrDisable } from "./index";
import { renderUI } from "./ui";
import type { MetaScanOptions } from "./types";
import { readFallbackOptions, readScriptOptions } from "./utils/script-options";
import { addDocListener, getCurrentScript, getReadyState } from "./utils/safe-dom";
import { logger } from "./utils/logger";
import { stateManager } from "./state";

// The tag that loaded this script. It must be read now, while the script runs:
// afterwards currentScript is null.
const ownScript: HTMLElement | null =
  typeof document !== "undefined" ? getCurrentScript(document) : null;

// Set up global object
if (typeof window !== "undefined") {
  window.MetaScan = MetaScan;

  // Options come from our own tag. With no real currentScript (a loader, a
  // module, a page element that took its name), the page could have supplied
  // the tags, so only data-auto-enable="false" is taken from them.
  const scriptOptions = ownScript
    ? readScriptOptions(ownScript)
    : readFallbackOptions(document);

  const autoInitialize = () => {
    logger.info("Starting autoInitialize function");
    let shouldEnable = scriptOptions.autoEnable;

    if (!shouldEnable) {
      // A saved choice of the user (the tap switch) may turn it on
      const state = stateManager.getState();
      if (Object.prototype.hasOwnProperty.call(state, "lastEnableDisable")) {
        shouldEnable = Boolean(state.lastEnableDisable);
      }
    }

    const options: Partial<MetaScanOptions> = {
      enabled: shouldEnable,
      autoUpdate: scriptOptions.autoUpdate,
      enableTapFeature: scriptOptions.enableTapFeature,
    };
    if (scriptOptions.position) options.position = scriptOptions.position;
    if (scriptOptions.theme) options.theme = scriptOptions.theme;

    init(options);

    if (shouldEnable) {
      renderUI();
      logger.info("MetaScan auto-initialized and enabled");
    } else {
      enableOrDisable(false);
      logger.info("MetaScan initialized but disabled");
    }
  };

  // Run auto-init when DOM is loaded
  if (getReadyState(document) === "loading") {
    addDocListener(document, "DOMContentLoaded", autoInitialize);
  } else {
    setTimeout(autoInitialize, 0);
  }
}

export * from "./index";
