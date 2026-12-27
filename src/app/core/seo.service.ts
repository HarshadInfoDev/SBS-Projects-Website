import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { MEDIA } from '../data/media.config';
import { SERVICES } from '../data/services.data';
import { SITE, isRealProfile, mapLink } from '../data/site.config';
import { isStockPhoto } from './image-loader';

export interface Crumb {
  name: string;
  path: string;
}

export interface PageSeo {
  /** Full page title as it should appear in Google (aim for ≤ 60 characters). */
  title: string;
  /** Search-result snippet (aim for 120–160 characters). */
  description: string;
  /** Route path, e.g. '/about/'. Home is '/'. A trailing slash is added automatically. */
  path: string;
  /** Absolute image URL or a path under /public for social previews. */
  image?: string;
  /** schema.org type of the page itself. */
  pageType?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  /** 'article' for guides, otherwise 'website'. */
  type?: 'website' | 'article';
  /** Breadcrumb trail after Home (adds BreadcrumbList structured data). */
  breadcrumbs?: Crumb[];
  /** Extra schema.org objects for this page (Service list, FAQPage, Article…). */
  schema?: Record<string, unknown>[];
}

const base = SITE.url.replace(/\/$/, '');

/** Absolute URL for a site path; always ends with '/' to match how GitHub Pages serves pages. */
export const absoluteUrl = (path: string): string => {
  const clean = path === '/' || path === '' ? '/' : `/${path.replace(/^\/|\/$/g, '')}/`;
  return base + clean;
};

export const BUSINESS_ID = `${base}/#business`;
export const WEBSITE_ID = `${base}/#website`;

export function imageUrl(src?: string): string {
  const s = src ?? '';
  if (s.includes('images.unsplash.com')) return `${s}?auto=format&fit=crop&w=1200&h=630&q=75`;
  if (s.startsWith('http')) return s;
  return base + (s.startsWith('/') ? s : `/${s}`);
}

const OPENING_HOURS = {
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: SITE.openingHours.days,
  opens: SITE.openingHours.opens,
  closes: SITE.openingHours.closes,
};

/** Address lines from site.config.ts, with the city moved to its own field. */
function postalAddress({ lines, postalCode }: { lines: readonly string[]; postalCode: string }): Record<string, string> {
  return {
    '@type': 'PostalAddress',
    streetAddress: lines.join(', ').replace(`, ${SITE.city}`, ''),
    addressLocality: SITE.city,
    addressRegion: SITE.region,
    postalCode,
    addressCountry: SITE.country,
  };
}

/** Site-wide business data (HomeAndConstructionBusiness = schema.org's type for interior/renovation firms). */
export function businessSchema(): Record<string, unknown> {
  const sameAs = Object.values(SITE.social).filter(isRealProfile);
  return {
    '@type': 'HomeAndConstructionBusiness',
    '@id': BUSINESS_ID,
    name: SITE.searchName,
    alternateName: SITE.name,
    description: SITE.about,
    url: `${base}/`,
    logo: `${base}/apple-touch-icon.png`,
    image: imageUrl(MEDIA.ogImage.src),
    telephone: SITE.phones.map((p) => p.tel),
    email: SITE.email,
    contactPoint: SITE.phones.map((p) => ({
      '@type': 'ContactPoint',
      telephone: p.tel,
      contactType: 'customer service',
      areaServed: SITE.country,
    })),
    // The factory is the address on the Google Business Profile and the directories, so it leads here too.
    address: postalAddress(SITE.factory),
    geo: { '@type': 'GeoCoordinates', ...SITE.factory.geo },
    hasMap: mapLink(`${SITE.factory.geo.latitude},${SITE.factory.geo.longitude}`),
    openingHoursSpecification: OPENING_HOURS,
    location: {
      '@type': 'Place',
      '@id': `${base}/#office`,
      name: `${SITE.searchName} office`,
      address: postalAddress(SITE.office),
    },
    areaServed: SITE.areasServed.map((name) => ({ '@type': 'City', name })),
    knowsAbout: [
      'Interior design',
      'Residential interior design',
      'Commercial interior design',
      'Modular kitchens',
      'Custom furniture',
      'Turnkey interior projects',
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Interior design and furniture services',
      itemListElement: SERVICES.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: `${s.subtitle}: ${s.items.join(', ')}` },
      })),
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

/** Sets title, description, canonical URL, social-preview tags and structured data for each page. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  set(page: PageSeo): void {
    const url = absoluteUrl(page.path);
    // Social previews cannot carry the "Illustrative photo" label, so stock photos are not used there.
    const image = imageUrl(page.image && !isStockPhoto(page.image) ? page.image : MEDIA.ogImage.src);

    this.meta.removeTag("name='robots'");
    this.title.setTitle(page.title);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ property: 'og:type', content: page.type ?? 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE.searchName });
    this.meta.updateTag({ property: 'og:locale', content: 'en_IN' });
    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: page.title });
    this.meta.updateTag({ name: 'twitter:description', content: page.description });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    if (SITE.googleSiteVerification) {
      this.meta.updateTag({ name: 'google-site-verification', content: SITE.googleSiteVerification });
    }

    let canonical = this.doc.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.doc.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);

    this.setStructuredData(page, url);
  }

  /** Keeps a page out of search results (used by the 404 page). */
  noindex(): void {
    this.meta.updateTag({ name: 'robots', content: 'noindex' });
  }

  private setStructuredData(page: PageSeo, url: string): void {
    const graph: Record<string, unknown>[] = [
      businessSchema(),
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        url: `${base}/`,
        name: SITE.searchName,
        alternateName: [SITE.name, new URL(base).hostname],
        inLanguage: 'en-IN',
        publisher: { '@id': BUSINESS_ID },
      },
      {
        '@type': page.pageType ?? 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': BUSINESS_ID },
        inLanguage: 'en-IN',
      },
    ];
    if (page.breadcrumbs?.length) {
      const trail = [{ name: 'Home', path: '/' }, ...page.breadcrumbs];
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.name,
          item: absoluteUrl(c.path),
        })),
      });
    }
    graph.push(...(page.schema ?? []));

    let script = this.doc.getElementById('ld-json') as HTMLScriptElement | null;
    if (!script) {
      script = this.doc.createElement('script');
      script.id = 'ld-json';
      script.type = 'application/ld+json';
      this.doc.head.appendChild(script);
    }
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  }
}
