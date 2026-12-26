// Control characters, then bidi marks and isolates.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001F\u007F-\u009F]/g;
const BIDI = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const FORMULA_START = /^\s*[=+\-@]/;
const HANDLE = /^@\w+$/;

/**
 * Turn page text into text that is safe to paste into a spreadsheet.
 * Objects become JSON: it starts with { or [, and JSON escapes its own
 * control characters, so only the line breaks between rows stay.
 */
export function toClipboardText(value: unknown): string {
  if (value !== null && typeof value === "object") {
    const json = JSON.stringify(value, null, 2) ?? "";
    return json.replace(BIDI, "").replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F]/g, "");
  }
  const text = String(value ?? "")
    .replace(/[\t\r\n]/g, " ")
    .replace(CONTROL, "")
    .replace(BIDI, "");
  return FORMULA_START.test(text) && !HANDLE.test(text) ? `'${text}` : text;
}

/** Write to the clipboard. Rejects when the browser refuses. */
export async function copyToClipboard(value: unknown): Promise<void> {
  if (!navigator.clipboard?.writeText) {
    throw new Error("Clipboard is not available");
  }
  await navigator.clipboard.writeText(toClipboardText(value));
}
