/**
 * Where the panel's saved state lives. The default is localStorage. An
 * extension passes its own (for example one backed by chrome.storage.local),
 * because a content script's localStorage is the page's own.
 */
export interface StoragePort {
  load(): string | null;
  save(value: string): void;
}

export const STORAGE_KEY = "meta-scan-ui-state";

export const localStoragePort: StoragePort = {
  load() {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(STORAGE_KEY);
  },
  save(value) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, value);
  },
};
