import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { GridService } from '../../core/services/grid.service';
import { StorageService } from '../../core/storage';
import { FooterNavComponent } from '../../components/footer-nav/footer-nav.component';

@Component({
  standalone: true,
  selector: 'app-grids-manage',
  imports: [CommonModule, FormsModule, RouterLink, FooterNavComponent],
  // No custom elements schemas required
  template: `
      <header>
        <div class="app-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
          <div class="app-toolbar__title">Manage Grids</div>
          <div class="app-toolbar__actions">
            <button class="px-3 py-2 rounded-md bg-red-600 text-white" (click)="resetAll()">Reset Data</button>
            <a class="px-3 py-2 rounded-md border border-[var(--ion-color-medium)]" [routerLink]="['/grids']">Done</a>
          </div>
        </div>
      </header>
      <main class="p-3 bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <form class="space-y-3" (submit)="create($event)">
          <div class="space-y-1">
            <label class="block text-sm font-medium" for="grid-name">Name</label>
            <input id="grid-name" class="w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" [(ngModel)]="name" name="name" required />
          </div>
          <div class="flex gap-3">
            <div class="flex-1 space-y-1">
              <label class="block text-sm font-medium" for="grid-rows">Rows</label>
              <input id="grid-rows" type="number" class="w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" [(ngModel)]="rows" name="rows" required />
            </div>
            <div class="flex-1 space-y-1">
              <label class="block text-sm font-medium" for="grid-cols">Cols</label>
              <input id="grid-cols" type="number" class="w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" [(ngModel)]="cols" name="cols" required />
            </div>
          </div>
          <div class="pt-1"><button class="px-3 py-2 rounded-md bg-[var(--ion-color-primary)] text-white" type="submit">Add Grid</button></div>
        </form>

        <ul class="mt-4 divide-y divide-[var(--ion-color-medium)] rounded-lg overflow-hidden border border-[var(--ion-color-medium)]">
          <li class="p-3" *ngFor="let g of gridSvc.listSorted()">
            <div class="flex items-start justify-between gap-2">
              <div class="flex-1">
                <div class="font-medium">{{ g.name }} <span class="badge badge-medium">{{ g.rows }}×{{ g.cols }}</span></div>
                <div *ngIf="editId === g.id" class="mt-2 space-y-2">
                  <div class="flex gap-2">
                    <input class="flex-1 w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" placeholder="Name" [(ngModel)]="edit.name" name="edit_name" />
                  </div>
                  <div class="flex gap-2">
                    <input class="flex-1 w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" placeholder="Rows" type="number" [(ngModel)]="edit.rows" name="edit_rows" />
                    <input class="flex-1 w-full rounded-md border border-[var(--ion-color-medium)] bg-[var(--ion-color-step-100,#fff)] px-3 py-2" placeholder="Cols" type="number" [(ngModel)]="edit.cols" name="edit_cols" />
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <button class="px-3 py-1.5 rounded-md border border-[var(--ion-color-medium)]" (click)="setCurrent(g.id)">Set Current</button>
                <button *ngIf="editId !== g.id" class="px-3 py-1.5 rounded-md border border-[var(--ion-color-medium)]" (click)="beginEdit(g.id)">Edit</button>
                <button *ngIf="editId === g.id" class="px-3 py-1.5 rounded-md bg-[var(--ion-color-primary)] text-white" (click)="saveEdit(g.id)">Save</button>
                <button *ngIf="editId === g.id" class="px-3 py-1.5 rounded-md border border-[var(--ion-color-medium)]" (click)="cancelEdit()">Cancel</button>
                <button class="px-3 py-1.5 rounded-md bg-red-600 text-white" (click)="remove(g.id)">Delete</button>
              </div>
            </div>
          </li>
          <li class="p-3" *ngIf="!gridSvc.list().length">No grids yet. Create one above.</li>
        </ul>
      </main>
      <footer>
        <div class="app-toolbar app-toolbar--footer">
          <app-footer-nav />
        </div>
      </footer>
  `
})
export class GridsManagePage {
  gridSvc = inject(GridService);
  name = '';
  rows: any = 6;
  cols: any = 9;
  private storage = new StorageService();

  editId: string | null = null;
  edit: { name: string; rows: any; cols: any } = { name: '', rows: '', cols: '' };

  async create(ev: Event) {
    ev.preventDefault();
    const name = this.name.trim();
    const rows = Number(this.rows);
    const cols = Number(this.cols);
    if (!name || !Number.isInteger(rows) || rows < 1 || !Number.isInteger(cols) || cols < 1) {
      alert('Enter valid name, rows and cols (>=1)');
      return;
    }
    await this.gridSvc.add({ name, rows, cols });
    this.name = '';
    this.rows = 6;
    this.cols = 9;
  }

  beginEdit(id: string) {
    const g = this.gridSvc.getById(id);
    if (!g) return;
    this.editId = id;
    this.edit = { name: g.name, rows: g.rows, cols: g.cols } as any;
  }

  cancelEdit() {
    this.editId = null;
    this.edit = { name: '', rows: '', cols: '' };
  }

  async saveEdit(id: string) {
    const name = (this.edit.name || '').trim();
    const rows = Number(this.edit.rows);
    const cols = Number(this.edit.cols);
    if (!name || !Number.isInteger(rows) || rows < 1 || !Number.isInteger(cols) || cols < 1) {
      alert('Enter valid name, rows and cols (>=1)');
      return;
    }
    await this.gridSvc.update(id, { name, rows, cols });
    this.cancelEdit();
  }

  async remove(id: string) {
    const ok = confirm('Delete this grid? This also removes its plantings.');
    if (!ok) return;
    await this.gridSvc.remove(id);
  }

  async setCurrent(id: string) {
    await this.gridSvc.select(id);
  }

  async resetAll() {
    const ok = confirm('Reset all saved data? This clears seeds, grids, plantings, and settings.');
    if (!ok) return;
    await this.storage.clearAll();
    alert('All data cleared. The app will reload.');
    if (typeof window !== 'undefined' && window.location) {
      window.location.reload();
    }
  }
}
