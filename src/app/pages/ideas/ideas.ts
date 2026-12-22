import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUSINESS_ID, SeoService, absoluteUrl } from '../../core/seo.service';
import { ARTICLES } from '../../data/articles.data';
import { MEDIA } from '../../data/media.config';
import { SHOW_PACKAGES } from '../../data/visible-content';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { Picture } from '../../shared/components/picture/picture';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-ideas',
  imports: [RouterLink, PageHero, Picture, CtaBand, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-hero
      title="Ideas & Guides"
      crumb="Ideas"
      [image]="media.bannerGallery"
      intro="Practical advice on planning interiors, kitchens and offices in Ahmedabad."
    />

    <section class="container section" aria-labelledby="guides-title">
      <h2 class="sr-only" id="guides-title">All guides</h2>
      <ul class="grid">
        @for (a of articles; track a.slug) {
          <li appReveal>
            <a class="card lift" [routerLink]="['/ideas', a.slug]">
              <div class="card__media zoom">
                <app-picture [image]="a.image" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 40vw" />
              </div>
              <div class="card__body">
                <span class="card__meta">{{ a.category }} · {{ a.readMinutes }} min read</span>
                <h3 class="card__title">{{ a.title }}</h3>
                <p class="muted">{{ a.description }}</p>
                <span class="card__more">Read the guide →</span>
              </div>
            </a>
          </li>
        }
      </ul>
    </section>

    <app-cta-band title="Have a question about your own space?">
      <a routerLink="/contact" class="btn btn--dark">Ask our team</a>
      <a routerLink="/packages" class="btn btn--outline">{{ showPackages ? 'See packages' : 'Quotes and budget planner' }}</a>
    </app-cta-band>
  `,
  styles: `
    .grid {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 440px), 1fr));
      gap: 28px;
    }
    .card {
      height: 100%;
      display: flex;
      flex-direction: column;
      background: var(--c-white);
      color: var(--c-charcoal);
      text-decoration: none;
      &:hover {
        color: var(--c-charcoal);
      }
    }
    .card__media {
      position: relative;
      aspect-ratio: 16 / 9;
    }
    .card__body {
      padding: 28px 28px 32px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
    }
    .card__meta {
      font-size: 11px;
      letter-spacing: 3px;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--c-gold-deep);
    }
    .card__title {
      font-family: var(--f-display);
      font-weight: 600;
      font-size: 28px;
      line-height: 1.2;
    }
    .card__more {
      margin-top: auto;
      padding-top: 8px;
      font-size: 12px;
      letter-spacing: 2px;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--c-gold-deep);
    }
  `,
})
export class IdeasPage {
  protected readonly media = MEDIA;
  protected readonly articles = ARTICLES;
  protected readonly showPackages = SHOW_PACKAGES;

  constructor() {
    inject(SeoService).set({
      title: 'Interior Design Ideas & Guides for Ahmedabad | SBS PROJECTS',
      description:
        'Practical guides on 2BHK and 3BHK interiors, modular kitchens, interior budgets and office fit-outs in Ahmedabad, written by the SBS PROJECTS team.',
      path: '/ideas/',
      breadcrumbs: [{ name: 'Ideas & Guides', path: '/ideas/' }],
      schema: [
        {
          '@type': 'ItemList',
          name: 'Interior design guides',
          itemListElement: ARTICLES.map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/ideas/${a.slug}/`),
            name: a.title,
          })),
        },
        { '@type': 'CollectionPage', name: 'Ideas & Guides', publisher: { '@id': BUSINESS_ID } },
      ],
    });
  }
}
