import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonItem, IonInput, IonList, IonLabel, IonButton, IonButtons, IonFooter, IonBadge } from '@ionic/angular/standalone';
import { GridService } from '../../core/services/grid.service';
import { StorageService } from '../../core/storage';
import { FooterNavComponent } from '../../components/footer-nav/footer-nav.component';

@Component({
  standalone: true,
  selector: 'app-grids-manage',
  imports: [CommonModule, FormsModule, RouterLink, IonContent, IonHeader, IonToolbar, IonTitle, IonItem, IonInput, IonList, IonLabel, IonButton, IonButtons, IonFooter, IonBadge, FooterNavComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
      <ion-header>
        <ion-toolbar class="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
          <ion-title>Manage Grids</ion-title>
          <ion-buttons slot="end">
            <ion-button color="danger" (click)="resetAll()">Reset Data</ion-button>
            <ion-button [routerLink]="['/grids']">Done</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="p-3 bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <form class="space-y-3" (submit)="create($event)">
          <ion-item>
            <ion-input label="Name" labelPlacement="stacked" [(ngModel)]="name" name="name" required></ion-input>
          </ion-item>
          <div class="flex gap-3">
            <ion-item class="flex-1">
              <ion-input label="Rows" labelPlacement="stacked" type="number" [(ngModel)]="rows" name="rows" required></ion-input>
            </ion-item>
            <ion-item class="flex-1">
              <ion-input label="Cols" labelPlacement="stacked" type="number" [(ngModel)]="cols" name="cols" required></ion-input>
            </ion-item>
          </div>
          <div class="pt-1"><ion-button type="submit">Add Grid</ion-button></div>
        </form>

        <ion-list class="mt-4">
          <ion-item *ngFor="let g of gridSvc.listSorted()">
            <ion-label>
              <div class="font-medium">{{ g.name }} <ion-badge> {{ g.rows }}×{{ g.cols }} </ion-badge></div>
              <div *ngIf="editId === g.id" class="mt-2 space-y-2">
                <div class="flex gap-2">
                  <ion-input label="Name" labelPlacement="stacked" [(ngModel)]="edit.name" name="edit_name"></ion-input>
                </div>
                <div class="flex gap-2">
                  <ion-input class="flex-1" label="Rows" labelPlacement="stacked" type="number" [(ngModel)]="edit.rows" name="edit_rows"></ion-input>
                  <ion-input class="flex-1" label="Cols" labelPlacement="stacked" type="number" [(ngModel)]="edit.cols" name="edit_cols"></ion-input>
                </div>
              </div>
            </ion-label>
            <ion-buttons slot="end">
              <ion-button color="medium" (click)="setCurrent(g.id)">Set Current</ion-button>
              <ion-button *ngIf="editId !== g.id" (click)="beginEdit(g.id)">Edit</ion-button>
              <ion-button *ngIf="editId === g.id" (click)="saveEdit(g.id)">Save</ion-button>
              <ion-button *ngIf="editId === g.id" color="medium" (click)="cancelEdit()">Cancel</ion-button>
              <ion-button color="danger" (click)="remove(g.id)">Delete</ion-button>
            </ion-buttons>
          </ion-item>
          <ion-item *ngIf="!gridSvc.list().length">
            <ion-label>No grids yet. Create one above.</ion-label>
          </ion-item>
        </ion-list>
      </ion-content>
      <ion-footer>
        <ion-toolbar>
          <app-footer-nav />
        </ion-toolbar>
      </ion-footer>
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
