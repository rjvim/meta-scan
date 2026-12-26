/**
 * Core functionality for metadata extraction.
 * Reads only from the Document it is given, so it can run on a server DOM.
 */
import { logger } from "~/utils/logger";
import {
  getCharset,
  getDocumentElement,
  getTitle,
  queryAll,
  queryOne,
} from "~/utils/safe-dom";
import type { MetadataResult, StructuredData, MissingMetadata, MissingTag } from "../types";
import {
  LIMITS,
  METADATA_CATEGORIES,
  METADATA_SCHEMA,
  UNSAFE_KEYS,
} from "./rules";

export * from "./rules";
export * from "./export";

/**
 * Detect missing metadata based on the schema
 */
export function detectMissingMetadata(metadata: MetadataResult): MissingMetadata {
  const missing: MissingMetadata = {
    general: [],
    opengraph: [],
    twitter: [],
    technical: [],
    hasCritical: false,
  };

  for (const category of METADATA_CATEGORIES) {
    const data = (metadata[category] ?? {}) as Record<string, unknown>;

    for (const item of METADATA_SCHEMA[category]) {
      const value = Object.prototype.hasOwnProperty.call(data, item.key)
        ? data[item.key]
        : undefined;
      if (
        value === undefined ||
        value === null ||
        value === "" ||
        (Array.isArray(value) && value.length === 0)
      ) {
        const missingTag: MissingTag = {
          key: item.key,
          importance: item.importance,
          description: item.description,
        };
        missing[category].push(missingTag);
        if (item.importance === "critical") missing.hasCritical = true;
      }
    }
  }

  return missing;
}

/** Collects notes about anything that was cut to fit a limit. */
class Truncation {
  private notes = new Set<string>();
  note(what: string): void {
    this.notes.add(what);
  }
  list(): string[] | undefined {
    return this.notes.size > 0 ? [...this.notes] : undefined;
  }
}

function clip(value: string, cut: Truncation, what: string): string {
  if (value.length <= LIMITS.maxValueLength) return value;
  cut.note(`${what} value cut to ${LIMITS.maxValueLength} characters`);
  return value.slice(0, LIMITS.maxValueLength);
}

/** Cuts a JSON-LD key or itemprop name to the key limit. */
function clipKey(key: string, cut: Truncation, what: string): string {
  if (key.length <= LIMITS.maxKeyLength) return key;
  cut.note(`${what} name cut to ${LIMITS.maxKeyLength} characters`);
  return key.slice(0, LIMITS.maxKeyLength);
}

export function extractMetadata(doc: Document = document): MetadataResult {
  logger.info("Extracting metadata from page");

  const cut = new Truncation();
  const q = (selector: string): Element | null => {
    try {
      return queryOne(doc, selector);
    } catch {
      return null;
    }
  };
  const attr = (selector: string, name: string, what: string): string | undefined => {
    const value = q(selector)?.getAttribute(name);
    return value ? clip(value, cut, what) : undefined;
  };
  const metaName = (name: string) => attr(`meta[name="${name}"]`, "content", name);
  const metaProperty = (name: string) => attr(`meta[property="${name}"]`, "content", name);

  const keywords = metaName("keywords");
  const structuredData = extractStructuredData(doc, cut);

  const metadata: MetadataResult = {
    general: {
      "title": getTitle(doc) ? clip(getTitle(doc), cut, "title") : getTitle(doc),
      "meta:description": metaName("description"),
      "meta:author": metaName("author"),
      "meta:keywords": keywords
        ? keywords.split(",").map((item) => item.trim()).filter(Boolean)
        : undefined,
      "link:favicon": extractFavicons(doc, cut),
      "meta:theme-color": metaName("theme-color"),
    },
    opengraph: {
      "og:title": metaProperty("og:title"),
      "og:description": metaProperty("og:description"),
      "og:image": metaProperty("og:image"),
      "og:url": metaProperty("og:url"),
      "og:type": metaProperty("og:type"),
      "og:site_name": metaProperty("og:site_name"),
    },
    twitter: {
      "twitter:title": metaName("twitter:title"),
      "twitter:description": metaName("twitter:description"),
      "twitter:image": metaName("twitter:image"),
      "twitter:card": metaName("twitter:card"),
      "twitter:site": metaName("twitter:site"),
      "twitter:creator": metaName("twitter:creator"),
    },
    technical: {
      "meta:viewport": metaName("viewport"),
      // Some server DOMs have no characterSet or documentElement
      "meta:charset": getCharset(doc) || undefined,
      "link:canonical": attr('link[rel="canonical"]', "href", "canonical"),
      "meta:robots": metaName("robots"),
      "html:lang": getDocumentElement(doc)?.lang || undefined,
      "meta:content-security-policy": attr(
        'meta[http-equiv="Content-Security-Policy"]',
        "content",
        "content-security-policy"
      ),
      "header:strict-transport-security": attr(
        'meta[http-equiv="Strict-Transport-Security"]',
        "content",
        "strict-transport-security"
      ),
    },
    structured: structuredData,
    extractedAt: new Date().toISOString(),
  };

  metadata.missing = detectMissingMetadata(metadata);
  const truncated = cut.list();
  if (truncated) metadata.truncated = truncated;

  logger.info("Metadata extracted:", metadata);
  return metadata;
}

/**
 * Extract all favicon and icon links
 */
