import { Injectable, signal } from '@angular/core';
import type { Seed } from '../types';
import { STORAGE_KEYS, StorageService } from '../storage';

@Injectable({ providedIn: 'root' })
export class SeedService {
  private storage = new StorageService();
  seeds = signal<Seed[]>([]);

  async hydrate(): Promise<void> {
    const saved = await this.storage.getJSON<Seed[]>(STORAGE_KEYS.seeds);
    this.seeds.set(Array.isArray(saved) ? saved : []);
  }

  list(): Seed[] {
    return [...this.seeds()].sort((a, b) => a.name.localeCompare(b.name));
  }

  getById(id: string): Seed | undefined {
    return this.seeds().find((s) => s.id === id);
  }

  async add(seed: Omit<Seed, 'id'>): Promise<Seed> {
    validateSeed(seed);
    const id = cryptoRandomId();
    const s: Seed = { id, ...seed } as Seed;
    this.seeds.set([...this.seeds(), s]);
    await this.persist();
    return s;
  }

  async remove(id: string): Promise<boolean> {
    const before = this.seeds();
    const next = before.filter((s) => s.id !== id);
    const changed = next.length !== before.length;
    if (changed) {
      this.seeds.set(next);
      await this.persist();
    }
    return changed;
  }

  private async persist(): Promise<void> {
    await this.storage.setJSON(STORAGE_KEYS.seeds, this.seeds());
  }
}

function validateSeed(s: Omit<Seed, 'id'> | Seed): void {
  if (!s.name || !s.name.trim()) throw new Error('Seed name required');
  if (!Number.isInteger(s.growDays) || s.growDays < 1) throw new Error('growDays must be >= 1');
  if (s.regrowDays != null && (!Number.isInteger(s.regrowDays) || s.regrowDays < 1))
    throw new Error('regrowDays must be >= 1 when provided');
}

function cryptoRandomId(): string {
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const buf = new Uint8Array(12);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

