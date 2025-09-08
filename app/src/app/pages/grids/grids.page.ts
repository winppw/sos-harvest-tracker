import { Component, CUSTOM_ELEMENTS_SCHEMA, Signal, computed, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonBadge,
  IonCard,
  IonCardContent,
  IonFooter,
  IonToolbar,
  IonHeader,
} from '@ionic/angular/standalone';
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
    IonContent,
    IonFooter,
    IonToolbar,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonBadge,
    GameDateToolbarComponent,
    FooterNavComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
      <ion-header>
        <app-game-date-toolbar />
      </ion-header>
      <ion-content>
        <ion-item>
          <ion-label>Grid</ion-label>
          <ion-select
            [value]="current()?.id"
            (ionChange)="selectGrid($event.detail.value)"
          >
            <ion-select-option *ngFor="let g of grids()" [value]="g.id"
              >{{ g.name }} ({{ g.rows }}×{{ g.cols }})</ion-select-option
            >
          </ion-select>
        </ion-item>
        <div class="grid" *ngIf="current() as g">
          <div
            *ngFor="let cell of gridCells(g); let i = index"
            class="cell"
            (click)="onCellClick(g, i)"
          >
            <div class="name">{{ cell.name }}</div>
            <ion-badge [color]="cell.badgeColor">{{
              cell.badgeText
            }}</ion-badge>
          </div>
        </div>
      </ion-content>
      <ion-footer>
        <ion-toolbar>
          <app-footer-nav />
        </ion-toolbar>
      </ion-footer>
  `,
  styles: [
    `
      .grid {
        display: grid;
        grid-template-columns: repeat(var(--cols), 1fr);
        gap: 8px;
        padding: 12px;
      }
      .cell {
        border: 1px solid var(--ion-color-medium);
        border-radius: 8px;
        padding: 8px;
        min-height: 72px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        justify-content: space-between;
        background: var(--ion-color-step-100, #fff);
      }
      .name {
        font-weight: 500;
      }
    `,
  ],
})
export class GridsPage {
  private gridSvc = inject(GridService);
  private seedSvc = inject(SeedService);
  private plantSvc = inject(PlantingService);
  private time = inject(GameTimeService);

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
      const firstSeed = this.seedSvc.list()[0];
      if (!firstSeed) {
        alert('No seeds. Add one on Seeds tab.');
        return;
      }
      await this.plantSvc.plant({
        gridId: g.id,
        row: r,
        col: c,
        seedId: firstSeed.id,
        plantedOn: now,
      });
      return;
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
    } else {
      await this.plantSvc.uprootAtCell(g.id, r, c);
    }
  }
}
