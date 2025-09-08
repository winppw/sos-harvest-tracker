import { Injectable, signal } from '@angular/core';
import type { PlotGrid } from '../types';
import { STORAGE_KEYS, StorageService } from '../storage';

@Injectable({ providedIn: 'root' })
export class GridService {
  private storage = new StorageService();
  grids = signal<PlotGrid[]>([]);
  selectedGridId = signal<string | null>(null);

  async hydrate(): Promise<void> {
    const saved = await this.storage.getJSON<PlotGrid[]>(STORAGE_KEYS.grids);
    const list = Array.isArray(saved) ? saved : [];
    if (list.length === 0) {
      list.push({ id: 'grid-a', name: 'Garden A', rows: 6, cols: 9 });
      list.push({ id: 'grid-b', name: 'Garden B', rows: 6, cols: 9 });
      list.push({ id: 'grid-c', name: 'Garden B', rows: 6, cols: 9 });
    }
    this.grids.set(list);
    if (!this.selectedGridId()) this.selectedGridId.set(list[0].id);
    await this.persist();
  }

  list(): PlotGrid[] {
    return [...this.grids()];
  }
  getById(id: string): PlotGrid | undefined {
    return this.grids().find((g) => g.id === id);
  }
  current(): PlotGrid | undefined {
    const id = this.selectedGridId();
    return id ? this.getById(id) : undefined;
  }

  async select(id: string): Promise<void> {
    this.selectedGridId.set(id);
  }

  private async persist(): Promise<void> {
    await this.storage.setJSON(STORAGE_KEYS.grids, this.grids());
  }
}
