import { Component, CUSTOM_ELEMENTS_SCHEMA, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonHeader, IonList, IonItem, IonLabel, IonFooter } from '@ionic/angular/standalone';
import { GridService } from '../../core/services/grid.service';
import { SeedService } from '../../core/services/seed.service';
import { PlantingService } from '../../core/services/planting.service';
import { GameTimeService } from '../../core/services/game-time.service';
import { gridCapacity } from '../../core/types';
import { FooterNavComponent } from '../../components/footer-nav/footer-nav.component';

@Component({
  standalone: true,
  selector: 'app-summary',
  imports: [CommonModule, IonContent, IonHeader, IonList, IonItem, IonLabel, IonFooter, FooterNavComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
      <ion-header>
        <div class="app-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
          <div class="app-toolbar__title">Summary</div>
        </div>
      </ion-header>
      <ion-content *ngIf="gridSvc.current() as g" class="p-3 bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <ion-list>
          <ion-item>
            <ion-label>Grid</ion-label>
            <div slot="end">{{ g.name }} ({{g.rows}}×{{g.cols}})</div>
          </ion-item>
          <ion-item>
            <ion-label>Empty</ion-label>
            <div slot="end">{{ summary().empty }}</div>
          </ion-item>
          <ion-item>
            <ion-label>Growing</ion-label>
            <div slot="end">{{ summary().growing }}</div>
          </ion-item>
          <ion-item>
            <ion-label>Harvestable</ion-label>
            <div slot="end">{{ summary().harvestable }}</div>
          </ion-item>
          <ion-item>
            <ion-label>Regrowing</ion-label>
            <div slot="end">{{ summary().regrowing }}</div>
          </ion-item>
          <ion-item>
            <ion-label>Capacity</ion-label>
            <div slot="end">{{ capacity() }}</div>
          </ion-item>
        </ion-list>
      </ion-content>
      <ion-footer>
        <div class="app-toolbar app-toolbar--footer">
          <app-footer-nav />
        </div>
      </ion-footer>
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
