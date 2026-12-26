/**
 * Reads the options a site sets on the meta-scan script tag. The tag is the
 * script that is running, read through the safe reader, never a page lookup.
 */
import type { Corner } from "../types";
import { parseCorner, parseTheme, type Theme } from "../state/validate";
import { getBaseURI, queryAll } from "./safe-dom";

export interface ScriptOptions {
  /** True when a script tag was found at all. */
  found: boolean;
  autoEnable: boolean;
  autoUpdate: boolean;
  enableTapFeature: boolean;
  position?: Corner;
  theme?: Theme;
}

const OWN_FILE = /(?:\/auto(?:\.global)?\.js|\/meta-scan)/;

function pathOf(src: string, base: string): string {
  try {
    return new URL(src, base).pathname;
  } catch {
    return "";
  }
}

/**
 * Scripts whose URL path ends in auto.global.js or auto.js, or contains
 * /meta-scan. Used only when the running script cannot be read for certain.
 */
export function findFallbackScripts(doc: Document): HTMLScriptElement[] {
  const base = getBaseURI(doc);
  return queryAll(doc, "script[src]").filter((script) =>
    OWN_FILE.test(pathOf(script.getAttribute("src") ?? "", base))
  ) as HTMLScriptElement[];
}

/**
 * Options when the running script is unknown (a module, a loader, a clobbered
 * currentScript). The page may have supplied the tags, so only the fail-safe
 * direction is taken: any own-looking tag that says data-auto-enable="false"
 * keeps the panel off. Every other option stays at its default.
 */
export function readFallbackOptions(doc: Document): ScriptOptions {
  const tags = findFallbackScripts(doc);
  const off = tags.some((tag) => tag.getAttribute("data-auto-enable") === "false");
  return {
    found: tags.length > 0,
    autoEnable: !off,
    autoUpdate: true,
    enableTapFeature: false,
  };
}

export function readScriptOptions(script: HTMLElement | null): ScriptOptions {
  if (!script) {
    return { found: false, autoEnable: true, autoUpdate: true, enableTapFeature: false };
  }
  const data = script.dataset ?? {};
  return {
    found: true,
    autoEnable: data.autoEnable !== "false",
    autoUpdate: data.autoUpdate !== "false",
    enableTapFeature: data.enableTapFeature === "true",
    position: parseCorner(data.position),
    theme: parseTheme(data.theme),
  };
}
