import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUSINESS_ID, SeoService, absoluteUrl } from '../../core/seo.service';
import { ARTICLES } from '../../data/articles.data';
import { MEDIA } from '../../data/media.config';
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
      title="Ideas and guides"
      crumb="Ideas and guides"
      [image]="media.bannerIdeas"
      intro="Practical advice on planning interiors, kitchens and offices in Ahmedabad."
    />

    <section class="container section" aria-labelledby="guides-title">
      <h2 class="sr-only" id="guides-title">All guides</h2>
      <ul class="guides">
        @for (a of articles; track a.slug) {
          <li>
            <a class="guide" [routerLink]="['/ideas', a.slug]">
              <div class="guide__media" appReveal>
                <app-picture [image]="a.image" sizes="(max-width: 900px) 100vw, 42vw" />
              </div>
              <div class="guide__body">
                <h3 class="h2 h2--md guide__title">{{ a.title }}</h3>
                <p class="lead">{{ a.description }}</p>
                <p class="muted">{{ a.readMinutes }} minute read</p>
              </div>
            </a>
          </li>
        }
      </ul>
    </section>

    <app-cta-band title="Have a question about your own space?">
      <a routerLink="/contact" class="btn btn--dark">Ask our team</a>
      <a routerLink="/contact" fragment="planner" class="link-underline">Try the budget planner</a>
    </app-cta-band>
  `,
  styles: `
    .guides {
      list-style: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: clamp(56px, 6vw, 104px);
    }
    .guide {
      display: grid;
      grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
      gap: 28px clamp(32px, 5vw, 88px);
      align-items: center;
      color: var(--c-charcoal);
      text-decoration: none;
      &:hover .guide__title {
        text-decoration: underline;
        text-decoration-color: var(--c-gold-line);
        text-decoration-thickness: 1px;
        text-underline-offset: 0.14em;
      }
    }
    .guide__media {
      position: relative;
      aspect-ratio: 4 / 3;
    }
    .guide__body {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    @media (max-width: 900px) {
      .guide {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
})
export class IdeasPage {
  protected readonly media = MEDIA;
  protected readonly articles = ARTICLES;

  constructor() {
    inject(SeoService).set({
      title: 'Interior Design Ideas & Guides for Ahmedabad | SBS PROJECTS',
      description:
        'Practical guides on 2BHK and 3BHK interiors, modular kitchens, interior budgets and office fit-outs in Ahmedabad, written by the SBS PROJECTS team.',
      path: '/ideas/',
      breadcrumbs: [{ name: 'Ideas and guides', path: '/ideas/' }],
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
        { '@type': 'CollectionPage', name: 'Ideas and guides', publisher: { '@id': BUSINESS_ID } },
      ],
    });
  }
}
