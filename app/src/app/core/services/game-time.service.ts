import { Injectable, signal } from '@angular/core';
import { addDays, formatGameDate, SEASONS } from '../date';
import type { GameDate } from '../types';
import { STORAGE_KEYS, StorageService } from '../storage';

@Injectable({ providedIn: 'root' })
export class GameTimeService {
  private storage = new StorageService();
  gameDate = signal<GameDate>({ season: 'Spring', day: 1 });
  daysPerSeason = signal<number>(31);

  async hydrate(): Promise<void> {
    const savedDate = await this.storage.getJSON<GameDate>(STORAGE_KEYS.gameDate);
    const settings = await this.storage.getJSON<{ daysPerSeason?: number }>(STORAGE_KEYS.settings);
    if (settings?.daysPerSeason && settings.daysPerSeason > 0) {
      this.daysPerSeason.set(settings.daysPerSeason);
    }
    if (savedDate) {
      this.gameDate.set(this.normalizeDate(savedDate));
    }
  }

  private normalizeDate(d: GameDate): GameDate {
    const max = this.daysPerSeason();
    let day = d.day;
    if (day < 1) day = 1;
    if (day > max) day = max;
    const season = (SEASONS as string[]).includes(d.season) ? d.season : 'Spring';
    return { season: season as GameDate['season'], day };
  }

  async setDaysPerSeason(n: number): Promise<void> {
    if (!Number.isInteger(n) || n < 1) return;
    this.daysPerSeason.set(n);
    await this.storage.setJSON(STORAGE_KEYS.settings, { daysPerSeason: n });
    this.gameDate.set(this.normalizeDate(this.gameDate()));
    await this.storage.setJSON(STORAGE_KEYS.gameDate, this.gameDate());
  }

  async setGameDate(d: GameDate): Promise<void> {
    this.gameDate.set(this.normalizeDate(d));
    await this.storage.setJSON(STORAGE_KEYS.gameDate, this.gameDate());
  }

  async nextDay(): Promise<void> {
    const next = addDays(this.gameDate(), 1, this.daysPerSeason());
    await this.setGameDate(next);
  }

  async prevDay(): Promise<void> {
    const prev = addDays(this.gameDate(), -1, this.daysPerSeason());
    await this.setGameDate(prev);
  }

  format(): string {
    return formatGameDate(this.gameDate());
  }
}

