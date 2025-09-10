import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon, IonModal, IonList, IonItem, IonLabel, IonInput, IonButton } from '@ionic/angular/standalone';
import { GameTimeService } from '../../core/services/game-time.service';
import { SEASONS } from '../../core/date';

@Component({
  selector: 'app-game-date-toolbar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonIcon,
    IonModal,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
  ],
  template: `
    <div class="gd-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
      <button class="gd-icon-btn" (click)="prev()" aria-label="Previous day">
        <ion-icon name="chevron-back-outline"></ion-icon>
      </button>
      <div class="gd-title">
        <span
          class="clickable"
          (click)="openPicker()"
          (keydown)="onKeyOpen($event)"
          tabindex="0"
          role="button"
          aria-label="Edit game date"
          >{{ season() }} {{ dayText() }}</span
        >
      </div>
      <button class="gd-icon-btn" (click)="next()" aria-label="Next day">
        <ion-icon name="chevron-forward-outline"></ion-icon>
      </button>
    </div>

    <!-- Small picker modal for direct season/day selection -->
    <ion-modal [isOpen]="pickerOpen" (didDismiss)="closePicker()">
      <ng-template>
        <div
          class="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100 h-full flex flex-col"
        >
          <div class="gd-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
            <div class="gd-title">Edit Game Date</div>
            <div class="gd-actions">
              <button type="button" class="gd-text-btn" (click)="closePicker()">Close</button>
            </div>
          </div>
          <div class="p-4 flex-1">
            <ion-list>
              <ion-item>
                <ion-label>Season</ion-label>
                <div
                  class="season-options"
                  role="radiogroup"
                  aria-label="Season"
                  tabindex="0"
                  (keydown)="onSeasonGroupKey($event)"
                >
                  <button
                    *ngFor="let s of seasons; let i = index"
                    type="button"
                    class="season-btn"
                    [class.active]="pickerSeason === s"
                    role="radio"
                    [attr.aria-checked]="pickerSeason === s"
                    (click)="pickerSeason = s"
                  >
                    {{ s }}
                  </button>
                </div>
              </ion-item>
              <ion-item>
                <ion-input
                  type="number"
                  inputmode="numeric"
                  min="1"
                  [max]="maxDay()"
                  [(ngModel)]="pickerDay"
                  label="Day"
                  labelPlacement="stacked"
                ></ion-input>
              </ion-item>
            </ion-list>
            <div class="mt-4 flex gap-2">
              <ion-button (click)="applyPicker()">Save</ion-button>
              <ion-button color="medium" (click)="closePicker()">Cancel</ion-button>
            </div>
          </div>
        </div>
      </ng-template>
    </ion-modal>
  `,
  styles: [
    `
      /* Native toolbar styles */
      .gd-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 56px; /* iOS toolbar height */
        padding: 0 8px;
        border-bottom: 1px solid var(--ion-color-medium);
      }
      .gd-title {
        flex: 1;
        text-align: center;
        font-weight: 600;
      }
      .gd-actions { display: flex; align-items: center; gap: 4px; }
      .gd-icon-btn {
        appearance: none;
        background: transparent;
        border: 0;
        padding: 8px;
        border-radius: 8px;
        color: #111827;
      }
      .gd-icon-btn ion-icon { color: inherit; }
      :host-context(.dark) .gd-icon-btn { color: #f5f5f5; }
      .gd-text-btn {
        appearance: none;
        background: transparent;
        border: 0;
        padding: 6px 8px;
        border-radius: 8px;
        color: inherit;
        font-weight: 500;
      }
      /* Make title parts clickable and accessible */
      ion-title {
        display: inline-block;
      }
      .clickable {
        cursor: pointer;
        text-decoration: none;
      }
      :host-context(.dark) .clickable {
        color: #f5f5f5;
      }
      /* Season picker styles */
      .season-options {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .season-btn {
        border: 1px solid var(--ion-color-medium);
        background: var(--ion-color-step-100, #fff);
        color: inherit;
        border-radius: 9999px;
        padding: 6px 10px;
        font-size: 14px;
        cursor: pointer;
      }
      .season-btn.active {
        background: var(--ion-color-primary);
        color: #fff;
        border-color: var(--ion-color-primary);
      }
      :host-context(.dark) .season-btn {
        background: var(--ion-color-step-150, #111827);
      }
    `,
  ],
})
export class GameDateToolbarComponent {
  private time = inject(GameTimeService);
  title = computed(() => this.time.format());
  season = computed(() => this.time.gameDate().season);
  dayText = computed(() => String(this.time.gameDate().day).padStart(2, '0'));

  // Modal state
  pickerOpen = false;
  seasons = SEASONS;
  pickerSeason: string = this.season();
  pickerDay: number = this.time.gameDate().day;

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

  openPicker() {
    const d = this.time.gameDate();
    this.pickerSeason = d.season;
    this.pickerDay = d.day;
    this.pickerOpen = true;
  }

  closePicker() {
    this.pickerOpen = false;
  }

  maxDay() {
    return this.time.daysPerSeason();
  }

  async applyPicker() {
    const max = this.time.daysPerSeason();
    // Basic validation and clamping
    let day = Number(this.pickerDay);
    if (!Number.isFinite(day)) day = 1;
    if (day < 1) day = 1;
    if (day > max) day = max;
    const season = (this.pickerSeason as any) || this.time.gameDate().season;
    await this.time.setGameDate({ season, day });
    this.closePicker();
  }

  onKeyOpen(ev: KeyboardEvent) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      this.openPicker();
    }
  }

  onSeasonGroupKey(ev: KeyboardEvent) {
    const idx = this.seasons.indexOf(this.pickerSeason as any);
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
      ev.preventDefault();
      this.pickerSeason = this.seasons[(idx + 1) % this.seasons.length];
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      this.pickerSeason =
        this.seasons[(idx - 1 + this.seasons.length) % this.seasons.length];
    } else if (ev.key === 'Home') {
      ev.preventDefault();
      this.pickerSeason = this.seasons[0];
    } else if (ev.key === 'End') {
      ev.preventDefault();
      this.pickerSeason = this.seasons[this.seasons.length - 1];
    }
  }
}
