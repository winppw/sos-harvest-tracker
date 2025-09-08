import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IonTabs, IonRouterOutlet as IonRouterOutletCmp, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';

@Component({
  standalone: true,
  selector: 'app-tabs',
  imports: [RouterModule, IonTabs, IonRouterOutletCmp, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="grids" [routerLink]="['/tabs/grids']">
          <ion-icon name="grid-outline"></ion-icon>
          <ion-label>Grids</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="seeds" [routerLink]="['/tabs/seeds']">
          <ion-icon name="leaf-outline"></ion-icon>
          <ion-label>Seeds</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="summary" [routerLink]="['/tabs/summary']">
          <ion-icon name="stats-chart-outline"></ion-icon>
          <ion-label>Summary</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `
})
export class TabsPage {}

