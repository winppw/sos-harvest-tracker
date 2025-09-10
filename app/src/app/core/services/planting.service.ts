import { Injectable, signal } from '@angular/core';
import type { GameDate, Planting, PlotGrid, Seed } from '../types';
import { STORAGE_KEYS, StorageService } from '../storage';
import { computeCellStatus } from '../status';

@Injectable({ providedIn: 'root' })
export class PlantingService {
  private storage = new StorageService();
  plantings = signal<Planting[]>([]);

  async hydrate(): Promise<void> {
    const saved = await this.storage.getJSON<Planting[]>(STORAGE_KEYS.plantings);
    this.plantings.set(Array.isArray(saved) ? saved : []);
  }

  list(): Planting[] { return [...this.plantings()]; }

  getAtCell(gridId: string, row: number, col: number): Planting | undefined {
    return this.plantings().find(p => p.gridId === gridId && p.row === row && p.col === col);
  }

  async uprootAtCell(gridId: string, row: number, col: number): Promise<boolean> {
    const before = this.plantings();
    const next = before.filter(p => !(p.gridId === gridId && p.row === row && p.col === col));
    const changed = next.length !== before.length;
    if (changed) { this.plantings.set(next); await this.persist(); }
    return changed;
  }

  async plant(params: { gridId: string; row: number; col: number; seedId: string; plantedOn: GameDate; }): Promise<Planting> {
    const existing = this.getAtCell(params.gridId, params.row, params.col);
    if (existing) throw new Error('Cell already has a planting');
    const p: Planting = { id: makeId(), ...params };
    this.plantings.set([...this.plantings(), p]);
    await this.persist();
    return p;
  }

  async harvest(plantingId: string, now: GameDate): Promise<Planting | undefined> {
    const list = this.plantings();
    const i = list.findIndex(p => p.id === plantingId);
    if (i < 0) return undefined;
    const next = { ...list[i], lastHarvestOn: now } as Planting;
    const updated = [...list]; updated[i] = next;
    this.plantings.set(updated);
    await this.persist();
    return next;
  }

  async persist(): Promise<void> { await this.storage.setJSON(STORAGE_KEYS.plantings, this.plantings()); }

  statusAt(params: { grid: PlotGrid; row: number; col: number; now: GameDate; daysPerSeason: number; seedById: (id: string) => Seed | undefined; }) {
    const planting = this.getAtCell(params.grid.id, params.row, params.col);
    const seed = planting ? params.seedById(planting.seedId) : undefined;
    return computeCellStatus(params.now, params.daysPerSeason, seed, planting);
  }

  summaryForGrid(grid: PlotGrid, params: { now: GameDate; daysPerSeason: number; seedById: (id: string) => Seed | undefined; }) {
    let empty = 0, growing = 0, harvestable = 0, regrowing = 0;
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.cols; c++) {
        const planting = this.getAtCell(grid.id, r, c);
        const seed = planting ? params.seedById(planting.seedId) : undefined;
        const st = computeCellStatus(params.now, params.daysPerSeason, seed, planting);
        switch (st.kind) {
          case 'Empty': empty++; break;
          case 'Growing': growing++; break;
          case 'Harvestable': harvestable++; break;
          case 'Regrowing': regrowing++; break;
        }
      }
    }
    return { empty, growing, harvestable, regrowing };
  }

  async removeAllForGrid(gridId: string): Promise<number> {
    const before = this.plantings();
    const next = before.filter(p => p.gridId !== gridId);
    const removed = before.length - next.length;
    if (removed > 0) {
      this.plantings.set(next);
      await this.persist();
    }
    return removed;
  }

  async pruneOutsideBounds(gridId: string, rows: number, cols: number): Promise<number> {
    const before = this.plantings();
    const next = before.filter(p => !(p.gridId === gridId && (p.row >= rows || p.col >= cols)));
    const removed = before.length - next.length;
    if (removed > 0) {
      this.plantings.set(next);
      await this.persist();
    }
    return removed;
  }
}

function makeId(): string { return Math.random().toString(36).slice(2) + Date.now().toString(36); }
