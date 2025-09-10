import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButtons, IonButton, IonIcon, IonLabel } from '@ionic/angular/standalone';

@Component({
  selector: 'app-footer-nav',
  standalone: true,
  imports: [RouterLink, IonButtons, IonButton, IonIcon, IonLabel],
  template: `
    <ion-buttons class="w-full flex justify-around">
      <ion-button [routerLink]="['/grids']">
        <ion-icon name="grid-outline"></ion-icon>
        <ion-label>Grids</ion-label>
      </ion-button>
      <ion-button [routerLink]="['/seeds']">
        <ion-icon name="leaf-outline"></ion-icon>
        <ion-label>Seeds</ion-label>
      </ion-button>
      <ion-button [routerLink]="['/summary']">
        <ion-icon name="stats-chart-outline"></ion-icon>
        <ion-label>Summary</ion-label>
      </ion-button>
    </ion-buttons>
  `
})
export class FooterNavComponent {}
