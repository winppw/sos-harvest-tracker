export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export interface GameDate {
  season: Season;
  day: number; // 1..daysPerSeason
}

export interface Seed {
  id: string;
  name: string;
  growDays: number; // >=1
  regrowDays?: number; // >=1 if present
  seasons?: Season[]; // optional allowed seasons
}

export interface PlotGrid {
  id: string;
  name: string;
  rows: number;
  cols: number;
}

export interface Planting {
  id: string;
  gridId: string;
  row: number; // 0-based
  col: number; // 0-based
  seedId: string;
  plantedOn: GameDate;
  lastHarvestOn?: GameDate;
  notes?: string;
}

export interface PersistedState {
  gameDate: GameDate;
  seeds: Seed[];
  grids: PlotGrid[];
  plantings: Planting[];
  settings?: {
    daysPerSeason?: number;
  };
}

export type EmptyStatus = { kind: 'Empty' };
export type GrowingStatus = { kind: 'Growing'; etaDays: number };
export type HarvestableStatus = { kind: 'Harvestable' };
export type RegrowingStatus = { kind: 'Regrowing'; etaDays: number };

export type CellStatus = EmptyStatus | GrowingStatus | HarvestableStatus | RegrowingStatus;

export function gridCapacity(grid: PlotGrid): number {
  return grid.rows * grid.cols;
}

