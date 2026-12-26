/**
 * CSV helpers. Spreadsheets run a cell as a formula when it starts with
 * = + - @ tab or carriage return, so those cells get a leading apostrophe.
 */
const FORMULA_START = /^\s*[=+\-@]|^[\t\r]/;

export function cellText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value !== null && typeof value === "object") {
    try {
      return JSON.stringify(value) ?? "";
    } catch {
      return "";
    }
  }
  return String(value);
}

export function csvCell(value: unknown): string {
  let text = cellText(value);
  if (FORMULA_START.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
