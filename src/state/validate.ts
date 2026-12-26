/**
 * Checks for state read from places a page script can write to
 * (localStorage, script tag data attributes).
 */
import type { Corner, MetaScanUIState } from "../types";

export const CORNERS: readonly Corner[] = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
];

export const THEMES = ["auto", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export function parseCorner(value: unknown): Corner | undefined {
  return CORNERS.find((corner) => corner === value);
}

export function parseTheme(value: unknown): Theme | undefined {
  return THEMES.find((theme) => theme === value);
}

function isValidDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 40 &&
    !Number.isNaN(Date.parse(value))
  );
}

/**
 * Turn raw stored text into a state. Known keys with known values are kept;
 * everything else falls back to the default. Never throws.
 */
export function parseStoredState(
  raw: string | null,
  defaults: MetaScanUIState
): MetaScanUIState {
  const state: MetaScanUIState = { ...defaults };
  if (!raw) return state;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return state;
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    return state;
  }

  const own = (key: string): unknown =>
    Object.prototype.hasOwnProperty.call(data, key)
      ? (data as Record<string, unknown>)[key]
      : undefined;

  const position = parseCorner(own("position"));
  if (position) state.position = position;

  const theme = parseTheme(own("theme"));
  if (theme) state.theme = theme;

  if (typeof own("isOpen") === "boolean") state.isOpen = own("isOpen") as boolean;

  const extractedAt = own("extractedAt");
  if (isValidDate(extractedAt)) state.extractedAt = extractedAt;

  if (typeof own("lastEnableDisable") === "boolean") {
    state.lastEnableDisable = own("lastEnableDisable") as boolean;
  }

  return state;
}
