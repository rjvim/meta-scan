const VERSION_PATTERN = /^\d+\.\d+\.\d+(-[\w.]+)?$/;

/** The build-time version, or 0.0.0 when it is missing or has a bad shape. */
export function resolveVersion(raw: unknown): string {
  return typeof raw === "string" && VERSION_PATTERN.test(raw) ? raw : "0.0.0";
}

export const version = resolveVersion(
  typeof __META_SCAN_VERSION__ === "undefined" ? undefined : __META_SCAN_VERSION__
);

const PACKAGE_PAGE = "https://www.npmjs.com/package/meta-scan";

/** Link to this version's npm page, or the package page for a bad version. */
export function releaseUrl(value: string): string {
  return VERSION_PATTERN.test(value) ? `${PACKAGE_PAGE}/v/${value}` : PACKAGE_PAGE;
}
