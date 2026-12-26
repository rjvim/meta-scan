// src/state/index.ts
import type { MetaScanUIState } from "../types";
import { logger } from "../utils/logger";
import { parseStoredState } from "./validate";
import { localStoragePort, type StoragePort } from "./storage";

// Default state
const defaultState: MetaScanUIState = {
  position: "bottom-right",
  isOpen: false,
  theme: "auto",
  extractedAt: new Date().toISOString(),
};

// State management
class StateManager {
  private state: MetaScanUIState;
  private listeners: ((state: MetaScanUIState) => void)[] = [];
  private storage: StoragePort = localStoragePort;

  constructor() {
    this.state = this.loadState() || { ...defaultState };
  }

  private loadState(): MetaScanUIState | null {
    try {
      const stored = this.storage.load();
      return stored ? parseStoredState(stored, defaultState) : null;
    } catch (err) {
      logger.error("Failed to load state:", err);
      return null;
    }
  }

  private saveState(): void {
    try {
      this.storage.save(JSON.stringify(this.state));
    } catch (err) {
      logger.error("Failed to save state:", err);
    }
  }

  /** Switches to another storage and reads the saved state from it. */
  setStorage(port: StoragePort): void {
    this.storage = port;
    this.state = this.loadState() || { ...defaultState };
    this.notifyListeners();
  }

  getState(): MetaScanUIState {
    return { ...this.state };
  }

  updateState(updates: Partial<MetaScanUIState>): void {
    this.state = { ...this.state, ...updates };
    this.saveState();
    this.notifyListeners();
  }

  setEnableDisable(enabled: boolean): void {
    this.updateState({ lastEnableDisable: enabled });
  }

  getEnableDisable(): boolean {
    return this.state.lastEnableDisable ?? true;
  }

  subscribe(listener: (state: MetaScanUIState) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.getState()));
  }
}

export const stateManager = new StateManager();
