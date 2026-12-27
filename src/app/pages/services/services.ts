import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUSINESS_ID, SeoService, absoluteUrl } from '../../core/seo.service';
import { PROCESS_STEPS } from '../../data/content.data';
import { FAQS } from '../../data/faqs.data';
import { MEDIA } from '../../data/media.config';
import { SERVICE_LINKS } from '../../data/service-links';
import { SERVICES } from '../../data/services.data';
import { SITE, whatsappLink } from '../../data/site.config';
import { Accordion } from '../../shared/components/accordion/accordion';
import { CtaBand } from '../../shared/components/cta-band/cta-band';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { Picture } from '../../shared/components/picture/picture';
import { RevealDirective } from '../../shared/directives/reveal.directive';

const SERVICE_TO_TYPE: Record<string, string> = {
  'interior-design': 'Residential interior',
  furniture: 'Furniture',
  'turnkey-projects': 'Turnkey project',
  'project-execution': 'Project execution',
};

@Component({
  selector: 'app-services',
  imports: [RouterLink, PageHero, Picture, Accordion, CtaBand, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class ServicesPage {
  protected readonly site = SITE;
  protected readonly media = MEDIA;
  protected readonly services = SERVICES.map((s) => ({
    ...s,
    type: SERVICE_TO_TYPE[s.id] ?? 'Residential interior',
    whatsapp: whatsappLink(`Hi SBS Projects, I'm interested in ${s.title}.`),
  }));
  protected readonly steps = PROCESS_STEPS;
  protected readonly faqs = FAQS;
  protected readonly serviceLinks = SERVICE_LINKS;

  constructor() {
    inject(SeoService).set({
      title: 'Interior Design Services in Ahmedabad | SBS PROJECTS',
      description:
        'Interior design, modular and custom furniture, turnkey projects and site execution in Ahmedabad: false ceilings, wardrobes, kitchens, civil and electrical work.',
      path: '/services/',
      breadcrumbs: [{ name: 'Services', path: '/services/' }],
      schema: [
        {
          '@type': 'ItemList',
          name: 'Interior design services in Ahmedabad',
          itemListElement: SERVICES.map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'Service',
              name: s.title,
              serviceType: s.subtitle,
              description: s.description,
              provider: { '@id': BUSINESS_ID },
              areaServed: SITE.areasServed.map((name) => ({ '@type': 'City', name })),
              url: absoluteUrl('/services/') + '#' + s.id,
            },
          })),
        },
        {
          '@type': 'FAQPage',
          mainEntity: FAQS.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    });
  }
}
