/**
 * Utility to detect multiple taps for enabling/disabling MetaScan
 */
import { enableOrDisable } from "..";
import { stateManager } from "../state";
import { logger } from "./logger";
import { getHost } from "./shadow-dom";
import { addDocListener, removeDocListener } from "./safe-dom";

// Configuration
const TAP_COUNT_THRESHOLD = 5;
const TAP_TIMEOUT_MS = 3000; // 3 seconds to complete the sequence

// State
let tapCount = 0;
let lastTapTime = 0;
let tapTimeoutId: number | null = null;

/**
 * Reset the tap counter
 */
function resetTapCounter() {
  tapCount = 0;
  if (tapTimeoutId !== null) {
    window.clearTimeout(tapTimeoutId);
    tapTimeoutId = null;
  }
}

// Set from the script tag options by init(). The page is never queried.
let tapFeatureEnabled = false;
let clickListener: ((event: Event) => void) | null = null;

/**
 * Check if the tap feature is enabled
 */
export function checkTapFeatureEnabled(): boolean {
  if (!tapFeatureEnabled) logger.info('MetaScan: Tap feature is disabled');
  return tapFeatureEnabled;
}

/**
 * Handle a tap event
 * @returns {boolean} Whether the tap sequence was completed
 */
export function handleTap(): boolean {
  // First check if the tap feature is enabled
  if (!checkTapFeatureEnabled()) {
    return false;
  }

  const now = Date.now();
  
  // If it's been too long since the last tap, reset the counter
  if (now - lastTapTime > TAP_TIMEOUT_MS && tapCount > 0) {
    resetTapCounter();
  }
  
  // Update last tap time
  lastTapTime = now;
  
  // Increment tap count
  tapCount++;
  
  // Set a timeout to reset the counter if the sequence isn't completed
  if (tapTimeoutId === null) {
    tapTimeoutId = window.setTimeout(() => {
      resetTapCounter();
    }, TAP_TIMEOUT_MS);
  }
  
  // Check if we've reached the threshold
  if (tapCount >= TAP_COUNT_THRESHOLD) {
    // Toggle the enabled state
    const currentState = stateManager.getEnableDisable();
    const newState = !currentState;
    
    // Log the action
    logger.info(`MetaScan: 5-tap sequence detected, ${newState ? 'enabling' : 'disabling'} MetaScan`);
    
    // Reset the counter
    resetTapCounter();
    
    // Toggle the state
    enableOrDisable(newState);

    // Return true to indicate the sequence was completed
    return true;
  }
  
  return false;
}

/**
 * Count a click. Script-made clicks and clicks inside the panel are ignored.
 */
export function onDocumentClick(event: Event): void {
  if (!event.isTrusted) return;
  const host = getHost();
  if (host && event.composedPath().includes(host)) return;

  handleTap();
  logger.info('MetaScan: Tap detected, count: ' + tapCount);
}

/**
 * Initialize the tap detector. Does nothing unless the feature is enabled.
 */
export function initTapDetector(enabled: boolean = false) {
  // Only initialize in browser environment
  if (typeof window === 'undefined') return;

  tapFeatureEnabled = enabled;
  if (clickListener) {
    removeDocListener(document, 'click', clickListener);
    clickListener = null;
  }
  if (!enabled) return;

  clickListener = onDocumentClick;
  addDocListener(document, 'click', clickListener);

  logger.info('MetaScan: Tap detector initialized');
}
