/**
 * Reads from a Document through its prototype chain, never through the
 * document object itself. A page can put <img name="querySelector"> or
 * <form name="body"> in the markup and the browser then makes those names
 * properties of the document. Looking up on the prototype ignores them.
 * It uses the prototype of the document it is given, so it also works for a
 * server document whose classes are not the browser's Document.
 */

function find(target: object, name: string): PropertyDescriptor | undefined {
  let proto: object | null = Object.getPrototypeOf(target);
  while (proto) {
    const desc = Object.getOwnPropertyDescriptor(proto, name);
    if (desc) return desc;
    proto = Object.getPrototypeOf(proto);
  }
  return undefined;
}

/** Reads a property such as body, head, title or documentElement. */
export function readProp<T>(target: object, name: string): T | undefined {
  const desc = find(target, name);
  if (!desc) return (target as Record<string, T>)[name];
  return desc.get ? (desc.get.call(target) as T) : (desc.value as T);
}

/** Calls a method such as querySelector or createElement. */
export function callMethod<T>(target: object, name: string, ...args: unknown[]): T {
  const desc = find(target, name);
  const fn = desc?.value ?? (target as Record<string, unknown>)[name];
  return (fn as (...a: unknown[]) => T).apply(target, args);
}

export function queryOne(doc: ParentNode, selector: string): Element | null {
  return callMethod<Element | null>(doc, "querySelector", selector);
}

export function queryAll(doc: ParentNode, selector: string): Element[] {
  return Array.from(callMethod<ArrayLike<Element>>(doc, "querySelectorAll", selector));
}

export function createElement(doc: Document, tag: string): HTMLElement {
  return callMethod<HTMLElement>(doc, "createElement", tag);
}

export function getBody(doc: Document): HTMLElement | null {
  return readProp<HTMLElement | null>(doc, "body") ?? null;
}

export function getHead(doc: Document): HTMLHeadElement | null {
  return readProp<HTMLHeadElement | null>(doc, "head") ?? null;
}

export function getTitle(doc: Document): string {
  const title = readProp<unknown>(doc, "title");
  return typeof title === "string" ? title : "";
}

export function getDocumentElement(doc: Document): HTMLElement | null {
  return readProp<HTMLElement | null>(doc, "documentElement") ?? null;
}

export function getCharset(doc: Document): string | undefined {
  const value = readProp<unknown>(doc, "characterSet");
  return typeof value === "string" ? value : undefined;
}

/**
 * The script that is running now. A page element named "currentScript"
 * (<img name="currentScript">) replaces the property on the document object,
 * so it is read from the prototype and accepted only when it is a real script.
 */
export function getCurrentScript(doc: Document): HTMLScriptElement | null {
  const el = readProp<unknown>(doc, "currentScript");
  if (!el || typeof el !== "object") return null;
  const tag = (el as { tagName?: unknown }).tagName;
  return typeof tag === "string" && tag.toUpperCase() === "SCRIPT"
    ? (el as HTMLScriptElement)
    : null;
}

export function getReadyState(doc: Document): string {
  const value = readProp<unknown>(doc, "readyState");
  return typeof value === "string" ? value : "complete";
}

export function getBaseURI(doc: Document): string {
  const value = readProp<unknown>(doc, "baseURI");
  return typeof value === "string" ? value : "";
}

export function getVisibilityState(doc: Document): string {
  const value = readProp<unknown>(doc, "visibilityState");
  return typeof value === "string" ? value : "visible";
}

export function addDocListener(
  doc: Document,
  type: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  listener: (event: any) => void
): void {
  callMethod<void>(doc, "addEventListener", type, listener);
}

export function removeDocListener(
  doc: Document,
  type: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  listener: (event: any) => void
): void {
  callMethod<void>(doc, "removeEventListener", type, listener);
}
