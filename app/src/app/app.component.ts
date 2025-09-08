import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IonApp, IonRouterOutlet as IonRouterOutletCmp } from '@ionic/angular/standalone';
import { GameTimeService } from './core/services/game-time.service';
import { GridService } from './core/services/grid.service';
import { SeedService } from './core/services/seed.service';
import { PlantingService } from './core/services/planting.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, IonApp, IonRouterOutletCmp],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  private time = inject(GameTimeService);
  private grids = inject(GridService);
  private seeds = inject(SeedService);
  private plantings = inject(PlantingService);

  async ngOnInit() {
    await this.time.hydrate();
    await Promise.all([
      this.grids.hydrate(), this.seeds.hydrate(), this.plantings.hydrate()
    ]);
  }
}
