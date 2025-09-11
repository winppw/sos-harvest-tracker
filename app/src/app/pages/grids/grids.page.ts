import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
// Removed Ionic UI imports
import { GameDateToolbarComponent } from '../../components/game-date-toolbar/game-date-toolbar.component';
import { GridService } from '../../core/services/grid.service';
import { SeedService } from '../../core/services/seed.service';
import { PlantingService } from '../../core/services/planting.service';
import { GameTimeService } from '../../core/services/game-time.service';
import type { PlotGrid } from '../../core/types';
import { FooterNavComponent } from '../../components/footer-nav/footer-nav.component';

@Component({
  standalone: true,
  selector: 'app-grids',
  imports: [
    CommonModule,
    RouterLink,
    GameDateToolbarComponent,
    FooterNavComponent,
  ],
  // No custom elements used
  template: `
    <header>
      <app-game-date-toolbar />
    </header>
    <main
      class="bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100"
    >
      <div class="p-3">
        <label class="block text-sm font-medium mb-1">Grid</label>
        <select
          class="w-full rounded-md border border-[var(--ion-color-medium)] bg-neutral-900 text-white dark:bg-neutral-900 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          [value]="current()?.id || ''"
          (change)="selectGrid($any($event.target).value)"
        >
          <option *ngFor="let g of grids()" [value]="g.id">
            {{ g.name }} ({{ g.rows }}×{{ g.cols }})
          </option>
        </select>
        <div class="mt-2">
          <a class="px-3 py-2 rounded-md bg-[var(--ion-color-primary)] text-white inline-block text-sm" [routerLink]="['/grids-manage']">Manage Grids</a>
        </div>
      </div>
      <div
        class="grid gap-2 p-3"
        *ngIf="current() as g"
        [style.gridTemplateColumns]="'repeat(' + g.cols + ', minmax(0, 1fr))'"
      >
        <div
          *ngFor="let cell of gridCells(g); let i = index"
          class="border border-[var(--ion-color-medium)] rounded-lg p-2 min-h-[72px] flex flex-col gap-1.5 justify-between bg-[var(--ion-color-step-100,#fff)]"
          (click)="onCellClick(g, i)"
        >
          <div class="font-medium">{{ cell.name }}</div>
          <span class="badge" [ngClass]="badgeClass(cell.badgeColor)">{{ cell.badgeText }}</span>
        </div>
      </div>

      <!-- Seed Select Modal -->
      <div *ngIf="seedModalOpen()" class="modal-overlay" (click)="closeSeedModal()">
        <div class="modal-sheet" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <div class="app-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
            <div class="app-toolbar__title">Select Seed</div>
            <div class="app-toolbar__actions">
              <button class="px-3 py-2 rounded-md border border-[var(--ion-color-medium)]" (click)="closeSeedModal()">Close</button>
            </div>
          </div>
          <div class="p-3">
            <ul class="divide-y divide-[var(--ion-color-medium)] rounded-lg overflow-hidden border border-[var(--ion-color-medium)]">
              <li class="p-3 cursor-pointer" *ngFor="let s of seeds()" (click)="chooseSeed(s.id)">
                {{ s.name }} — g{{ s.growDays }}<span *ngIf="s.regrowDays">, r{{ s.regrowDays }}</span>
              </li>
              <li class="p-3" *ngIf="!seeds().length">No seeds yet. Add some on the Seeds tab.</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
    <footer>
      <div class="app-toolbar app-toolbar--footer">
        <app-footer-nav />
      </div>
    </footer>
  `,
  styles: [
    `
      .badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 9999px;
        font-size: 12px;
        border: 1px solid transparent;
        width: fit-content;
      }
      .badge-warning { background: #fef3c7; color: #92400e; border-color: #f59e0b; }
      .badge-success { background: #dcfce7; color: #065f46; border-color: #22c55e; }
      .badge-tertiary { background: #ede9fe; color: #5b21b6; border-color: #8b5cf6; }
      .badge-medium { background: #e5e7eb; color: #374151; border-color: #9ca3af; }

      .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; justify-content: center; align-items: flex-end; z-index: 1000; }
      .modal-sheet { width: 100%; max-width: 600px; background: var(--ion-background-color,#fff); color: var(--ion-text-color,#111827); border-top-left-radius: 12px; border-top-right-radius: 12px; box-shadow: 0 -10px 30px rgba(0,0,0,0.2); }
    `,
  ],
})
export class GridsPage {
  private gridSvc = inject(GridService);
  seedSvc = inject(SeedService);
  private plantSvc = inject(PlantingService);
  private time = inject(GameTimeService);

