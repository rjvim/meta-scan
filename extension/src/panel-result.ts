/** What one run of panel.js did. The background script reads it. */
export type PanelResult = "opened" | "closed" | "failed";

declare global {
  // `var` is the only form that adds a name to globalThis.
  var __metaScanResult: Promise<PanelResult> | undefined;
}
