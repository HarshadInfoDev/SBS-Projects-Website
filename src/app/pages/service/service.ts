import { ChangeDetectionStrategy, Component, OnChanges, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BUSINESS_ID, SeoService, absoluteUrl, imageUrl } from '../../core/seo.service';
import { SERVICE_LINKS } from '../../data/service-links';
import { ServicePageData, servicePageBySlug } from '../../data/service-pages.data';
import { SITE, whatsappLink } from '../../data/site.config';
import { Accordion } from '../../shared/components/accordion/accordion';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { PageHero } from '../../shared/components/page-hero/page-hero';

/** One service in detail. Shares its look with the guides. */
@Component({
  selector: 'app-service',
  imports: [RouterLink, PageHero, Accordion, CtaBand],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './service.html',
  styleUrl: '../article/article.scss',
})
export class ServicePage implements OnChanges {
  /** From the route /services/:slug (component input binding). */
  readonly slug = input.required<string>();

  private readonly seo = inject(SeoService);
  private readonly router = inject(Router);

  protected readonly site = SITE;
  protected readonly page = computed<ServicePageData | undefined>(() => servicePageBySlug(this.slug()));
  protected readonly others = computed(() => SERVICE_LINKS.filter((l) => l.path !== `/services/${this.slug()}/`));
  protected readonly whatsapp = computed(() => whatsappLink(`Hi SBS Projects, I'm interested in: ${this.page()?.name ?? 'your services'}.`));

  /** Runs for the first page and again when a link leads straight to another one. */
  ngOnChanges(): void {
    const p = this.page();
    if (!p) {
      this.router.navigateByUrl('/not-found', { skipLocationChange: true });
      return;
    }
    const path = `/services/${p.slug}/`;
    this.seo.set({
      title: p.seoTitle,
      description: p.description,
      path,
      image: p.image.src,
      breadcrumbs: [
        { name: 'Services', path: '/services/' },
        { name: p.name, path },
      ],
      schema: [
        {
          '@type': 'Service',
          '@id': `${absoluteUrl(path)}#service`,
          name: p.name,
          serviceType: p.serviceType,
          description: p.description,
          image: imageUrl(p.image.src),
          url: absoluteUrl(path),
          provider: { '@id': BUSINESS_ID },
          areaServed: SITE.areasServed.map((name) => ({ '@type': 'City', name })),
        },
      ],
    });
  }
}
