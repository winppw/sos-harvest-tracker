import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
// Removed Ionic UI imports
import { GameTimeService } from '../../core/services/game-time.service';
import { SEASONS } from '../../core/date';

@Component({
  selector: 'app-game-date-toolbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      class="gd-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
    >
      <button class="gd-icon-btn" (click)="prev()" aria-label="Previous day">
        ‹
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
        ›
      </button>
    </div>

    <!-- Native modal implementation -->
    <div *ngIf="pickerOpen" class="modal-overlay" (click)="closePicker()">
      <div
        class="modal-sheet"
        role="dialog"
        aria-modal="true"
        (click)="$event.stopPropagation()"
      >
        <div
          class="gd-toolbar bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100"
        >
          <div class="gd-title">Edit Game Date</div>
          <div class="gd-actions">
            <button type="button" class="gd-text-btn" (click)="closePicker()">
              Close
            </button>
          </div>
        </div>
        <div class="p-4">
          <div class="mb-3">
            <label class="block text-sm font-medium mb-1">Season</label>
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
          </div>
          <div class="mb-3">
            <label class="block text-sm font-medium" for="gd-day">Day</label>
            <input
              id="gd-day"
              type="number"
              class="input"
              inputmode="numeric"
              min="1"
              [max]="maxDay()"
              [(ngModel)]="pickerDay"
            />
          </div>
          <div class="mt-4 flex gap-2">
            <button class="btn-primary" (click)="applyPicker()">Save</button>
            <button class="btn" (click)="closePicker()">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      /* Native toolbar styles */
      .gd-toolbar {
        position: sticky;
        top: 0;
        z-index: 200;
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 56px; /* base height */
        padding-left: 12px;
        padding-right: 12px;
        border-bottom: 1px solid var(--ion-color-medium);
        background: var(--ion-background-color);
        color: var(--ion-text-color);
        /* Respect top safe area & add optional extra spacing on tablets */
        padding-top: calc(env(safe-area-inset-top, 0px) + 8px);
        padding-bottom: 8px;
        /* Subtle blur on supported browsers for a premium feel */
        -webkit-backdrop-filter: saturate(180%) blur(8px);
        backdrop-filter: saturate(180%) blur(8px);
      }
      .gd-title {
        flex: 1;
        text-align: center;
        font-weight: 600;
        font-size: 16.5px;
        letter-spacing: 0.2px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .gd-actions {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .gd-icon-btn {
        appearance: none;
        background: transparent;
        border: 0;
        padding: 8px;
        border-radius: 10px;
        color: #111827;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 44px;
        min-height: 44px;
        font-size: 22px;
        line-height: 1;
        cursor: pointer;
        transition: background-color 120ms ease, transform 80ms ease, box-shadow 120ms ease;
      }
      .gd-icon-btn:hover { background: rgba(0,0,0,0.06); }
      :host-context(.dark) .gd-icon-btn:hover { background: rgba(255,255,255,0.08); }
      .gd-icon-btn:active { transform: scale(0.96); }
      .gd-icon-btn:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(99,102,241,0.45); }

      :host-context(.dark) .gd-icon-btn {
        color: #f5f5f5;
      }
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

      /* Tablet/iPad: add more breathing room at top */
      @media (min-width: 768px) {
        :host {
          --app-safe-top-extra: 12px;
        }
        .gd-toolbar {
          min-height: 64px;
          padding-left: 16px;
          padding-right: 16px;
          // padding-top: calc(
          //   env(safe-area-inset-top, 0px) + var(--app-safe-top-extra) + 6px
          // );
          padding-bottom: 12px;
        }
        .gd-title {
          font-size: 19px;
        }
        .gd-icon-btn {
          min-width: 48px;
          min-height: 48px;
          font-size: 26px;
        }
      }

      /* Modal basics */
      .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.4);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
      }
      .modal-sheet {
        width: 100%;
        max-width: 600px;
        margin: 0 16px;
        background: var(--ion-background-color, #fff);
        color: var(--ion-text-color, #111827);
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        max-height: 85vh;
        overflow: auto;
      }
      .input {
        width: 100%;
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid var(--ion-color-medium);
        background: var(--ion-color-step-100, #fff);
        color: inherit;
      }
      .btn,
      .btn-primary {
        appearance: none;
        border-radius: 8px;
        padding: 8px 12px;
        border: 1px solid var(--ion-color-medium);
        background: var(--ion-color-step-100, #fff);
        color: inherit;
      }
      .btn-primary {
        border-color: var(--ion-color-primary);
        background: var(--ion-color-primary);
        color: #fff;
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
