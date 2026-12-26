const VERSION_PATTERN = /^\d+\.\d+\.\d+(-[\w.]+)?$/;

/** The build-time version, or 0.0.0 when it is missing or has a bad shape. */
export function resolveVersion(raw: unknown): string {
  return typeof raw === "string" && VERSION_PATTERN.test(raw) ? raw : "0.0.0";
}

export const version = resolveVersion(
  typeof __META_SCAN_VERSION__ === "undefined" ? undefined : __META_SCAN_VERSION__
);

const RELEASES = "https://github.com/rjvim/meta-scan/releases";

/** Link to this version's release page, or the release list for a bad version. */
export function releaseUrl(value: string): string {
  return VERSION_PATTERN.test(value) ? `${RELEASES}/tag/v${value}` : RELEASES;
}
