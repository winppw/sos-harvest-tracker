import type { GameDate, Season } from './types';

export const SEASONS: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter'];
const seasonIndex = new Map<Season, number>(SEASONS.map((s, i) => [s, i]));

export function toIndex(date: GameDate, daysPerSeason: number): number {
  const si = seasonIndex.get(date.season)!;
  return si * daysPerSeason + (clampDay(date.day, daysPerSeason) - 1);
}

export function fromIndex(index: number, daysPerSeason: number): GameDate {
  const perYear = daysPerSeason * SEASONS.length;
  let idx = ((index % perYear) + perYear) % perYear; // wrap
  const si = Math.floor(idx / daysPerSeason);
  const day = (idx % daysPerSeason) + 1;
  return { season: SEASONS[si], day };
}

export function clampDay(day: number, daysPerSeason: number): number {
  if (day < 1) return 1;
  if (day > daysPerSeason) return daysPerSeason;
  return day;
}

export function addDays(date: GameDate, delta: number, daysPerSeason: number): GameDate {
  const idx = toIndex(date, daysPerSeason);
  return fromIndex(idx + delta, daysPerSeason);
}

// Cyclic forward difference in range [0, perYear-1]
export function diffDaysCyclic(a: GameDate, b: GameDate, daysPerSeason: number): number {
  const perYear = daysPerSeason * SEASONS.length;
  const ia = toIndex(a, daysPerSeason);
  const ib = toIndex(b, daysPerSeason);
  return ((ia - ib) % perYear + perYear) % perYear;
}

export function formatGameDate(d: GameDate): string {
  return `${d.season} ${String(d.day).padStart(2, '0')}`;
}

