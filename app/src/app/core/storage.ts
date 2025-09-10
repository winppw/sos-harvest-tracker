import { Preferences } from '@capacitor/preferences';

type JsonValue = any;

const MEM_STORE: Map<string, string> = new Map();

function hasLocalStorage(): boolean {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

export const STORAGE_KEYS = {
  gameDate: 'seed-tracker-state:gameDate',
  seeds: 'seed-tracker-state:seeds',
  grids: 'seed-tracker-state:grids',
  plantings: 'seed-tracker-state:plantings',
  settings: 'seed-tracker-state:settings'
} as const;

export class StorageService {
  async getJSON<T = JsonValue>(key: string): Promise<T | undefined> {
    // Try Capacitor Preferences first
    try {
      const { value } = await Preferences.get({ key });
      if (value == null) return undefined;
      return JSON.parse(value) as T;
    } catch {
      // Fallbacks
      const raw = hasLocalStorage() ? window.localStorage.getItem(key) : MEM_STORE.get(key);
      if (raw == null) return undefined;
      try { return JSON.parse(raw) as T; } catch { return undefined; }
    }
  }

  async setJSON(key: string, value: JsonValue): Promise<void> {
    const raw = JSON.stringify(value);
    try {
      await this.#writeWithRetry(key, raw);
    } catch {
      // ignore as per NFR (retry once inside writeWithRetry)
    }
  }

  async remove(key: string): Promise<void> {
    try {
      await Preferences.remove({ key });
    } catch {
      if (hasLocalStorage()) window.localStorage.removeItem(key);
      else MEM_STORE.delete(key);
    }
  }

  async clearAll(): Promise<void> {
    const keys = Object.values(STORAGE_KEYS);
    for (const key of keys) {
      await this.remove(key);
    }
  }

  async #writeWithRetry(key: string, raw: string): Promise<void> {
    const write = async () => {
      try {
        await Preferences.set({ key, value: raw });
      } catch {
        if (hasLocalStorage()) window.localStorage.setItem(key, raw);
        else MEM_STORE.set(key, raw);
      }
    };
    try {
      await write();
    } catch {
      await new Promise((r) => setTimeout(r, 10));
      await write();
    }
  }
}
