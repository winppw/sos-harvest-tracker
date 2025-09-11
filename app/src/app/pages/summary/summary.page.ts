import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GridService } from '../../core/services/grid.service';
import { SeedService } from '../../core/services/seed.service';
import { PlantingService } from '../../core/services/planting.service';
import { GameTimeService } from '../../core/services/game-time.service';
import { gridCapacity } from '../../core/types';
import { FooterNavComponent } from '../../components/footer-nav/footer-nav.component';

@Component({
  standalone: true,
  selector: 'app-summary',
  imports: [CommonModule, FooterNavComponent],
  template: `
      <header>
        <div class="app-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
          <div class="app-toolbar__title">Summary</div>
        </div>
      </header>
      <main *ngIf="gridSvc.current() as g" class="p-3 bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <ul class="divide-y divide-[var(--ion-color-medium)] rounded-lg overflow-hidden border border-[var(--ion-color-medium)]">
          <li class="flex items-center justify-between p-3">
            <span class="font-medium">Grid</span>
            <span>{{ g.name }} ({{g.rows}}×{{g.cols}})</span>
          </li>
          <li class="flex items-center justify-between p-3"><span class="font-medium">Empty</span><span>{{ summary().empty }}</span></li>
          <li class="flex items-center justify-between p-3"><span class="font-medium">Growing</span><span>{{ summary().growing }}</span></li>
          <li class="flex items-center justify-between p-3"><span class="font-medium">Harvestable</span><span>{{ summary().harvestable }}</span></li>
          <li class="flex items-center justify-between p-3"><span class="font-medium">Regrowing</span><span>{{ summary().regrowing }}</span></li>
          <li class="flex items-center justify-between p-3"><span class="font-medium">Capacity</span><span>{{ capacity() }}</span></li>
        </ul>
      </main>
      <footer>
        <div class="app-toolbar app-toolbar--footer">
          <app-footer-nav />
        </div>
      </footer>
  `
})
export class SummaryPage {
  gridSvc = inject(GridService);
  plantSvc = inject(PlantingService);
  seeds = inject(SeedService);
  time = inject(GameTimeService);

  summary = computed(() => {
    const g = this.gridSvc.current();
    if (!g) return { empty: 0, growing: 0, harvestable: 0, regrowing: 0 };
    return this.plantSvc.summaryForGrid(g, { now: this.time.gameDate(), daysPerSeason: this.time.daysPerSeason(), seedById: (id) => this.seeds.getById(id)! });
  });

  capacity = computed(() => {
    const g = this.gridSvc.current();
    return g ? gridCapacity(g) : 0;
  });
}
