import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from './shared/components/footer/footer';
import { Header } from './shared/components/header/header';
import { QuickActions } from './shared/components/quick-actions/quick-actions';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, QuickActions],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <app-header />
    <main id="main" tabindex="-1">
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
export class App {}
