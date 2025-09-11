import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SeedService } from '../../core/services/seed.service';
import { FooterNavComponent } from '../../components/footer-nav/footer-nav.component';

@Component({
  standalone: true,
  selector: 'app-seeds',
  imports: [CommonModule, FormsModule, FooterNavComponent],
  template: `
      <header>
        <div class="app-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
          <div class="app-toolbar__title">Seeds</div>
        </div>
      </header>
      <main class="p-3 bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <form class="space-y-3" (submit)="add($event)">
          <div class="space-y-1">
            <label class="block text-sm font-medium" for="seed-name">Name</label>
            <input id="seed-name" class="w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" [(ngModel)]="name" name="name" required />
          </div>
          <div class="space-y-1">
            <label class="block text-sm font-medium" for="seed-grow">Grow Days</label>
            <input id="seed-grow" type="number" class="w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" [(ngModel)]="growDays" name="growDays" required />
          </div>
          <div class="space-y-1">
            <label class="block text-sm font-medium" for="seed-regrow">Regrow Days (optional)</label>
            <input id="seed-regrow" type="number" class="w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" [(ngModel)]="regrowDays" name="regrowDays" />
          </div>
          <div class="pt-1"><button type="submit" class="px-3 py-2 rounded-md bg-[var(--ion-color-primary)] text-white">Add Seed</button></div>
        </form>
        <ul class="mt-3 divide-y divide-[var(--ion-color-medium)] rounded-lg overflow-hidden border border-[var(--ion-color-medium)]">
          <li class="flex items-center justify-between p-3" *ngFor="let s of seedsSvc.list()">
            <span>{{ s.name }} — g{{s.growDays}}<span *ngIf="s.regrowDays">, r{{s.regrowDays}}</span></span>
            <button class="px-3 py-1.5 rounded-md bg-red-600 text-white" (click)="remove(s.id)">Delete</button>
          </li>
        </ul>
      </main>
      <footer>
        <div class="app-toolbar app-toolbar--footer">
          <app-footer-nav />
        </div>
      </footer>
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
