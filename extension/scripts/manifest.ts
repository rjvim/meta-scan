import fs from "node:fs";
import path from "node:path";

export interface Manifest {
  manifest_version: number;
  name: string;
  version: string;
  permissions: string[];
  [key: string]: unknown;
}

/** The source manifest with the version of package.json. */
export function buildManifest(root: string): Manifest {
  const read = (file: string) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
  const manifest = read("extension/manifest.json") as Manifest;
  manifest.version = (read("package.json") as { version: string }).version;
  return manifest;
}
