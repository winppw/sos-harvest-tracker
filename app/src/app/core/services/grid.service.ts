import { Injectable, signal, inject } from '@angular/core';
import type { PlotGrid } from '../types';
import { STORAGE_KEYS, StorageService } from '../storage';
import { PlantingService } from './planting.service';

@Injectable({ providedIn: 'root' })
export class GridService {
  private storage = new StorageService();
  private plantingSvc = inject(PlantingService);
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

  listSorted(): PlotGrid[] {
    return [...this.grids()].sort((a, b) => a.name.localeCompare(b.name));
  }

  async add(grid: Omit<PlotGrid, 'id'>): Promise<PlotGrid> {
    validateGrid(grid);
    const g: PlotGrid = { id: randomId(), ...grid } as PlotGrid;
    this.grids.set([...this.grids(), g]);
    await this.persist();
    // if nothing selected, select the first grid
    if (!this.selectedGridId()) this.selectedGridId.set(g.id);
    return g;
  }

  async update(id: string, changes: Partial<Omit<PlotGrid, 'id'>>): Promise<PlotGrid | undefined> {
    const list = this.grids();
    const i = list.findIndex(g => g.id === id);
    if (i < 0) return undefined;
    const next: PlotGrid = { ...list[i], ...changes } as PlotGrid;
    validateGrid(next);
    const updated = [...list];
    updated[i] = next;
    this.grids.set(updated);
    await this.persist();
    // prune plantings if grid shrank
    await this.plantingSvc.pruneOutsideBounds(id, next.rows, next.cols);
    return next;
  }

  async remove(id: string): Promise<boolean> {
    const before = this.grids();
    const next = before.filter(g => g.id !== id);
    const changed = next.length !== before.length;
    if (!changed) return false;
    this.grids.set(next);
    await this.persist();
    // remove plantings under this grid
    await this.plantingSvc.removeAllForGrid(id);
    // fix selection
    if (this.selectedGridId() === id) {
      this.selectedGridId.set(next.length ? next[0].id : null);
    }
    return true;
  }
}

function validateGrid(g: Omit<PlotGrid, 'id'> | PlotGrid): void {
  if (!g.name || !g.name.trim()) throw new Error('Grid name required');
  if (!Number.isInteger(g.rows) || g.rows < 1) throw new Error('rows must be >= 1');
  if (!Number.isInteger(g.cols) || g.cols < 1) throw new Error('cols must be >= 1');
}

function randomId(): string {
  if (typeof crypto !== 'undefined' && 'getRandomValues' in crypto) {
    const buf = new Uint8Array(12);
    crypto.getRandomValues(buf);
    return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
