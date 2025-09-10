import { Component, computed, inject } from '@angular/core';
import {
  IonToolbar,
  IonButtons,
  IonButton,
  IonTitle,
  IonIcon,
} from '@ionic/angular/standalone';
import { GameTimeService } from '../../core/services/game-time.service';

@Component({
  selector: 'app-game-date-toolbar',
  standalone: true,
  imports: [IonToolbar, IonButtons, IonButton, IonTitle, IonIcon],
  template: `
    <ion-toolbar
      class="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
    >
      <ion-buttons slot="start">
        <ion-button fill="clear" (click)="prev()" aria-label="Previous day">
          <ion-icon name="chevron-back-outline"></ion-icon>
        </ion-button>
      </ion-buttons>
      <ion-title>{{ title() }}</ion-title>
      <ion-buttons slot="end">
        <ion-button fill="clear" (click)="next()" aria-label="Next day">
          <ion-icon name="chevron-forward-outline"></ion-icon>
        </ion-button>
      </ion-buttons>
    </ion-toolbar>
  `,
  styles: [
    `
      /* Ensure toolbar icon buttons are readable in both themes */
      ion-button { --padding-start: 8px; --padding-end: 8px; }
      /* Set both the button CSS var and computed color so icons inherit */
      ion-button { --color: #111827; color: #111827; }
      ion-button ion-icon { color: inherit; }
      :host-context(.dark) ion-button { --color: #f5f5f5; color: #f5f5f5; }
    `,
  ],
})
export class GameDateToolbarComponent {
  private time = inject(GameTimeService);
  title = computed(() => this.time.format());

  async prev() {
    await this.time.prevDay();
  }
  async next() {
    await this.time.nextDay();
  }
  async today() {
    const d = this.time.gameDate();
    await this.time.setGameDate({ season: d.season, day: 1 });
  }
}
