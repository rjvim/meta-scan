/** Run the handler only for events from a real user action. */
export function onTrusted<E extends Event>(
  handler: (event: E) => void
): (event: E) => void {
  return (event) => {
    if (event.isTrusted) handler(event);
  };
}

/** True when the event started inside the element, shadow DOM included. */
export function startedInside(event: Event, element: Element | null): boolean {
  return element !== null && event.composedPath().includes(element);
}
