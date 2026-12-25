import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ImageRef } from '../../../data/models';
import { Picture } from '../picture/picture';

/** Top of every inner page: breadcrumb, page title (the page's H1), then one full-width image. */
@Component({
  selector: 'app-page-hero',
  imports: [RouterLink, Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="page-title">
      <div class="container hero">
        <nav aria-label="Breadcrumb" class="hero__crumb">
          <a routerLink="/">Home</a><span aria-hidden="true"> / </span>
          @if (parent(); as p) {
            <a [routerLink]="p.path">{{ p.label }}</a><span aria-hidden="true"> / </span>
          }
          <span aria-current="page">{{ crumb() }}</span>
        </nav>
        <h1 id="page-title" class="h1 hero__title" [class.hero__title--compact]="compact()">{{ title() }}</h1>
        @if (intro()) {
          <p class="lead hero__intro">{{ intro() }}</p>
        }
      </div>
      <div class="plate" [style.view-transition-name]="transitionName()">
        <div class="plate__move">
          <app-picture [image]="image()" [priority]="true" [label]="false" />
        </div>
        @if (note()) {
          <span class="plate__note">{{ note() }}</span>
        }
      </div>
    </section>
  `,
  styleUrl: './page-hero.scss',
})
export class PageHero {
  readonly title = input.required<string>();
  readonly crumb = input.required<string>();
  readonly image = input.required<ImageRef>();
  readonly intro = input<string>();
  /** Smaller headline for long titles (guides). */
  readonly compact = input(false);
  /** Page between Home and this one in the breadcrumb. */
  readonly parent = input<{ label: string; path: string }>();
  /** Shared with a portfolio plate so the image grows into this page. */
  readonly transitionName = input<string | null>(null);

  protected note(): string | null {
    const image = this.image();
    if (image.render) return '3D visualisation';
    return image.src?.includes('images.unsplash.com') ? 'Illustrative photo' : null;
  }
}
