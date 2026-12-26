/**
 * The panel's saved state on chrome.storage.local, as a StoragePort.
 * The port is synchronous, so the value is read once before the first
 * render and every save goes to the cache and to chrome.storage.local.
 */
import { STORAGE_KEY, type StoragePort } from "~/state/storage";

type Area = Pick<chrome.storage.StorageArea, "get" | "set">;

export async function createChromeStoragePort(
  area: Area = chrome.storage.local
): Promise<StoragePort> {
  let cached: string | null = null;
  try {
    const items = await area.get(STORAGE_KEY);
    const value: unknown = items[STORAGE_KEY];
    // The state manager checks the content; only text is accepted here.
    if (typeof value === "string") cached = value;
  } catch {
    cached = null;
  }

  return {
    load: () => cached,
    save(value) {
      cached = value;
      void Promise.resolve(area.set({ [STORAGE_KEY]: value })).catch(() => {});
    },
  };
}
