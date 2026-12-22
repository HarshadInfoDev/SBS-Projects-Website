import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BUSINESS_ID, SeoService, absoluteUrl, imageUrl } from '../../core/seo.service';
import { ARTICLES, Article, articleBySlug } from '../../data/articles.data';
import { whatsappLink } from '../../data/site.config';
import { PROJECTS_ARE_SAMPLE, VISIBLE_PROJECTS } from '../../data/visible-content';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { ShareLinks } from '../../shared/components/share-links/share-links';

const formatDate = (iso: string): string => {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months.at(m - 1)} ${y}`;
};

@Component({
  selector: 'app-article',
  imports: [RouterLink, PageHero, CtaBand, ShareLinks],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './article.html',
  styleUrl: './article.scss',
})
export class ArticlePage implements OnInit {
  /** From the route /ideas/:slug (component input binding). */
  readonly slug = input.required<string>();

  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);

  protected readonly article = computed<Article | undefined>(() => articleBySlug(this.slug()));
  /** Links to the Projects page wait until there are real projects to see. */
  protected readonly related = computed(() =>
    (this.article()?.related ?? []).filter(
      (r) => r.path !== '/projects/' || (VISIBLE_PROJECTS.length > 0 && !PROJECTS_ARE_SAMPLE),
    ),
  );
  protected readonly url = computed(() => absoluteUrl(`/ideas/${this.slug()}/`));
  protected readonly date = computed(() => formatDate(this.article()?.updated ?? '2026-01-01'));
  protected readonly others = computed(() => ARTICLES.filter((a) => a.slug !== this.slug()).slice(0, 3));
  protected readonly whatsapp = computed(() =>
    whatsappLink(`Hi SBS Projects, I read your guide "${this.article()?.title ?? ''}" and would like to discuss my project.`),
  );

  ngOnInit(): void {
    const a = this.article();
    if (!a) {
      this.router.navigateByUrl('/not-found', { skipLocationChange: true });
      return;
    }
    this.seo.set({
      title: `${a.seoTitle}`,
      description: a.description,
      path: `/ideas/${a.slug}/`,
      type: 'article',
      image: a.image.src,
      breadcrumbs: [
        { name: 'Ideas & Guides', path: '/ideas/' },
        { name: a.title, path: `/ideas/${a.slug}/` },
      ],
      schema: [
        {
          '@type': 'Article',
          headline: a.title,
          description: a.description,
          image: imageUrl(a.image.src),
          datePublished: a.published,
          dateModified: a.updated,
          author: { '@id': BUSINESS_ID },
          publisher: { '@id': BUSINESS_ID },
          mainEntityOfPage: absoluteUrl(`/ideas/${a.slug}/`),
          inLanguage: 'en-IN',
        },
      ],
    });
  }
}
