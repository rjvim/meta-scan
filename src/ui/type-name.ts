/** Last part of a type address: http://schema.org/Person gives Person. */
export function getTypeFromUrl(type: unknown): string {
  const first = Array.isArray(type) ? type[0] : type;
  if (typeof first !== "string" || !first) return "Unknown";
  const parts = first.split(/[/#:]/);
  return parts[parts.length - 1] || "Unknown";
}

/** Clean type name for a JSON-LD item of any shape. */
export function getJsonLdType(item: unknown): string {
  if (!item || typeof item !== "object") return "Unknown";
  const record = item as Record<string, unknown>;
  if (record["@type"]) return getTypeFromUrl(record["@type"]);
  const graph = record["@graph"];
  if (Array.isArray(graph)) {
    const first = graph[0];
    if (first && typeof first === "object" && (first as Record<string, unknown>)["@type"]) {
      return `Graph (${getTypeFromUrl((first as Record<string, unknown>)["@type"])})`;
    }
  }
  return "Generic";
}
