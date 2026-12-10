import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { MEDIA } from '../data/media.config';
import { SITE } from '../data/site.config';

export interface PageSeo {
  title: string;
  description: string;
  /** Route path, e.g. '/about'. */
  path: string;
  image?: string;
}

/** Sets the title, description, canonical URL and social-preview tags for each page. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  set(page: PageSeo): void {
    const fullTitle = page.path === '/' ? page.title : `${page.title} | ${SITE.name}`;
    const url = SITE.url.replace(/\/$/, '') + page.path;
    const og = page.image ?? MEDIA.ogImage.src ?? '';
    const image = og.startsWith('http') ? (og.includes('unsplash') ? `${og}?auto=format&fit=crop&w=1200&h=630&q=75` : og) : SITE.url.replace(/\/$/, '') + og;

    this.meta.removeTag("name='robots'");
    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE.name });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: page.description });

    let canonical = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.doc.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
  }
}