function extractFavicons(doc: Document, cut: Truncation): string[] | undefined {
  const icons: string[] = [];
  const add = (value: string | null | undefined) => {
    if (!value) return;
    if (icons.length >= LIMITS.maxFavicons) {
      cut.note(`favicons cut to ${LIMITS.maxFavicons}`);
      return;
    }
    icons.push(clip(value, cut, "favicon"));
  };

  try {
    add(queryOne(doc, 'link[rel="icon"]')?.getAttribute("href"));
    queryAll(doc, 'link[rel="apple-touch-icon"], link[rel="apple-touch-icon-precomposed"]').forEach(
      (icon) => add(icon.getAttribute("href"))
    );
    add(queryOne(doc, 'meta[name="msapplication-TileImage"]')?.getAttribute("content"));
    add(queryOne(doc, 'link[rel="shortcut icon"]')?.getAttribute("href"));
  } catch (error) {
    logger.error("Error extracting favicons:", error);
  }

  return icons.length > 0 ? icons : undefined;
}

/**
 * Copy parsed JSON with a depth limit and without keys that could change
 * an object's prototype. Anything deeper than the limit becomes a marker.
 */
function sanitizeJson(value: unknown, depth: number, cut: Truncation): unknown {
  if (value === null || typeof value !== "object") {
    return typeof value === "string" ? clip(value, cut, "JSON-LD") : value;
  }
  if (depth >= LIMITS.maxJsonDepth) {
    cut.note(`JSON-LD nesting cut at depth ${LIMITS.maxJsonDepth}`);
    return "[max depth reached]";
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeJson(item, depth + 1, cut));
  }
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (UNSAFE_KEYS.has(key)) continue;
    out[clipKey(key, cut, "JSON-LD key")] = sanitizeJson(item, depth + 1, cut);
  }
  return out;
}

function propValue(element: Element): string | null {
  if (element.hasAttribute("content")) return element.getAttribute("content");
  switch (element.tagName) {
    case "META":
      return element.getAttribute("content");
    case "IMG":
      return element.getAttribute("src");
    case "A":
      return element.getAttribute("href");
    case "TIME":
      return element.getAttribute("datetime");
    default:
      return element.textContent;
  }
}

/**
 * Extract structured data (JSON-LD, Microdata)
 */
function extractStructuredData(doc: Document, cut: Truncation): StructuredData | undefined {
  try {
    const result: StructuredData = { jsonLd: [], microdata: [] };

    try {
      const scripts = queryAll(doc, 'script[type="application/ld+json"]');
      if (scripts.length > LIMITS.maxJsonLdBlocks) {
        cut.note(`JSON-LD blocks cut to ${LIMITS.maxJsonLdBlocks} of ${scripts.length}`);
      }
      scripts.slice(0, LIMITS.maxJsonLdBlocks).forEach((script, index) => {
        const content = script.textContent;
        if (!content) return;
        try {
          if (content.length > LIMITS.maxJsonLdChars) {
            throw new Error(`JSON-LD block larger than ${LIMITS.maxJsonLdChars} characters`);
          }
          result.jsonLd.push(sanitizeJson(JSON.parse(content), 0, cut));
        } catch (err) {
          logger.warn(`Failed to parse JSON-LD script #${index + 1}:`, err);
          result.jsonLd.push({
            __error: "Failed to parse JSON-LD",
            __errorMessage: err instanceof Error ? err.message : String(err),
            __rawContent: content.substring(0, 150) + (content.length > 150 ? "..." : ""),
          });
        }
      });
    } catch (jsonLdError) {
      logger.error("Error extracting JSON-LD data:", jsonLdError);
    }

    try {
      const items = queryAll(doc, "[itemscope]");
      if (items.length > LIMITS.maxMicrodataItems) {
        cut.note(`microdata items cut to ${LIMITS.maxMicrodataItems} of ${items.length}`);
      }
      items.slice(0, LIMITS.maxMicrodataItems).forEach((element, index) => {
        try {
          const props: Record<string, string> = {};
          const propElements = queryAll(element, "[itemprop]");
          if (propElements.length > LIMITS.maxPropsPerItem) {
            cut.note(`microdata properties cut to ${LIMITS.maxPropsPerItem} per item`);
          }
          for (const propElement of propElements.slice(0, LIMITS.maxPropsPerItem)) {
            const propName = propElement.getAttribute("itemprop");
            if (!propName || UNSAFE_KEYS.has(propName)) continue;
            const value = propValue(propElement);
            if (value) props[clipKey(propName, cut, "itemprop")] = clip(value, cut, "microdata");
          }
          result.microdata.push({
            type: element.getAttribute("itemtype") || "Unknown",
            properties: props,
          });
        } catch (itemError) {
          logger.warn(`Error processing microdata item #${index + 1}:`, itemError);
          result.microdata.push({
            type: "Error",
            properties: {
              __error: `Failed to process microdata item: ${itemError instanceof Error ? itemError.message : String(itemError)}`,
            },
          });
        }
      });
    } catch (microdataError) {
      logger.error("Error extracting microdata:", microdataError);
    }

    return result.jsonLd.length > 0 || result.microdata.length > 0 ? result : undefined;
  } catch (error) {
    logger.error("Error extracting structured data:", error);
    return {
      jsonLd: [
        {
          __error: "Failed to extract structured data",
          __errorMessage: error instanceof Error ? error.message : String(error),
          __timestamp: new Date().toISOString(),
        },
      ],
      microdata: [],
    };
  }
}
