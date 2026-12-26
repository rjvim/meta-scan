/**
 * Reads the options a site sets on the meta-scan script tag. The tag is the
 * script that is running (document.currentScript), never a page lookup.
 */
import type { Corner } from "../types";
import { parseCorner, parseTheme, type Theme } from "../state/validate";
import { queryAll } from "./safe-dom";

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
 * Old lookup, kept so that sites which load the script in a way that has no
 * currentScript keep working. It only accepts a script whose URL path ends in
 * auto.global.js or auto.js, or contains /meta-scan.
 */
export function findFallbackScript(doc: Document): HTMLScriptElement | null {
  for (const script of queryAll(doc, "script[src]")) {
    const path = pathOf(script.getAttribute("src") ?? "", doc.baseURI);
    if (OWN_FILE.test(path)) return script as HTMLScriptElement;
  }
  return null;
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
