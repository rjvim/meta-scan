declare const __META_SCAN_VERSION__: string | undefined;

// The build writes the version in from package.json. Nothing on the page can
// change it. The check keeps a bad value out of the release link.
const SEMVER = /^\d+\.\d+\.\d+(-[\w.]+)?$/;
const raw = typeof __META_SCAN_VERSION__ === "string" ? __META_SCAN_VERSION__ : "";

export const VERSION: string = SEMVER.test(raw) ? raw : "0.0.0";
