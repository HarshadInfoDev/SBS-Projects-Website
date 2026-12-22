import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ImageRef } from '../../../data/models';
import { Picture } from '../picture/picture';

/** Banner used at the top of every inner page: photo, breadcrumb and page title (the page's H1). */
@Component({
  selector: 'app-page-hero',
  imports: [RouterLink, Picture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero" [attr.aria-labelledby]="'page-title'">
      <app-picture [image]="image()" [priority]="true" [dark]="true" [labelCorner]="true" />
      <div class="hero__shade" aria-hidden="true"></div>
      <div class="container hero__content">
        <nav aria-label="Breadcrumb" class="hero__crumb">
          <a routerLink="/">Home</a><span class="hero__sep" aria-hidden="true">/</span><span aria-current="page">{{ crumb() }}</span>
        </nav>
        <h1 id="page-title" class="hero__title" [class.hero__title--compact]="compact()">{{ title() }}</h1>
        @if (intro()) {
          <p class="hero__intro">{{ intro() }}</p>
        }
      </div>
    </section>
  `,
  styles: `
    .hero {
      position: relative;
      height: clamp(340px, 34vw, 460px);
      color: var(--c-ivory);
      overflow: hidden;
    }
    .hero__shade {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, rgba(22, 21, 19, 0.62), rgba(22, 21, 19, 0.3));
    }
    .hero__content {
      position: relative;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 18px;
      animation: rise 1s var(--ease) both;
    }
    .hero__crumb {
      font-size: 12px;
      letter-spacing: 3px;
      font-weight: 700;
      text-transform: uppercase;
      color: #e7d3ac;
      a {
        padding-block: 8px;
        color: #e7d3ac;
        text-decoration: none;
      }
    }
    .hero__sep {
      margin: 0 10px;
    }
    .hero__title {
      font-family: var(--f-display);
      font-weight: 500;
      font-size: clamp(46px, 6vw, 86px);
      line-height: 1;
    }
    .hero__title--compact {
      font-size: clamp(34px, 4.2vw, 58px);
      line-height: 1.08;
      max-width: 900px;
    }
    .hero__intro {
      max-width: 560px;
      font-size: 16px;
      line-height: 1.7;
      color: #ede6da;
    }
  `,
})
export class PageHero {
  readonly title = input.required<string>();
  readonly crumb = input.required<string>();
  readonly image = input.required<ImageRef>();
  readonly intro = input<string>();
  /** Smaller headline for long titles (guides). */
  readonly compact = input(false);
}
