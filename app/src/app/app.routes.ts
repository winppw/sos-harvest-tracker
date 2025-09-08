import { Routes } from '@angular/router';
import { TabsPage } from './pages/tabs/tabs.page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tabs' },
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      { path: 'grids', loadComponent: () => import('./pages/grids/grids.page').then(m => m.GridsPage) },
      { path: 'seeds', loadComponent: () => import('./pages/seeds/seeds.page').then(m => m.SeedsPage) },
      { path: 'summary', loadComponent: () => import('./pages/summary/summary.page').then(m => m.SummaryPage) },
      { path: '', pathMatch: 'full', redirectTo: 'grids' },
    ]
  },
];
