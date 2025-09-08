import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'grids' },
  { path: 'grids', loadComponent: () => import('./pages/grids/grids.page').then(m => m.GridsPage) },
  { path: 'seeds', loadComponent: () => import('./pages/seeds/seeds.page').then(m => m.SeedsPage) },
  { path: 'summary', loadComponent: () => import('./pages/summary/summary.page').then(m => m.SummaryPage) },
];
