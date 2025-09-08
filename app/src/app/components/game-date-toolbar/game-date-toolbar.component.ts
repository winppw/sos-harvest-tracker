import { Component, computed, inject } from '@angular/core';
import { IonHeader, IonToolbar, IonButtons, IonButton, IonTitle, IonIcon } from '@ionic/angular/standalone';
import { GameTimeService } from '../../core/services/game-time.service';

@Component({
  selector: 'app-game-date-toolbar',
  standalone: true,
  imports: [IonHeader, IonToolbar, IonButtons, IonButton, IonTitle, IonIcon],
  template: `
  <ion-header>
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-button (click)="prev()"><ion-icon name="chevron-back-outline"></ion-icon></ion-button>
      </ion-buttons>
      <ion-title>{{ title() }}</ion-title>
      <ion-buttons slot="end">
        <ion-button (click)="next()"><ion-icon name="chevron-forward-outline"></ion-icon></ion-button>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
  `
})
export class GameDateToolbarComponent {
  private time = inject(GameTimeService);
  title = computed(() => this.time.format());

  async prev() { await this.time.prevDay(); }
  async next() { await this.time.nextDay(); }
}

