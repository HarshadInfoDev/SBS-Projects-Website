import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container nf">
      <h1 class="h1">There is no room at this address</h1>
      <p class="lead">The page has moved or never existed. Start again from the homepage, or go straight to what you need.</p>
      <div class="btn-row">
        <a routerLink="/" class="btn btn--dark">Go to the homepage</a>
        <a routerLink="/services" class="link-underline">Services</a>
        <a routerLink="/projects" class="link-underline">Projects</a>
        <a routerLink="/contact" class="link-underline">Contact</a>
      </div>
    </section>
  `,
  styles: `
    .nf {
      min-height: 86vh;
      padding-top: calc(var(--header-h) + 64px);
      padding-bottom: 96px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      gap: 32px;
    }
    .h1 {
      max-width: 9em;
    }
  `,
})
export class NotFoundPage {
  constructor() {
    const seo = inject(SeoService);
    seo.set({ title: 'Page not found | SBS PROJECTS', description: 'The page you were looking for could not be found.', path: '/' });
    seo.noindex();
  }
}
