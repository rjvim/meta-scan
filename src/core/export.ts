/**
 * Turns extracted metadata into JSON, CSV or text. Works on any
 * MetadataResult, including one from a page with no structured data.
 */
import type { MetadataResult } from "../types";
import { csvCell, cellText } from "~/utils/csv";

export type ExportFormat = "json" | "csv" | "text";

function sections(data: MetadataResult): [string, Record<string, unknown>][] {
  const out: [string, Record<string, unknown>][] = [];
  for (const [category, values] of Object.entries(data ?? {})) {
    if (values === null || typeof values !== "object") continue;
    out.push([category, values as Record<string, unknown>]);
  }
  return out;
}

export function formatMetadata(data: MetadataResult, format: ExportFormat): string {
  if (format === "json") return JSON.stringify(data, null, 2);

  if (format === "csv") {
    let csv = "Category,Key,Value\n";
    for (const [category, values] of sections(data)) {
      for (const [key, value] of Object.entries(values)) {
        if (value) csv += `${csvCell(category)},${csvCell(key)},${csvCell(value)}\n`;
      }
    }
    return csv;
  }

  let text = "MetaScan Metadata Report\n\n";
  for (const [category, values] of sections(data)) {
    text += `== ${category.toUpperCase()} ==\n`;
    for (const [key, value] of Object.entries(values)) {
      if (value) text += `${key}: ${cellText(value)}\n`;
    }
    text += "\n";
  }
  return text;
}