  // modal state
  seedModalOpen = signal(false);
  modalTarget: { gridId: string; r: number; c: number } | null = null;
  seeds = computed(() => this.seedSvc.list());

  constructor() {
    // hydrate on first page load
    void this.time.hydrate().then(() => {
      void Promise.all([
        this.gridSvc.hydrate(),
        this.seedSvc.hydrate(),
        this.plantSvc.hydrate(),
      ]);
    });
  }

  grids = this.gridSvc.grids.asReadonly();
  current = () => this.gridSvc.current();

  trackByIndex = (index: number) => index;

  gridCells(g: PlotGrid) {
    const now = this.time.gameDate();
    const dps = this.time.daysPerSeason();
    const cells: { name: string; badgeText: string; badgeColor: string }[] = [];
    for (let r = 0; r < g.rows; r++) {
      for (let c = 0; c < g.cols; c++) {
        const p = this.plantSvc.getAtCell(g.id, r, c);
        const seed = p ? this.seedSvc.getById(p.seedId) : undefined;
        const st = this.plantSvc.statusAt({
          grid: g,
          row: r,
          col: c,
          now,
          daysPerSeason: dps,
          seedById: (id) => this.seedSvc.getById(id)!,
        });
        const name = seed?.name ?? 'Empty';
        let badgeText = 'Empty',
          badgeColor = 'medium';
        switch (st.kind) {
          case 'Growing':
            badgeText = `D-${st.etaDays}`;
            badgeColor = 'warning';
            break;
          case 'Harvestable':
            badgeText = 'Harvestable';
            badgeColor = 'success';
            break;
          case 'Regrowing':
            badgeText = `R-${st.etaDays}`;
            badgeColor = 'tertiary';
            break;
        }
        cells.push({ name, badgeText, badgeColor });
      }
    }
    // set columns for CSS
    document.documentElement.style.setProperty('--cols', String(g.cols));
    return cells;
  }

  async selectGrid(id: string) {
    await this.gridSvc.select(id);
  }

  async onCellClick(g: PlotGrid, i: number) {
    const r = Math.floor(i / g.cols);
    const c = i % g.cols;
    const now = this.time.gameDate();
    const planting = this.plantSvc.getAtCell(g.id, r, c);
    if (!planting) {
      if (!this.seedSvc.list().length) {
        alert('No seeds. Add one on Seeds tab.');
        return;
      }
      this.openSeedModal(g.id, r, c);
      return; // wait for selection
    }
    const seed = this.seedSvc.getById(planting.seedId);
    if (!seed) return;
    const st = this.plantSvc.statusAt({
      grid: g,
      row: r,
      col: c,
      now,
      daysPerSeason: this.time.daysPerSeason(),
      seedById: (id) => this.seedSvc.getById(id)!,
    });
    if (st.kind === 'Harvestable') {
      await this.plantSvc.harvest(planting.id, now);
      // If seed does not regrow, remove the plant after harvest
      if (!seed.regrowDays || seed.regrowDays <= 0) {
        await this.plantSvc.uprootAtCell(g.id, r, c);
      }
    } else {
      await this.plantSvc.uprootAtCell(g.id, r, c);
    }
  }

  openSeedModal(gridId: string, r: number, c: number) {
    this.modalTarget = { gridId, r, c };
    this.seedModalOpen.set(true);
  }

  closeSeedModal() {
    this.seedModalOpen.set(false);
    this.modalTarget = null;
  }

  async chooseSeed(seedId: string) {
    const target = this.modalTarget;
    if (!target) return;
    const now = this.time.gameDate();
    await this.plantSvc.plant({
      gridId: target.gridId,
      row: target.r,
      col: target.c,
      seedId,
      plantedOn: now,
    });
    this.closeSeedModal();
  }

  badgeClass(color: string) {
    switch (color) {
      case 'warning': return 'badge-warning';
      case 'success': return 'badge-success';
      case 'tertiary': return 'badge-tertiary';
      default: return 'badge-medium';
    }
  }
}
