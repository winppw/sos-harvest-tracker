import { addDays, diffDaysCyclic } from './date';
import type { CellStatus, GameDate, Planting, Seed } from './types';

export function computeCellStatus(
  now: GameDate,
  daysPerSeason: number,
  seed: Seed | undefined,
  planting: Planting | undefined
): CellStatus {
  if (!seed || !planting) return { kind: 'Empty' };

  const sincePlant = diffDaysCyclic(now, planting.plantedOn, daysPerSeason);

  if (sincePlant < seed.growDays) {
    return { kind: 'Growing', etaDays: seed.growDays - sincePlant };
  }

  if (!seed.regrowDays || seed.regrowDays <= 0) {
    return { kind: 'Harvestable' };
  }

  // Never harvested yet: initial mature day is Harvestable
  if (!planting.lastHarvestOn) {
    return { kind: 'Harvestable' };
  }

  const sinceLast = diffDaysCyclic(now, planting.lastHarvestOn, daysPerSeason);
  const r = seed.regrowDays;
  if (sinceLast > 0 && sinceLast % r === 0) {
    return { kind: 'Harvestable' };
  }

  const mod = sinceLast % r;
  const eta = mod === 0 ? r : r - mod;
  return { kind: 'Regrowing', etaDays: eta };
}

