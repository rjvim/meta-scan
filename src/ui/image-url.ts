import { getBaseURI } from "../utils/safe-dom";

/** Resolve a page-given image address. Only http and https pass. */
export function safeImageUrl(value: string, base: string = getBaseURI(document)): string | null {
  try {
    const url = new URL(value, base);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}
