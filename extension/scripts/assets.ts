/**
 * Writes manifest.json and the icons into dist-extension/ (after tsdown wrote
 * the two scripts).
 */
import fs from "node:fs";
import path from "node:path";
import { ICON_SIZES, drawIcon } from "./icons.ts";
import { buildManifest } from "./manifest.ts";

const root = path.resolve(import.meta.dirname, "../..");
const out = path.join(root, "dist-extension");

fs.mkdirSync(path.join(out, "icons"), { recursive: true });
fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(buildManifest(root), null, 2) + "\n");
for (const size of ICON_SIZES) {
  fs.writeFileSync(path.join(out, "icons", `icon-${size}.png`), drawIcon(size));
}
