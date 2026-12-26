/**
 * The rules for what metadata a page should have, as data.
 */
import type { MetadataCategory } from "../types";

export type Importance = "critical" | "medium" | "low";

export interface MetadataRule {
  key: string;
  importance: Importance;
  description: string;
}

export type MetadataSchema = Record<MetadataCategory, readonly MetadataRule[]>;

export const METADATA_CATEGORIES: readonly MetadataCategory[] = [
  "general",
  "opengraph",
  "twitter",
  "technical",
];

export const METADATA_SCHEMA: MetadataSchema = {
  general: [
    { key: "title", importance: "critical", description: "Page title" },
    { key: "meta:description", importance: "critical", description: "Page description" },
    { key: "meta:keywords", importance: "medium", description: "Page keywords" },
    { key: "link:favicon", importance: "low", description: "Favicon" },
  ],
  opengraph: [
    { key: "og:title", importance: "critical", description: "OG title" },
    { key: "og:description", importance: "critical", description: "OG description" },
    { key: "og:image", importance: "critical", description: "OG image" },
    { key: "og:url", importance: "medium", description: "OG URL" },
    { key: "og:type", importance: "medium", description: "OG type" },
    { key: "og:site_name", importance: "low", description: "OG site name" },
  ],
  twitter: [
    { key: "twitter:title", importance: "medium", description: "Twitter title" },
    { key: "twitter:description", importance: "medium", description: "Twitter description" },
    { key: "twitter:image", importance: "medium", description: "Twitter image" },
    { key: "twitter:card", importance: "medium", description: "Twitter card type" },
    { key: "twitter:site", importance: "low", description: "Twitter site account" },
    { key: "twitter:creator", importance: "low", description: "Twitter content creator" },
  ],
  technical: [
    { key: "meta:viewport", importance: "critical", description: "Viewport settings" },
    { key: "link:canonical", importance: "medium", description: "Canonical URL" },
    { key: "meta:robots", importance: "medium", description: "Robots directives" },
    { key: "html:lang", importance: "medium", description: "Page language" },
  ],
};

/** Limits on untrusted page content. */
export const LIMITS = {
  maxJsonLdBlocks: 50,
  maxJsonLdChars: 1_000_000,
  maxJsonDepth: 20,
  maxMicrodataItems: 200,
  maxPropsPerItem: 200,
  maxValueLength: 5_000,
  maxFavicons: 20,
  maxKeyLength: 200,
} as const;

/** Keys that page content must never set on an object. */
export const UNSAFE_KEYS: ReadonlySet<string> = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);
