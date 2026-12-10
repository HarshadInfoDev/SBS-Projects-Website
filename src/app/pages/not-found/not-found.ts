import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container nf">
      <span class="numeral nf__code">404</span>
      <h1 class="h2">This page has moved — or never existed.</h1>
      <p class="lead">Let's get you back to beautiful spaces.</p>
      <div class="btn-row">
        <a routerLink="/" class="btn btn--dark">Go to homepage</a>
        <a routerLink="/projects" class="btn btn--outline">View projects</a>
      </div>
    </section>
  `,
  styles: `
    .nf {
      min-height: 60vh;
      padding-block: var(--section-y);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 22px;
    }
    .nf__code {
      font-size: clamp(90px, 14vw, 180px);
    }
    .btn-row {
      justify-content: center;
    }
  `,
})
export class NotFoundPage {
  constructor() {
    inject(SeoService).set({ title: 'Page not found', description: 'The page you were looking for could not be found.', path: '/404' });
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
  }
}
