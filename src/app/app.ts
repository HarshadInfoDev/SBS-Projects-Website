import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from './shared/components/footer/footer';
import { Header } from './shared/components/header/header';
import { QuickActions } from './shared/components/quick-actions/quick-actions';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, QuickActions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main" (click)="skipToMain($event, main)">Skip to content</a>
    <app-header />
    <main #main id="main" tabindex="-1">
      <router-outlet />
    </main>
    <app-footer />
    <app-quick-actions />
  `,
  styles: `
    main:focus {
      outline: none;
    }
  `,
})
export class App {
  constructor() {
    // Links to a section stop below the fixed header.
    inject(ViewportScroller).setOffset(() => [0, document.querySelector('app-header')?.firstElementChild?.clientHeight ?? 80]);
  }

  /** With <base href>, a plain "#main" link would leave the current page and open the homepage. */
  protected skipToMain(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
  }
}
