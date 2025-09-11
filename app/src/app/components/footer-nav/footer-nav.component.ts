import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer-nav',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav class="w-full flex justify-around gap-2">
      <a class="nav-btn" [routerLink]="['/grids']">Grids</a>
      <a class="nav-btn" [routerLink]="['/seeds']">Seeds</a>
      <a class="nav-btn" [routerLink]="['/summary']">Summary</a>
    </nav>
  `,
  styles: [
    `
      .nav-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 8px;
        color: inherit;
        text-decoration: none;
      }
      .nav-btn:hover { background: rgba(0,0,0,0.05); }
      :host-context(.dark) .nav-btn:hover { background: rgba(255,255,255,0.06); }
    `,
  ]
})
export class FooterNavComponent {}
