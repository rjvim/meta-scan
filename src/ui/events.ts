/** Run the handler only for events from a real user action. */
export function onTrusted<E extends Event>(
  handler: (event: E) => void
): (event: E) => void {
  return (event) => {
    if (event.isTrusted) handler(event);
  };
}
