import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonList, IonItem, IonLabel, IonInput, IonButton, IonButtons, IonFooter } from '@ionic/angular/standalone';
import { SeedService } from '../../core/services/seed.service';
import { FooterNavComponent } from '../../components/footer-nav/footer-nav.component';

@Component({
  standalone: true,
  selector: 'app-seeds',
  imports: [CommonModule, FormsModule, IonContent, IonHeader, IonList, IonItem, IonLabel, IonInput, IonButton, IonButtons, IonFooter, FooterNavComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
      <ion-header>
        <div class="app-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
          <div class="app-toolbar__title">Seeds</div>
        </div>
      </ion-header>
      <ion-content class="p-3 bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <form class="space-y-3" (submit)="add($event)">
          <ion-item>
            <ion-input label="Name" labelPlacement="stacked" [(ngModel)]="name" name="name" required></ion-input>
          </ion-item>
          <ion-item>
            <ion-input label="Grow Days" labelPlacement="stacked" type="number" [(ngModel)]="growDays" name="growDays" required></ion-input>
          </ion-item>
          <ion-item>
            <ion-input label="Regrow Days (optional)" labelPlacement="stacked" type="number" [(ngModel)]="regrowDays" name="regrowDays"></ion-input>
          </ion-item>
          <div class="pt-1"><ion-button type="submit">Add Seed</ion-button></div>
        </form>
        <ion-list class="mt-3">
          <ion-item *ngFor="let s of seedsSvc.list()">
            <ion-label>{{ s.name }} — g{{s.growDays}}<span *ngIf="s.regrowDays">, r{{s.regrowDays}}</span></ion-label>
            <ion-buttons slot="end"><ion-button color="danger" (click)="remove(s.id)">Delete</ion-button></ion-buttons>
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
export class SeedsPage {
  seedsSvc = inject(SeedService);
  name = '';
  growDays: any = '';
  regrowDays: any = '';

  async add(ev: Event) {
    ev.preventDefault();
    const name = this.name.trim();
    const gd = Number(this.growDays);
    const rd = this.regrowDays === '' ? undefined : Number(this.regrowDays);
    if (!name || !Number.isInteger(gd) || gd < 1) { alert('Enter valid name and grow days'); return; }
    if (rd != null && (!Number.isInteger(rd) || rd < 1)) { alert('Invalid regrow days'); return; }
    await this.seedsSvc.add({ name, growDays: gd, regrowDays: rd });
    this.name = ''; this.growDays = ''; this.regrowDays = '';
  }

  async remove(id: string) { await this.seedsSvc.remove(id); }
}
